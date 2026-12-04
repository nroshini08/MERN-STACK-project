import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';
import { ProductCard, Skeleton } from '../components.jsx';

const collections = ['Roses', 'Tulips', 'Lilies', 'Orchids', 'Sunflowers', 'Carnations', 'Mixed Bouquets', 'Premium Flower Boxes', 'Dried Flowers', 'Seasonal Flowers'];
const occasions = ['Birthday', 'Anniversary', 'Wedding', "Valentine's Day", "Mother's Day", 'Graduation', 'Congratulations', 'Get Well Soon', 'Thank You', 'Housewarming', 'Corporate Gifts'];

function Row({ title, params }) {
  const [items, setItems] = useState(null);
  useEffect(() => { api.get('/products', { params: { ...params, limit: 4 } }).then(r => setItems(r.data.items)); }, []);
  return (
    <section className="mx-auto mt-20 max-w-7xl px-5">
      <div className="mb-6 flex items-end justify-between"><h2 className="font-serif text-4xl">{title}</h2><Link to="/shop" className="text-sm text-rose">View all</Link></div>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{items ? items.map(p => <ProductCard key={p._id} p={p} />) : [1, 2, 3, 4].map(i => <Skeleton key={i} />)}</div>
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 md:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }}>
          <h1 className="font-serif text-5xl leading-[1.05] md:text-7xl">Flowers That Make Every Moment Beautiful.</h1>
          <p className="mt-5 max-w-md text-muted">Hand-tied bouquets, premium flower boxes and thoughtful gifts, delivered fresh to the people you love.</p>
          <div className="mt-8 flex gap-3"><Link to="/shop" className="btn-primary">Shop now</Link><a href="#collections" className="btn-ghost">Explore collections</a></div>
        </motion.div>
        <img src="https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=1000&q=80" alt="Pink bouquet" className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-xl" />
      </section>

      <section id="collections" className="mx-auto max-w-7xl px-5 pt-10">
        <h2 className="mb-6 font-serif text-4xl">Shop by flower</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {collections.map(c => <Link key={c} to={`/shop?flowerType=${encodeURIComponent(c)}`} className="rounded-2xl bg-blush px-4 py-6 text-center font-serif text-xl transition hover:bg-rose hover:text-white">{c}</Link>)}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-5">
        <h2 className="mb-6 font-serif text-4xl">Shop by occasion</h2>
        <div className="flex flex-wrap gap-3">{occasions.map(o => <Link key={o} to={`/shop?occasion=${encodeURIComponent(o)}`} className="btn-ghost">{o}</Link>)}</div>
      </section>

      <Row title="Best-selling bouquets" params={{ bestSeller: true }} />
      <Row title="New arrivals" params={{ isNew: true }} />
      <Extras />
    </main>
  );
}

export function Extras() {
  const [email, setEmail] = useState(''); const [done, setDone] = useState('');
  const sub = async e => { e.preventDefault(); try { await api.post('/newsletter', { email }); setDone('You are subscribed.'); setEmail(''); } catch (x) { setDone(x.response?.data?.message || 'Try again'); } };
  const reviews = [
    ['Priya, Chennai', 'The roses arrived fresh and exactly on time for our anniversary.'],
    ['Arun, Coimbatore', 'Sent a box to my mother. She still talks about it.'],
    ['Meera, Madurai', 'Beautiful packaging and the personalised note was a lovely touch.'],
  ];
  const gallery = ['photo-1518709268805-4e9042af9f23', 'photo-1490750967868-88aa4486c946', 'photo-1520763185298-1b434c919102', 'photo-1470509037663-253afd7f0f51'];
  return (
    <>
      <section className="mx-auto mt-20 grid max-w-7xl items-center gap-8 rounded-[2rem] bg-blush px-8 py-12 md:grid-cols-2 md:mx-5 lg:mx-auto">
        <div>
          <h2 className="font-serif text-4xl">Make it personal</h2>
          <p className="mt-3 text-muted">Add a handwritten note, choose your delivery date, and pair flowers with chocolates or a keepsake.</p>
          <Link to="/shop?occasion=Anniversary" className="btn-primary mt-5">Shop gift combinations</Link>
        </div>
        <img src="https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=800&q=80" alt="Gift bouquet" className="h-64 w-full rounded-2xl object-cover" />
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-5">
        <h2 className="mb-6 font-serif text-4xl">Kind words</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map(([n, t]) => <blockquote key={n} className="rounded-2xl bg-white p-6 shadow-sm"><p>{t}</p><footer className="mt-3 text-sm text-muted">{n}</footer></blockquote>)}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-5">
        <h2 className="mb-6 font-serif text-4xl">From our studio</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {gallery.map(g => <img key={g} loading="lazy" alt="Bloomora bouquet" src={`https://images.unsplash.com/${g}?auto=format&fit=crop&w=500&q=80`} className="aspect-square w-full rounded-2xl object-cover" />)}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-xl px-5 text-center">
        <h2 className="font-serif text-4xl">Get 10% off your first bouquet</h2>
        <form onSubmit={sub} className="mt-5 flex gap-2">
          <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" className="w-full rounded-full border px-5 py-3" />
          <button className="btn-primary">Subscribe</button>
        </form>
        {done && <p className="mt-2 text-sm text-muted">{done}</p>}
      </section>
    </>
  );
}