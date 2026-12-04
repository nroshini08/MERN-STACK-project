import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import multer from 'multer';
import nodemailer from 'nodemailer';
import Razorpay from 'razorpay';
import { v2 as cloudinary } from 'cloudinary';
import { Server } from 'socket.io';
import { body, validationResult } from 'express-validator';
import { User, Product, Order } from './models.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });
app.use(cors({ origin: process.env.CLIENT_URL }), express.json());
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
const upload = multer({ storage: multer.memoryStorage() });
const mailer = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: 587, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
const rzp = process.env.RAZORPAY_KEY_ID ? new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET }) : null;

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
const check = (req, res, next) => { const e = validationResult(req); return e.isEmpty() ? next() : res.status(400).json({ message: e.array()[0].msg }); };
const sign = u => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
const protect = wrap(async (req, res, next) => {
  const t = req.headers.authorization?.split(' ')[1];
  if (!t) return res.status(401).json({ message: 'Please log in' });
  try { req.user = await User.findById(jwt.verify(t, process.env.JWT_SECRET).id); } catch { return res.status(401).json({ message: 'Session expired' }); }
  next();
});
const adminOnly = (req, res, next) => req.user?.role === 'admin' ? next() : res.status(403).json({ message: 'Admins only' });

// ---- Auth
app.post('/api/auth/register', [body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 }).withMessage('Password needs 6+ characters'), check], wrap(async (req, res) => {
  if (await User.findOne({ email: req.body.email })) return res.status(400).json({ message: 'Email already registered' });
  const u = await User.create({ name: req.body.name, email: req.body.email, password: req.body.password });
  res.status(201).json({ token: sign(u), user: { id: u._id, name: u.name, role: u.role } });
}));
app.post('/api/auth/login', wrap(async (req, res) => {
  const u = await User.findOne({ email: req.body.email }).select('+password');
  if (!u || !(await u.matches(req.body.password))) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ token: sign(u), user: { id: u._id, name: u.name, role: u.role } });
}));

// ---- Products
app.get('/api/products', wrap(async (req, res) => {
  const { flowerType, occasion, minPrice, maxPrice, q, sort, bestSeller, isNew, page = 1, limit = 12 } = req.query;
  const f = {};
  if (flowerType) f.flowerType = { $in: flowerType.split(',') };
  if (occasion) f.occasions = occasion;
  if (q) f.name = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (bestSeller) f.bestSeller = true;
  if (isNew) f.isNew = true;
  if (minPrice || maxPrice) f.price = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };
  const order = { price_asc: { price: 1 }, price_desc: { price: -1 }, rating: { rating: -1 } }[sort] || { createdAt: -1 };
  const [items, total] = await Promise.all([Product.find(f).sort(order).skip((page - 1) * limit).limit(+limit), Product.countDocuments(f)]);
  res.json({ items, total, pages: Math.ceil(total / limit) });
}));
app.get('/api/products/:id', wrap(async (req, res) => res.json(await Product.findById(req.params.id))));
app.post('/api/products', protect, adminOnly, wrap(async (req, res) => res.status(201).json(await Product.create(req.body))));
app.put('/api/products/:id', protect, adminOnly, wrap(async (req, res) => res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }))));
app.delete('/api/products/:id', protect, adminOnly, wrap(async (req, res) => { await Product.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));
app.post('/api/upload', protect, adminOnly, upload.single('image'), wrap(async (req, res) => {
  const url = await new Promise((ok, no) => cloudinary.uploader.upload_stream({ folder: 'bloomora' }, (e, r) => e ? no(e) : ok(r.secure_url)).end(req.file.buffer));
  res.json({ url });
}));

// ---- Wishlist (toggle)
app.post('/api/wishlist/:id', protect, wrap(async (req, res) => {
  const w = req.user.wishlist.map(String);
  req.user.wishlist = w.includes(req.params.id) ? w.filter(x => x !== req.params.id) : [...w, req.params.id];
  await req.user.save(); res.json(req.user.wishlist);
}));

// ---- Orders & payments
app.post('/api/orders', protect, wrap(async (req, res) => {
  const { items, address, deliveryDate, giftMessage } = req.body;
  const docs = await Product.find({ _id: { $in: items.map(i => i.product) } });
  const lines = items.map(i => { const p = docs.find(d => d.id === i.product); return { product: p._id, name: p.name, price: p.price, qty: i.qty }; });
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);   // price server-la calculate aagum
  const order = await Order.create({ user: req.user._id, items: lines, address, deliveryDate, giftMessage, total });
  let rz = null;
  if (rzp) { rz = await rzp.orders.create({ amount: total * 100, currency: 'INR', receipt: String(order._id) }); order.razorpayOrderId = rz.id; await order.save(); }
  res.status(201).json({ order, razorpay: rz, keyId: process.env.RAZORPAY_KEY_ID });
}));
app.post('/api/payments/verify', protect, wrap(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
  if (expected !== razorpay_signature) return res.status(400).json({ message: 'Payment verification failed' });
  const order = await Order.findOneAndUpdate({ razorpayOrderId: razorpay_order_id }, { paid: true, paymentId: razorpay_payment_id }, { new: true });
  mailer.sendMail({ from: '"Bloomora" <no-reply@bloomora.com>', to: req.user.email, subject: 'Your Bloomora order is confirmed', text: `Thank you! Order ${order._id} for ₹${order.total} is confirmed.` }).catch(() => {});
  res.json(order);
}));
app.get('/api/orders/mine', protect, wrap(async (req, res) => res.json(await Order.find({ user: req.user._id }).sort('-createdAt'))));
app.get('/api/orders/stats', protect, adminOnly, wrap(async (req, res) => {
  const daily = await Order.aggregate([{ $match: { paid: true } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
  res.json({ daily, users: await User.countDocuments(), products: await Product.countDocuments() });
}));
app.get('/api/orders', protect, adminOnly, wrap(async (req, res) => res.json(await Order.find().populate('user', 'name email').sort('-createdAt'))));
app.patch('/api/orders/:id/status', protect, adminOnly, wrap(async (req, res) => {
  const o = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  io.to(String(o._id)).emit('order:status', { id: o._id, status: o.status });   // customer-ku live update
  res.json(o);
}));

// ---- Newsletter & wishlist list
const Sub = mongoose.model('Subscriber', new mongoose.Schema({ email: { type: String, unique: true } }));
app.post('/api/newsletter', [body('email').isEmail().withMessage('Enter a valid email'), check], wrap(async (req, res) => { await Sub.updateOne({ email: req.body.email }, {}, { upsert: true }); res.json({ ok: true }); }));
app.get('/api/wishlist', protect, wrap(async (req, res) => res.json((await req.user.populate('wishlist')).wishlist)));

io.on('connection', s => s.on('track', id => s.join(String(id))));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ message: 'Something went wrong' }); });

mongoose.connect(process.env.MONGO_URI).then(() => server.listen(process.env.PORT || 5000, () => console.log('Bloomora API running')));