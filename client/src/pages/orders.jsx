import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    const s = io('http://localhost:5000');
    api.get('/orders/mine').then(r => { setOrders(r.data); r.data.forEach(o => s.emit('track', o._id)); });
    s.on('order:status', u => setOrders(o => o.map(x => x._id === u.id ? { ...x, status: u.status } : x)));   // live update
    return () => s.close();
  }, []);
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="mb-6 font-serif text-4xl">Your orders</h1>
      {orders.length === 0 && <p className="text-muted">No orders yet.</p>}
      {orders.map(o => (
        <div key={o._id} className="mb-4 rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex justify-between"><b>₹{o.total}</b><span className="rounded-full bg-blush px-3 py-1 text-xs">{o.status}</span></div>
          <p className="mt-2 text-sm text-muted">{o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p>
          <p className="text-xs text-muted">{o.paid ? 'Paid' : 'Payment pending'}</p>
        </div>
      ))}
    </main>
  );
}