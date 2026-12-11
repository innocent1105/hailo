import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout';
import { api, type Stop } from '@/lib/api';
import { Save, Trash2 } from 'lucide-react';

const empty = { id:0, name:'', zone:'', lat:'', lng:'', sort_order:0, is_active:1 };

export default function AdminStops() {
  const [stops, setStops] = useState<Stop[]>([]);
  const [form, setForm] = useState<any>(empty);
  const [msg, setMsg] = useState('');
  const load = async () => { const r = await api.allStops(); setStops(r.stops); };
  useEffect(()=>{ load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try { await api.saveStop({...form, lat: form.lat===''?null:Number(form.lat), lng: form.lng===''?null:Number(form.lng), is_active: !!form.is_active}); setForm(empty); setMsg('Stop saved.'); await load(); }
    catch(e:any){ setMsg(e.message); }
  };
  const edit = (s:any) => setForm({ ...s, lat: s.lat ?? '', lng: s.lng ?? '', is_active: !!s.is_active });
  const del = async (id:number) => { if (!confirm('Delete this stop?')) return; await api.deleteStop(id); load(); };

  const rowActions = (s:Stop) => <div className="flex gap-2">
    <button onClick={()=>edit(s)} className="rounded-lg bg-[#f3efe6] px-3 py-1.5 text-xs font-bold hover:bg-[#ece6d8]">Edit</button>
    <button onClick={()=>del(s.id)} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 size={13} className="inline"/></button>
  </div>;

  return <AppShell title="Stops">
    <div className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]">
      <section className="rounded-2xl border border-[#e6e0d3] bg-white p-4 shadow-sm sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Stops</p>
        <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">{form.id ? 'Edit stop' : 'Add a stop'}</h2>
        {msg && <div className="mt-4 rounded-xl bg-[#f7f4ec] px-4 py-3 text-sm text-[#5f6d75]">{msg}</div>}
        <form onSubmit={save} className="mt-5 space-y-4">
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Stop name</span><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Zone / area</span><input value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})} className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Latitude</span><input value={form.lat} onChange={e=>setForm({...form,lat:e.target.value})} placeholder="-15.39" className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Longitude</span><input value={form.lng} onChange={e=>setForm({...form,lng:e.target.value})} placeholder="28.32" className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Sort order</span><input type="number" value={form.sort_order} onChange={e=>setForm({...form,sort_order:Number(e.target.value)})} className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
            <label className="flex items-center gap-3 pt-1 sm:pt-7"><input type="checkbox" checked={!!form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked?1:0})} className="h-4 w-4 accent-[#1a8a82]" /><span className="text-sm font-semibold">Active</span></label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex items-center gap-2 rounded-xl bg-[#1a8a82] px-4 py-3 text-sm font-bold text-white hover:brightness-95"><Save size={15}/>{form.id?'Update stop':'Add stop'}</button>
            {form.id ? <button type="button" onClick={()=>setForm(empty)} className="rounded-xl border border-[#ddd6c8] px-4 py-3 text-sm font-bold hover:bg-[#f7f4ec]">Cancel</button> : null}
          </div>
        </form>
        <p className="mt-4 text-xs text-[#6a7880]">Tip: include lat/lng so the map and ETA routing work accurately. You can copy coordinates from Google Maps / OpenStreetMap.</p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#e6e0d3] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#efeae0] px-4 py-4 sm:px-5"><h3 className="font-display text-lg font-bold sm:text-xl">Configured stops</h3><span className="text-xs text-[#6a7880]">{stops.length} stops</span></div>
        {/* Desktop table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-[#faf8f3] text-left text-[11px] uppercase tracking-wider text-[#6a7880]">
              <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Zone</th><th className="px-4 py-3">Coords</th><th className="px-4 py-3">Active</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-[#efeae0]">
              {stops.map(s => (
                <tr key={s.id} className="hover:bg-[#fcfbf8]">
                  <td className="px-4 py-3 font-mono text-xs">{s.sort_order}</td>
                  <td className="px-4 py-3 font-semibold">{s.name}</td>
                  <td className="px-4 py-3 text-xs text-[#6a7880]">{s.zone||'-'}</td>
                  <td className="px-4 py-3 text-xs font-mono text-[#6a7880]">{s.lat && s.lng ? `${Number(s.lat).toFixed(5)}, ${Number(s.lng).toFixed(5)}` : '—'}</td>
                  <td className="px-4 py-3">{s.is_active ? <span className="text-xs font-bold text-emerald-700">Yes</span> : <span className="text-xs text-[#9aa5ac]">No</span>}</td>
                  <td className="px-4 py-3">{rowActions(s)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Mobile cards */}
        <div className="divide-y divide-[#efeae0] sm:hidden">
          {stops.length===0 && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">No stops configured yet.</p>}
          {stops.map(s => (
            <div key={s.id} className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-[#6a7880]">Order {s.sort_order} · {s.zone || 'No zone'}</p>
                </div>
                <span className={`text-xs font-bold ${s.is_active ? 'text-emerald-700' : 'text-[#9aa5ac]'}`}>{s.is_active ? 'Active' : 'Inactive'}</span>
              </div>
              <p className="font-mono text-[11px] text-[#6a7880]">{s.lat && s.lng ? `${Number(s.lat).toFixed(5)}, ${Number(s.lng).toFixed(5)}` : 'No coordinates'}</p>
              {rowActions(s)}
            </div>
          ))}
        </div>
      </section>
    </div>
  </AppShell>;
}
