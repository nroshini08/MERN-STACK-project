import { useEffect, useState } from 'react';
import api from '../api';
import { ProductCard } from '../components.jsx';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/wishlist').then(r => setItems(r.data)).catch(() => {}); }, []);
  return (
    <main className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="mb-6 font-serif text-4xl">Your wishlist</h1>
      {items.length === 0
        ? <p className="text-muted">Nothing saved yet. Tap the heart on any bouquet.</p>
        : <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{items.map(p => <ProductCard key={p._id} p={p} />)}</div>}
    </main>
  );
}