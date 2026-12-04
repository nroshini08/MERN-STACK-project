import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import { ProductCard, Skeleton } from '../components.jsx';

const types = ['Roses', 'Tulips', 'Lilies', 'Orchids', 'Sunflowers', 'Carnations', 'Mixed Bouquets', 'Premium Flower Boxes', 'Dried Flowers', 'Seasonal Flowers'];

export default function Shop() {
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState(null);
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n); };
  useEffect(() => { setData(null); api.get('/products', { params: Object.fromEntries(sp) }).then(r => setData(r.data)); }, [sp]);
  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:grid-cols-[220px_1fr]">
      <aside className="space-y-6 text-sm">
        <div>
          <h3 className="mb-2 font-serif text-xl">Flower type</h3>
          {types.map(t => <label key={t} className="flex items-center gap-2 py-1"><input type="radio" name="t" checked={sp.get('flowerType') === t} onChange={() => set('flowerType', t)} className="accent-rose" />{t}</label>)}
          <button onClick={() => set('flowerType', '')} className="mt-1 text-rose">Clear</button>
        </div>
        <div>
          <h3 className="mb-2 font-serif text-xl">Price (₹)</h3>
          <div className="flex gap-2">
            <input placeholder="Min" defaultValue={sp.get('minPrice') || ''} onBlur={e => set('minPrice', e.target.value)} className="w-full rounded-lg border p-2" />
            <input placeholder="Max" defaultValue={sp.get('maxPrice') || ''} onBlur={e => set('maxPrice', e.target.value)} className="w-full rounded-lg border p-2" />
          </div>
        </div>
        <div>
          <h3 className="mb-2 font-serif text-xl">Sort</h3>
          <select value={sp.get('sort') || ''} onChange={e => set('sort', e.target.value)} className="w-full rounded-lg border p-2">
            <option value="">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="rating">Top rated</option>
          </select>
        </div>
      </aside>
      <section>
        <h1 className="mb-6 font-serif text-4xl">{sp.get('occasion') || sp.get('flowerType') || 'All flowers and gifts'}</h1>
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
          {data ? data.items.map(p => <ProductCard key={p._id} p={p} />) : [1, 2, 3].map(i => <Skeleton key={i} />)}
        </div>
        {data?.items.length === 0 && <p className="text-muted">No flowers match these filters. Clear a filter to see more.</p>}
      </section>
    </main>
  );
}