import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api';
import { useAuth } from '../auth.jsx';

const statuses = ['Placed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'];

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null); const [orders, setOrders] = useState([]); const [products, setProducts] = useState([]);
  const [n, setN] = useState({ name: '', price: '', originalPrice: '', flowerType: 'Roses', stock: 10, images: '' });
  const load = () => {
    api.get('/orders/stats').then(r => setStats(r.data));
    api.get('/orders').then(r => setOrders(r.data));
    api.get('/products', { params: { limit: 100 } }).then(r => setProducts(r.data.items));
  };
  useEffect(() => { if (user?.role === 'admin') load(); }, [user]);
  if (user?.role !== 'admin') return <main className="px-5 py-20 text-center">Admins only.</main>;

  const setStatus = (id, status) => api.patch(`/orders/${id}/status`, { status }).then(load);
  const addProduct = async e => {
    e.preventDefault();
    await api.post('/products', { ...n, price: +n.price, originalPrice: +n.originalPrice, stock: +n.stock, images: [n.images] });
    setN({ ...n, name: '', price: '', originalPrice: '', images: '' }); load();
  };

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-5 py-12">
      <h1 className="font-serif text-4xl">Dashboard</h1>
      {stats && (
        <div className="grid gap-4 md:grid-cols-3">
          {[['Customers', stats.users], ['Products', stats.products], ['Paid revenue', '₹' + stats.daily.reduce((s, d) => s + d.revenue, 0)]].map(([l, v]) => (
            <div key={l} className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-muted">{l}</p><p className="font-serif text-3xl">{v}</p></div>
          ))}
          <div className="h-64 rounded-2xl bg-white p-4 shadow-sm md:col-span-3">
            <ResponsiveContainer><LineChart data={stats.daily}><XAxis dataKey="_id" /><YAxis /><Tooltip /><Line dataKey="revenue" stroke="#D96C85" strokeWidth={2} /></LineChart></ResponsiveContainer>
          </div>
        </div>
      )}
      <section>
        <h2 className="mb-3 font-serif text-2xl">Orders</h2>
        {orders.map(o => (
          <div key={o._id} className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-4 text-sm shadow-sm">
            <span>{o.user?.name} · ₹{o.total} · {o.paid ? 'Paid' : 'Unpaid'}</span>
            <select value={o.status} onChange={e => setStatus(o._id, e.target.value)} className="rounded-lg border p-2">{statuses.map(s => <option key={s}>{s}</option>)}</select>
          </div>
        ))}
      </section>
      <section>
        <h2 className="mb-3 font-serif text-2xl">Products</h2>
        <form onSubmit={addProduct} className="mb-4 grid gap-2 md:grid-cols-6">
          {['name', 'price', 'originalPrice', 'images'].map(k => <input key={k} required placeholder={k === 'images' ? 'Image URL' : k} value={n[k]} onChange={e => setN({ ...n, [k]: e.target.value })} className="rounded-lg border p-2" />)}
          <input type="number" value={n.stock} onChange={e => setN({ ...n, stock: e.target.value })} className="rounded-lg border p-2" />
          <button className="btn-primary">Add</button>
        </form>
        {products.map(p => (
          <div key={p._id} className="mb-2 flex items-center justify-between rounded-xl bg-white p-3 text-sm shadow-sm">
            <span>{p.name} · ₹{p.price} · stock {p.stock}</span>
            <button onClick={() => api.delete(`/products/${p._id}`).then(load)} className="text-rose">Delete</button>
          </div>
        ))}
      </section>
    </main>
  );
}