import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useCart } from '../cart.jsx';
import { useAuth } from '../auth.jsx';

const loadRzp = () => new Promise(ok => {
  if (window.Razorpay) return ok();
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; document.body.appendChild(s);
});

export default function Checkout() {
  const { items, total, clear } = useCart(); const { user } = useAuth(); const nav = useNavigate();
  const [a, setA] = useState({ name: '', phone: '', line1: '', city: 'Chennai', pincode: '' });
  const [date, setDate] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  if (!user) return <main className="px-5 py-20 text-center">Please <a className="text-rose" href="/login">log in</a> to check out.</main>;

  const pay = async e => {
    e.preventDefault(); setBusy(true);
    try {
      const { data } = await api.post('/orders', { items: items.map(i => ({ product: i._id, qty: i.qty })), address: a, deliveryDate: date, giftMessage: msg });
      if (!data.razorpay) { clear(); return nav('/orders'); }   // Razorpay key illana order unpaid-ah save aagum
      await loadRzp();
      new window.Razorpay({
        key: data.keyId, amount: data.razorpay.amount, currency: 'INR', name: 'Bloomora', order_id: data.razorpay.id,
        prefill: { name: a.name, contact: a.phone }, theme: { color: '#D96C85' },
        handler: async r => { await api.post('/payments/verify', r); clear(); nav('/orders'); },
      }).open();
    } catch (x) { alert(x.response?.data?.message || 'Could not place order'); }
    finally { setBusy(false); }
  };

  const f = (k, ph) => <input required placeholder={ph} value={a[k]} onChange={e => setA({ ...a, [k]: e.target.value })} className="w-full rounded-xl border p-3" />;
  return (
    <main className="mx-auto max-w-xl px-5 py-12">
      <h1 className="mb-6 font-serif text-4xl">Delivery details</h1>
      <form onSubmit={pay} className="space-y-3">
        {f('name', 'Recipient name')}{f('phone', 'Phone')}{f('line1', 'Address')}{f('city', 'City')}{f('pincode', 'Pincode')}
        <input required type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={e => setDate(e.target.value)} className="w-full rounded-xl border p-3" />
        <textarea placeholder="Gift message (optional)" value={msg} onChange={e => setMsg(e.target.value)} className="w-full rounded-xl border p-3" />
        <button disabled={busy || !items.length} className="btn-primary w-full">{busy ? 'Please wait' : `Pay ₹${total}`}</button>
      </form>
    </main>
  );
}