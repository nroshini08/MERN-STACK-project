import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, User, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from './api';
import { useCart } from './cart.jsx';
import { useAuth } from './auth.jsx';
import Home from './pages/home.jsx';
import Shop from './pages/Shop.jsx';
import Cart from './pages/Cart.jsx';
import Login from './pages/Login.jsx';
import Product from './pages/Product.jsx';
import Checkout from './pages/Checkout.jsx';
import Orders from './pages/Orders.jsx';
import Admin from './pages/Admin.jsx';
import Wishlist from './pages/Wishlist.jsx';

function Header() {
  const { count } = useCart(); const { user, logout } = useAuth(); const nav = useNavigate();
  const [q, setQ] = useState(''); const [sug, setSug] = useState([]);
  useEffect(() => {
    if (q.length < 2) return setSug([]);
    const t = setTimeout(() => api.get('/products', { params: { q, limit: 5 } }).then(r => setSug(r.data.items)), 250);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur">
      <div className="bg-ink py-2 text-center text-xs text-blush">Free delivery on orders above ₹999. Same-day delivery in Chennai.</div>
      <nav className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4">
        <Link to="/" className="font-serif text-3xl font-semibold tracking-wide text-rose">Bloomora</Link>
        <form onSubmit={e => { e.preventDefault(); setSug([]); nav(`/shop?q=${encodeURIComponent(q)}`); }} className="relative mx-auto hidden max-w-md flex-1 md:block">
          <Search size={16} className="absolute left-4 top-3.5 text-muted" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search roses, orchids, gifts" className="w-full rounded-full border border-ink/10 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-rose" />
          {sug.length > 0 && (
            <ul className="absolute mt-2 w-full overflow-hidden rounded-2xl bg-white text-sm shadow-lg">
              {sug.map(p => (
                <li key={p._id}>
                  <Link onClick={() => { setSug([]); setQ(''); }} to={`/product/${p._id}`} className="flex items-center gap-3 p-2 hover:bg-blush">
                    <img src={p.images[0]} alt="" className="h-9 w-9 rounded-lg object-cover" />{p.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </form>
        <div className="ml-auto flex items-center gap-5 text-sm md:ml-0">
          <Link to="/shop" className="hover:text-rose">Shop</Link>
          {user?.role === 'admin' && <Link to="/admin" className="hover:text-rose">Admin</Link>}
          {user && <Link to="/orders" className="hover:text-rose">Orders</Link>}
          <Link to="/wishlist" aria-label="Wishlist"><Heart size={20} /></Link>
          {user ? <button onClick={logout} className="hover:text-rose">Log out</button> : <Link to="/login" aria-label="Account"><User size={20} /></Link>}
          <Link to="/cart" className="relative" aria-label="Cart"><ShoppingBag size={20} />
            {count > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-rose px-1.5 text-[10px] text-white">{count}</span>}
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/wishlist" element={<Wishlist />} />
      </Routes>
      <footer className="mt-24 bg-ink px-5 py-12 text-sm text-blush/80">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div><p className="font-serif text-2xl text-white">Bloomora</p><p>Every Bloom Tells a Story.</p></div>
          <div><p className="mb-2 text-white">Shop</p><Link to="/shop?flowerType=Roses" className="block">Roses</Link><Link to="/shop?occasion=Birthday" className="block">Birthday gifts</Link><Link to="/shop?occasion=Wedding" className="block">Wedding</Link></div>
          <div><p className="mb-2 text-white">Contact</p><p>hello@bloomora.com</p><p>+91 98765 43210</p><p>Chennai, Tamil Nadu</p></div>
        </div>
      </footer>
    </>
  );
}
