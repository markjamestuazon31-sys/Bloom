import { useState } from 'react';
import { ref, push, update, increment } from 'firebase/database';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useList, peso, round, today } from '../lib';
import Header from '../components/Header';

export default function Sales() {
  const { user, isOnline } = useAuth();
  const { list: products, error } = useList('shops/main/products');
  const [cart, setCart] = useState({});
  const [f, setF] = useState({ discount: '', delivery: '', paid: '', method: 'Cash' });
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [slip, setSlip] = useState(null);

  const items = products.filter((p) => cart[p.id]).map((p) => ({ id: p.id, name: p.name, price: p.price, qty: cart[p.id], stock: p.stock }));
  const subtotal = round(items.reduce((s, i) => s + i.price * i.qty, 0));
  const discount = Math.min(Math.max(Number(f.discount) || 0, 0), subtotal);
  const total = round(subtotal - discount + Math.max(Number(f.delivery) || 0, 0));
  const paid = f.method === 'Cash' ? Number(f.paid) || 0 : total;
  const count = items.reduce((s, i) => s + i.qty, 0);

  const change = (p, d) => setCart((c) => ({ ...c, [p.id]: Math.max(0, Math.min(p.stock, (c[p.id] || 0) + d)) }));
  const field = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });

  async function checkout() {
    setBusy(true); setMsg('');
    const id = push(ref(db, 'shops/main/sales')).key;
    const sale = { date: today(), createdAt: Date.now(), by: user.uid, method: f.method, subtotal, discount, delivery: Math.max(Number(f.delivery) || 0, 0), total, paid, change: round(paid - total), items: items.map(({ stock, ...i }) => i) };
    const changes = { [`sales/${id}`]: sale };
    items.forEach((i) => { changes[`products/${i.id}/stock`] = increment(-i.qty); });
    try {
      await update(ref(db, 'shops/main'), changes);
      setSlip(sale); setCart({}); setF({ discount: '', delivery: '', paid: '', method: 'Cash' }); setOpen(false);
    } catch { setMsg('Sale not saved. Stock may have changed, or the database rules block it.'); }
    setBusy(false);
  }

  return (
    <div className="p-4 lg:p-8 pb-40 lg:pb-8 lg:grid lg:grid-cols-[1fr_340px] lg:gap-6">
      <div>
        <Header title="Sales" subtitle="Tap a flower to add it to the cart" />
        <input className="input-field mb-4" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        {!products.length && !error && <p className="card p-8 text-center">No products yet. The owner can add them in Inventory. 🌱</p>}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())).map((p) => (
            <button key={p.id} disabled={p.stock <= (cart[p.id] || 0)} onClick={() => change(p, 1)} className="card p-4 text-center active:scale-95 disabled:opacity-40">
              {p.image
                ? <img src={p.image} alt={p.name} className="w-full aspect-square object-cover rounded-xl mb-2" />
                : <div className="text-4xl mb-2">{p.icon || '🌸'}</div>}
              <div className="font-medium">{p.name}</div>
              <div className="text-sage-600 font-semibold">{peso(p.price)}</div>
              <div className={`text-xs ${p.stock <= 5 ? 'text-red-600' : 'text-gray-500'}`}>{p.stock} left</div>
            </button>
          ))}
        </div>
      </div>

      <button onClick={() => setOpen(true)} className="btn-primary lg:hidden fixed left-4 right-4 bottom-24 z-30">View cart ({count}) {peso(total)}</button>

      <div className={`${open ? 'fixed inset-0 z-50 overflow-auto' : 'hidden'} lg:block lg:sticky lg:top-4 lg:self-start card p-5 space-y-3`}>
        <div className="flex justify-between items-center"><h2 className="font-serif text-xl">Cart 💐</h2><button className="btn-ghost lg:hidden" onClick={() => setOpen(false)}>Close</button></div>
        {items.map((i) => (
          <div key={i.id} className="flex items-center gap-2 text-sm">
            <span className="flex-1">{i.name}</span>
            <button className="btn-ghost" onClick={() => change(i, -1)}>−</button>{i.qty}<button className="btn-ghost" onClick={() => change(i, 1)}>+</button>
            <span className="w-24 text-right">{peso(i.price * i.qty)}</span>
          </div>
        ))}
        {!items.length && <p className="text-sm text-gray-500">The cart is empty.</p>}
        <div className="grid grid-cols-2 gap-2">
          <label className="label">Discount ₱<input type="number" min="0" className="input-field" {...field('discount')} /></label>
          <label className="label">Delivery ₱<input type="number" min="0" className="input-field" {...field('delivery')} /></label>
        </div>
        <select className="input-field" {...field('method')}>{['Cash', 'GCash', 'Maya', 'Card', 'Bank transfer'].map((m) => <option key={m}>{m}</option>)}</select>
        {f.method === 'Cash' && <label className="label">Cash received<input type="number" min="0" className="input-field" {...field('paid')} /></label>}
        <div className="flex justify-between text-xl font-semibold"><span>Total</span><span>{peso(total)}</span></div>
        {f.method === 'Cash' && <div className="flex justify-between text-sm"><span>Change</span><span>{peso(Math.max(0, paid - total))}</span></div>}
        {msg && <p className="text-sm text-red-600">{msg}</p>}
        {!isOnline && <p className="text-sm text-red-600">You are offline. Reconnect to complete sales.</p>}
        <button className="btn-primary w-full" disabled={busy || !isOnline || !items.length || paid < total || items.some((i) => i.qty > i.stock)} onClick={checkout}>{busy ? 'Saving…' : 'Complete sale'}</button>
      </div>

      {slip && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div id="slip" className="card p-6 w-full max-w-xs text-sm max-h-full overflow-auto">
            <h3 className="font-serif text-xl text-center">🌸 Bloom & Petal</h3>
            <p className="text-center text-xs mb-3">{new Date(slip.createdAt).toLocaleString('en-PH')}</p>
            {slip.items.map((i) => <div key={i.id} className="flex justify-between"><span>{i.qty} × {i.name}</span><span>{peso(i.qty * i.price)}</span></div>)}
            <hr className="my-2" />
            {[['Discount', slip.discount], ['Delivery', slip.delivery], ['Total', slip.total], [slip.method, slip.paid], ['Change', slip.change]].map(([k, v]) => <div key={k} className="flex justify-between"><span>{k}</span><span>{peso(v)}</span></div>)}
            <p className="text-center text-xs mt-3">Thank you! This is not an official receipt.</p>
            <div className="flex gap-2 mt-4 no-print"><button className="btn-secondary flex-1" onClick={() => window.print()}>Print</button><button className="btn-primary flex-1" onClick={() => setSlip(null)}>Done</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
