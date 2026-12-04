import { Heart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from './cart.jsx';
import { useAuth } from './auth.jsx';
import api from './api';

export function ProductCard({ p }) {
  const { add } = useCart(); const { user } = useAuth();
  const wish = async () => { if (!user) return alert('Please log in to save favourites'); await api.post(`/wishlist/${p._id}`); alert('Wishlist updated'); };
  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-lg">
      <div className="relative aspect-[4/5] overflow-hidden bg-blush">
        <Link to={`/product/${p._id}`}><img src={p.images?.[0]} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></Link>
        {p.discount > 0 && <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs text-white">{p.discount}% off</span>}
        <button onClick={wish} aria-label="Add to wishlist" className="absolute right-3 top-3 rounded-full bg-white/90 p-2 hover:text-rose"><Heart size={16} /></button>
      </div>
      <div className="p-4">
        <Link to={`/product/${p._id}`} className="font-serif text-xl">{p.name}</Link>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted"><Star size={12} className="fill-gold text-gold" />{p.rating} ({p.reviewCount})</p>
        <p className="mt-2"><span className="font-semibold">₹{p.price}</span> {p.originalPrice > p.price && <s className="ml-1 text-sm text-muted">₹{p.originalPrice}</s>}</p>
        <button onClick={() => add(p)} disabled={p.stock < 1} className="btn-primary mt-3 w-full disabled:opacity-40">{p.stock < 1 ? 'Out of stock' : 'Add to cart'}</button>
      </div>
    </article>
  );
}
export const Skeleton = () => <div className="aspect-[3/4] animate-pulse rounded-2xl bg-blush" />;