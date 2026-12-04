import 'dotenv/config';
import mongoose from 'mongoose';
import { User, Product } from './models.js';
const img = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
const P = (name, flowerType, price, originalPrice, photo, occasions, extra = {}) => ({ name, flowerType, price, originalPrice, images: [img(photo)], occasions, stock: 25, rating: 4.5, reviewCount: 40, description: `${name}, hand-tied by our florists and delivered fresh.`, ...extra });
await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany(), Product.deleteMany()]);
await User.create({ name: 'Admin', email: 'admin@bloomora.com', password: 'Admin@123', role: 'admin' });
await Product.insertMany([
  P('Crimson Romance Roses', 'Roses', 1299, 1599, 'photo-1518709268805-4e9042af9f23', ['Anniversary', "Valentine's Day"], { bestSeller: true }),
  P('Blush Garden Roses', 'Roses', 1499, 1799, 'photo-1490750967868-88aa4486c946', ['Birthday', 'Wedding']),
  P('Spring Tulip Bunch', 'Tulips', 999, 1199, 'photo-1520763185298-1b434c919102', ["Mother's Day", 'Thank You'], { isNew: true }),
  P('Stargazer Lily Bouquet', 'Lilies', 1199, 1399, 'photo-1508610048659-a06b669e3321', ['Congratulations', 'Get Well Soon']),
  P('Phalaenopsis Orchid Pot', 'Orchids', 1899, 2199, 'photo-1566903451935-7e8835ed3e97', ['Housewarming', 'Corporate Gifts'], { bestSeller: true }),
  P('Sunshine Sunflowers', 'Sunflowers', 799, 999, 'photo-1470509037663-253afd7f0f51', ['Graduation', 'Thank You'], { isNew: true }),
  P('Pink Carnation Posy', 'Carnations', 599, 749, 'photo-1563241527-3004b7be0ffd', ['Birthday', 'Thank You']),
  P('Bloomora Signature Mix', 'Mixed Bouquets', 1699, 1999, 'photo-1487530811176-3780de880c2d', ['Birthday', 'Anniversary'], { bestSeller: true }),
  P('Luxe Hat-Box Roses', 'Premium Flower Boxes', 2499, 2999, 'photo-1455659817273-f96807779a8a', ["Valentine's Day", 'Wedding']),
  P('Pampas & Dried Bundle', 'Dried Flowers', 899, 1099, 'photo-1604085572504-a392ddf0d86a', ['Housewarming']),
]);
console.log('Seeded'); process.exit();