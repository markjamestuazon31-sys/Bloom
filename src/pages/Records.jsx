import { useState } from 'react';
import { ref, push, update, remove, set } from 'firebase/database';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useList, peso, today } from '../lib';
import Header from '../components/Header';

// Shrinks a photo to a small JPEG text so it can be saved in Realtime Database
const shrink = (file) => new Promise((resolve, reject) => {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const scale = Math.min(1, 400 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const g = canvas.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    resolve(canvas.toDataURL('image/jpeg', 0.7));
  };
  img.onerror = () => { URL.revokeObjectURL(url); reject(); };
  img.src = url;
});

const config = {
  products: {
    title: 'Inventory', subtitle: 'Add products and keep stock up to date',
    empty: () => ({ name: '', price: '', stock: '', icon: '🌹' }),
    fields: [['name', 'Product name', 'text'], ['price', 'Selling price ₱', 'number'], ['stock', 'Stock', 'number'], ['icon', 'Picture', ['🌹', '🌷', '🌻', '🌸', '🌺', '💐', '🎀', '🏺', '💌', '🍫']]],
  },
  expenses: {
    title: 'Expenses', subtitle: 'Record what the shop spends',
    empty: () => ({ date: today(), category: 'Flower purchases', amount: '', note: '' }),
    fields: [['date', 'Date', 'date'], ['category', 'Category', ['Flower purchases', 'Supplies', 'Rent', 'Electricity', 'Salary', 'Delivery', 'Other']], ['amount', 'Amount ₱', 'number'], ['note', 'Note (optional)', 'text']],
  },
};

export default function Records({ type }) {
  const c = config[type];
  const { isOwner, user } = useAuth();
  const path = `shops/main/${type}`;
  const { list, error } = useList(path);
  const [form, setForm] = useState(c.empty);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  async function save(e) {
    e.preventDefault();
    const data = {};
    c.fields.forEach(([k, , t]) => { data[k] = t === 'number' ? Number(form[k]) : String(form[k]).trim(); });
    if (type === 'products') data.image = form.image || '';
    if (c.fields.some(([k, , t]) => t === 'number' && data[k] < 0) || data.name === '') return setMsg('Enter a name and numbers of zero or more.');
    try {
      if (editing) await update(ref(db, `${path}/${editing}`), data);
      else await set(push(ref(db, path)), data);
      setForm(c.empty()); setEditing(null); setMsg('Saved');
    } catch { setMsg('Not saved. Only the owner can do this.'); }
  }
  const del = (id) => window.confirm('Delete this record?') && remove(ref(db, `${path}/${id}`)).catch(() => setMsg('Not deleted.'));
  const rows = [...list].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (a.name || '').localeCompare(b.name || ''));
  const month = list.filter((r) => r.date?.startsWith(today().slice(0, 7))).reduce((s, r) => s + r.amount, 0);

  return (
    <div className="p-4 lg:p-8 pb-28 max-w-5xl mx-auto">
      <Header title={c.title} subtitle={c.subtitle}>{type === 'expenses' && <b className="text-lg">This month: {peso(month)}</b>}</Header>
      {isOwner && (
        <form onSubmit={save} className="card p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {c.fields.map(([k, label, t]) => (
            <label key={k} className="label">{label}
              {Array.isArray(t)
                ? <select className="input-field" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}>{t.map((o) => <option key={o}>{o}</option>)}</select>
                : <input className="input-field" type={t} min="0" step={k === 'stock' ? 1 : 0.01} required={k !== 'note'} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}
            </label>
          ))}
          {type === 'products' && (
            <div className="label sm:col-span-2 lg:col-span-4">Product photo (optional)
              <div className="flex flex-wrap items-center gap-3">
                {form.image && <img src={form.image} alt="Preview" className="w-20 h-20 rounded-xl object-cover" />}
                <input key={`${editing}-${form.image ? 1 : 0}`} type="file" accept="image/*" className="text-sm"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) shrink(file).then((image) => setForm((f) => ({ ...f, image }))).catch(() => setMsg('Cannot read that photo. Use a JPG or PNG.'));
                  }} />
                {form.image && <button type="button" className="btn-ghost text-red-600" onClick={() => setForm({ ...form, image: '' })}>Remove photo</button>}
              </div>
            </div>
          )}
          <button className="btn-primary">{editing ? 'Save changes' : type === 'products' ? 'Add product' : 'Add expense'}</button>
          {editing && <button type="button" className="btn-secondary" onClick={() => { setEditing(null); setForm(c.empty()); }}>Cancel</button>}
        </form>
      )}
      {(msg || error) && <p className="mb-3 text-sm text-sage-700">{msg || error}</p>}
      <div className="card divide-y divide-sage-100">
        {!rows.length && <p className="p-6 text-center text-gray-500">Nothing here yet. 🌱</p>}
        {rows.map((r) => (
          <div key={r.id} className="p-4 flex items-center gap-3">
            {r.image && <img src={r.image} alt={r.name} className="w-14 h-14 rounded-xl object-cover" />}
            <div className="flex-1 min-w-0">
              <div className="font-medium">{type === 'products' ? `${r.image ? '' : r.icon} ${r.name}` : r.category}</div>
              <div className="text-sm text-gray-500 break-words">{type === 'products' ? `${r.stock} in stock${r.stock <= 5 ? ' (low)' : ''}` : `${r.date} ${r.note}`}</div>
            </div>
            <b>{peso(r.price ?? r.amount)}</b>
            {isOwner && <><button className="btn-ghost" onClick={() => { setEditing(r.id); setForm(r); window.scrollTo(0, 0); }}>Edit</button><button className="btn-ghost text-red-600" onClick={() => del(r.id)}>Delete</button></>}
          </div>
        ))}
      </div>
    </div>
  );
}
