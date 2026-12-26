import { useState } from 'react';
import { ref, push, set, update, remove } from 'firebase/database';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useList, peso, round, today } from '../lib';
import Header from '../components/Header';

const statuses = ['Pending', 'Preparing', 'Out for delivery', 'Completed', 'Cancelled'];
const fields = [['customer', 'Customer name'], ['contact', 'Contact number', 'tel'], ['address', 'Delivery address (blank for pickup)'], ['date', 'Date needed', 'date'], ['time', 'Time needed', 'time'], ['details', 'Flowers ordered'], ['card', 'Card message'], ['total', 'Total ₱', 'number'], ['deposit', 'Deposit paid ₱', 'number']];
const empty = () => ({ customer: '', contact: '', address: '', date: today(), time: '', details: '', card: '', total: '', deposit: '', status: 'Pending' });
const closed = (o) => o.status === 'Completed' || o.status === 'Cancelled';

export default function Orders() {
  const { isOwner } = useAuth();
  const { list, error } = useList('shops/main/orders');
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [history, setHistory] = useState(false);

  const reset = () => { setForm(empty()); setEditing(null); };

  async function save(e) {
    e.preventDefault();
    const { id, ...data } = { ...form, total: Number(form.total), deposit: Number(form.deposit) || 0 };
    if (data.deposit > data.total) return setMsg('The deposit is more than the total.');
    try {
      if (editing) await update(ref(db, `shops/main/orders/${editing}`), data);
      else await set(push(ref(db, 'shops/main/orders')), data);
      reset(); setMsg('Order saved');
    } catch { setMsg('Order not saved. Check your database rules.'); }
  }
  const setStatus = (id, status) => update(ref(db, `shops/main/orders/${id}`), { status }).catch(() => setMsg('Status not saved.'));
  const del = (id) => window.confirm('Delete this order?') && remove(ref(db, `shops/main/orders/${id}`)).catch(() => setMsg('Not deleted.'));

  const rows = list.filter((o) => closed(o) === history).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  if (history) rows.reverse();

  return (
    <div className="p-4 lg:p-8 pb-28 max-w-5xl mx-auto">
      <Header title="Advance Orders" subtitle="Pre-orders and deliveries" />
      <form onSubmit={save} className="card p-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
        {fields.map(([k, label, type = 'text']) => (
          <label key={k} className="label">{label}
            <input className="input-field" type={type} min="0" step="0.01" required={['customer', 'contact', 'date', 'details', 'total'].includes(k)} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          </label>
        ))}
        <button className="btn-primary">{editing ? 'Save changes' : 'Add order'}</button>
        {editing && <button type="button" className="btn-secondary" onClick={reset}>Cancel edit</button>}
      </form>
      {(msg || error) && <p className="mb-3 text-sm text-sage-700">{msg || error}</p>}
      <button className="btn-secondary mb-3" onClick={() => setHistory(!history)}>{history ? 'Show open orders' : 'Show completed and cancelled'}</button>
      {!rows.length && <p className="card p-6 text-center text-gray-500">No orders here. 🌷</p>}
      <div className="space-y-3">
        {rows.map((o) => (
          <div key={o.id} className="card p-4 space-y-1 text-sm break-words">
            <div className="flex justify-between gap-2"><b className="text-base">{o.customer}</b><span className={!closed(o) && o.date <= today() ? 'text-red-600 font-semibold' : ''}>{o.date} {o.time}{!closed(o) && (o.date === today() ? ' (today)' : o.date < today() ? ' (overdue)' : '')}</span></div>
            <div>{o.details}</div>
            <div className="text-gray-500">{o.contact}, {o.address || 'Pickup'}</div>
            {o.card && <div>💌 {o.card}</div>}
            <div>Total {peso(o.total)}, deposit {peso(o.deposit)}, <b>balance {peso(round(o.total - o.deposit))}</b></div>
            <div className="flex flex-wrap gap-2 items-center">
              <select className="input-field !w-auto" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
              <button className="btn-ghost" onClick={() => { setEditing(o.id); setForm(o); window.scrollTo(0, 0); }}>Edit</button>
              {isOwner && <button className="btn-ghost text-red-600" onClick={() => del(o.id)}>Delete</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
