import { Link } from 'react-router-dom';
import { useCart } from '../cart.jsx';

export default function Cart() {
  const { items, remove, total } = useCart();
  if (!items.length) return (
    <main className="mx-auto max-w-3xl px-5 py-20 text-center">
      <h1 className="font-serif text-4xl">Your cart is empty</h1>
      <Link to="/shop" className="btn-primary mt-6">Browse flowers</Link>
    </main>
  );
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="mb-6 font-serif text-4xl">Your cart</h1>
      {items.map(i => (
        <div key={i._id} className="flex items-center gap-4 border-b py-4">
          <img src={i.images?.[0]} alt="" className="h-20 w-20 rounded-xl object-cover" />
          <div className="flex-1"><p className="font-serif text-xl">{i.name}</p><p className="text-sm text-muted">Qty {i.qty} × ₹{i.price}</p></div>
          <button onClick={() => remove(i._id)} className="text-sm text-rose">Remove</button>
        </div>
      ))}
      <p className="mt-6 text-right text-xl">Total <b>₹{total}</b></p>
      <div className="mt-4 text-right"><Link to="/checkout" className="btn-primary">Proceed to checkout</Link></div>
    </main>
  );
}