import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout';
import { api, money, type Stop, type RoutePrice } from '@/lib/api';
import { Save, Trash2 } from 'lucide-react';

export default function AdminPrices() {
  const [stops, setStops] = useState<Stop[]>([]);
  const [prices, setPrices] = useState<RoutePrice[]>([]);
  const [pickup, setPickup] = useState<number|''>('');
  const [dropoff, setDropoff] = useState<number|''>('');
  const [price, setPrice] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [s,p] = await Promise.all([api.allStops(), api.allPrices()]);
    setStops(s.stops);
    setPrices(p.prices);
    if (!pickup && s.stops[0]) setPickup(s.stops[0].id);
    if (!dropoff && s.stops[1]) setDropoff(s.stops[1].id);
  };
  useEffect(()=>{ load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try {
      await api.savePrice({ pickup_stop_id: Number(pickup), dropoff_stop_id: Number(dropoff), price: Number(price), is_active: true });
      setPrice(''); setMsg('Price saved (both directions).'); await load();
    } catch(e:any) { setMsg(e.message); }
  };
  const del = async (id:number) => { if (!confirm('Delete this route price?')) return; await api.deletePrice(id); load(); };

  return <AppShell title="Route prices">
    <div className="grid gap-6 xl:grid-cols-[.85fr_1.15fr]">
      <section className="rounded-2xl border border-[#e6e0d3] bg-white p-4 shadow-sm sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Pricing</p>
        <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">Set fixed fare per route</h2>
        <p className="mt-2 text-sm text-[#6a7880]">Each station-to-station route has a fixed price controlled by admin. Saving updates both directions.</p>
        {msg && <div className="mt-4 rounded-xl bg-[#f7f4ec] px-4 py-3 text-sm text-[#5f6d75]">{msg}</div>}
        <form onSubmit={save} className="mt-5 space-y-4">
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">From stop</span>
            <select value={pickup} onChange={e=>setPickup(Number(e.target.value))} className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm font-semibold">
              {stops.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">To stop</span>
            <select value={dropoff} onChange={e=>setDropoff(Number(e.target.value))} className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm font-semibold">
              {stops.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Price (K)</span>
            <input required type="number" min="1" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} placeholder="e.g. 10" className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" />
          </label>
          <button className="inline-flex items-center gap-2 rounded-xl bg-[#1a8a82] px-4 py-3 text-sm font-bold text-white hover:brightness-95"><Save size={15}/>Save route price</button>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#e6e0d3] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#efeae0] px-4 py-4 sm:px-5"><h3 className="font-display text-lg font-bold sm:text-xl">Configured fares</h3><span className="text-xs text-[#6a7880]">{prices.length} routes</span></div>
        {/* Desktop table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-[#faf8f3] text-left text-[11px] uppercase tracking-wider text-[#6a7880]">
              <tr><th className="px-4 py-3">Pickup</th><th className="px-4 py-3">Dropoff</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Active</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-[#efeae0]">
              {prices.map(p => (
                <tr key={p.id} className="hover:bg-[#fcfbf8]">
                  <td className="px-4 py-3 font-medium">{p.pickup_name}</td>
                  <td className="px-4 py-3 font-medium">{p.dropoff_name}</td>
                  <td className="px-4 py-3 font-semibold text-[#1a8a82]">{money(p.price)}</td>
                  <td className="px-4 py-3 text-xs">{p.is_active ? <span className="font-bold text-emerald-700">Yes</span> : 'No'}</td>
                  <td className="px-4 py-3">
                    <button onClick={()=>del(p.id)} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 size={13} className="inline"/> Remove</button>
                  </td>
                </tr>
              ))}
              {prices.length===0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-[#6a7880]">No prices configured yet.</td></tr>}
            </tbody>
          </table>
        </div>
        {/* Mobile cards */}
        <div className="divide-y divide-[#efeae0] sm:hidden">
          {prices.length===0 && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">No prices configured yet.</p>}
          {prices.map(p => (
            <div key={p.id} className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-semibold leading-snug">{p.pickup_name} <span className="text-[#8a949a]">→</span> {p.dropoff_name}</p>
                <p className="mt-1 text-xs text-[#6a7880]">{p.is_active ? 'Active' : 'Inactive'}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="font-bold text-[#1a8a82]">{money(p.price)}</span>
                <button onClick={()=>del(p.id)} className="rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 size={13} className="inline"/> Remove</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  </AppShell>;
}
