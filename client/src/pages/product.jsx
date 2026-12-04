import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, Truck } from 'lucide-react';
import api from '../api';
import { useCart } from '../cart.jsx';

export default function Product() {
  const { id } = useParams(); const { add } = useCart();
  const [p, setP] = useState(null); const [img, setImg] = useState(0);
  useEffect(() => { api.get(`/products/${id}`).then(r => setP(r.data)); }, [id]);
  if (!p) return <div className="mx-auto h-96 max-w-6xl animate-pulse rounded-3xl bg-blush" />;
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2">
      <div>
        <img src={p.images[img]} alt={p.name} className="aspect-square w-full rounded-3xl object-cover" />
        <div className="mt-3 flex gap-2">
          {p.images.map((u, i) => <button key={u} onClick={() => setImg(i)}><img src={u} alt="" className={`h-16 w-16 rounded-xl object-cover ${i === img ? 'ring-2 ring-rose' : ''}`} /></button>)}
        </div>
      </div>
      <div>
        <h1 className="font-serif text-5xl">{p.name}</h1>
        <p className="mt-2 flex items-center gap-1 text-sm text-muted"><Star size={14} className="fill-gold text-gold" />{p.rating} · {p.reviewCount} reviews</p>
        <p className="mt-4 text-3xl">₹{p.price} {p.discount > 0 && <><s className="text-lg text-muted">₹{p.originalPrice}</s> <span className="text-sm text-rose">{p.discount}% off</span></>}</p>
        <p className="mt-4 text-muted">{p.description}</p>
        <p className="mt-4 text-sm">{p.stock > 0 ? `In stock (${p.stock} available)` : 'Out of stock'}</p>
        <button onClick={() => add(p)} disabled={p.stock < 1} className="btn-primary mt-6 disabled:opacity-40">Add to cart</button>
        <p className="mt-6 flex items-center gap-2 text-sm text-muted"><Truck size={16} />Free delivery above ₹999</p>
      </div>
    </main>
  );
}