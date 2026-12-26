import { useAuth } from '../context/AuthContext';
import { useList, peso, round, today } from '../lib';
import Header from '../components/Header';

export default function Reports() {
  const { isOwner } = useAuth();
  if (!isOwner) return <p className="m-6 card p-6">Only the owner can see total sales.</p>;
  return <Totals />;
}

function Totals() {
  const sales = useList('shops/main/sales');
  const expenses = useList('shops/main/expenses');
  const sum = (list, key, prefix) => round(list.filter((r) => r.date?.startsWith(prefix)).reduce((s, r) => s + Number(r[key] || 0), 0));
  const periods = [['Today', today()], ['This month', today().slice(0, 7)], ['All time', '']];
  const recent = [...sales.list].sort((a, b) => b.createdAt - a.createdAt).slice(0, 20);

  return (
    <div className="p-4 lg:p-8 pb-28 max-w-5xl mx-auto">
      <Header title="Reports" subtitle="Total sales and expenses" />
      {(sales.error || expenses.error) && <p className="text-red-600 text-sm mb-3">{sales.error || expenses.error}</p>}
      <div className="grid md:grid-cols-3 gap-3 mb-5">
        {periods.map(([label, prefix]) => {
          const s = sum(sales.list, 'total', prefix);
          const x = sum(expenses.list, 'amount', prefix);
          return (
            <div key={label} className="card p-5">
              <h2 className="font-serif text-xl mb-2">{label}</h2>
              <div className="text-2xl font-semibold text-sage-700">{peso(s)}</div>
              <div className="text-sm text-gray-500">total sales</div>
              <div className="mt-3 text-sm">Expenses: {peso(x)}</div>
              <div className="text-sm font-semibold">Sales minus expenses: {peso(round(s - x))}</div>
            </div>
          );
        })}
      </div>
      <h2 className="font-serif text-xl mb-2">Latest sales</h2>
      <div className="card divide-y divide-sage-100">
        {!recent.length && <p className="p-6 text-center text-gray-500">No sales yet. 🌱</p>}
        {recent.map((r) => (
          <div key={r.id} className="p-4 flex justify-between gap-3 text-sm">
            <span>{new Date(r.createdAt).toLocaleString('en-PH')}<br />{r.items?.map((i) => `${i.qty} × ${i.name}`).join(', ')}</span>
            <span className="text-right"><b>{peso(r.total)}</b><br />{r.method}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
