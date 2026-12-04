import { createContext, useContext, useEffect, useState } from 'react';
const Ctx = createContext();
export const useCart = () => useContext(Ctx);
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items]);
  const add = p => setItems(c => c.find(i => i._id === p._id) ? c.map(i => i._id === p._id ? { ...i, qty: i.qty + 1 } : i) : [...c, { ...p, qty: 1 }]);
  const remove = id => setItems(c => c.filter(i => i._id !== id));
  const clear = () => setItems([]);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  return <Ctx.Provider value={{ items, clear, add, remove, total, count: items.reduce((s, i) => s + i.qty, 0) }}>{children}</Ctx.Provider>;
}