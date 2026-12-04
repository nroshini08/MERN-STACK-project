import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
}, { timestamps: true });
userSchema.pre('save', async function (next) {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
  next();
});
userSchema.methods.matches = function (pw) { return bcrypt.compare(pw, this.password); };

const productSchema = new Schema({
  name: { type: String, required: true }, description: String,
  images: [String], price: { type: Number, required: true }, originalPrice: Number,
  flowerType: { type: String, enum: ['Roses','Tulips','Lilies','Orchids','Sunflowers','Carnations','Mixed Bouquets','Premium Flower Boxes','Dried Flowers','Seasonal Flowers'] },
  occasions: [String], stock: { type: Number, default: 0 },
  rating: { type: Number, default: 0 }, reviewCount: { type: Number, default: 0 },
  bestSeller: Boolean, isNew: Boolean,
}, { timestamps: true, suppressReservedKeysWarning: true });
productSchema.virtual('discount').get(function () {
  return this.originalPrice > this.price ? Math.round((1 - this.price / this.originalPrice) * 100) : 0;
});
productSchema.set('toJSON', { virtuals: true });

const orderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  items: [{ product: { type: Schema.Types.ObjectId, ref: 'Product' }, name: String, price: Number, qty: Number }],
  address: { name: String, phone: String, line1: String, city: String, pincode: String },
  deliveryDate: Date, giftMessage: String, total: Number,
  status: { type: String, enum: ['Placed','Packed','Out for delivery','Delivered','Cancelled'], default: 'Placed' },
  paid: { type: Boolean, default: false }, razorpayOrderId: String, paymentId: String,
}, { timestamps: true });

export const User = model('User', userSchema);
export const Product = model('Product', productSchema);
export const Order = model('Order', orderSchema);