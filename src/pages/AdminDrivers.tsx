import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout';
import { api, money } from '@/lib/api';
import { RefreshCw, Check, X } from 'lucide-react';

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [note, setNote] = useState<Record<number,string>>({});

  const load = async () => { setLoading(true); try { const r = await api.adminDrivers(); setDrivers(r.drivers); } finally { setLoading(false); } };
  useEffect(()=>{ load(); }, []);

  const act = async (id:number, status:'approved'|'rejected'|'pending') => {
    try { await api.approveDriver({driver_id:id, status, note: note[id]||''}); await load(); } catch(e:any){ alert(e.message); }
  };

  const filtered = drivers.filter(d => `${d.name} ${d.email} ${d.car_plate} ${d.license_number} ${d.nrc_number}`.toLowerCase().includes(q.toLowerCase()));
  const badge = (s:string) => ({pending:'bg-amber-100 text-amber-800', approved:'bg-emerald-100 text-emerald-800', rejected:'bg-red-100 text-red-700'}[s] || 'bg-gray-100 text-gray-700');
  const docs = (d:any) => <div className="flex gap-2">
    {d.car_image_path && <a href={d.car_image_path} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-[#1a8a82] underline">Car</a>}
    {d.license_image_path && <a href={d.license_image_path} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-[#1a8a82] underline">License</a>}
    {d.nrc_image_path && <a href={d.nrc_image_path} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-[#1a8a82] underline">NRC</a>}
  </div>;
  const actions = (d:any) => <div className="space-y-2">
    <input value={note[d.id] ?? d.approval_note ?? ''} onChange={e=>setNote({...note,[d.id]:e.target.value})} placeholder="Note (optional)" className="h-9 w-full rounded-lg border border-[#ddd6c8] px-3 text-xs outline-none focus:ring-2 focus:ring-[#1a8a82]/30" />
    <div className="flex flex-wrap gap-2">
      <button onClick={()=>act(d.id,'approved')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white"><Check size={13}/>Approve</button>
      <button onClick={()=>act(d.id,'rejected')} className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white"><X size={13}/>Reject</button>
    </div>
  </div>;

  return <AppShell title="Drivers">
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Operations</p><h2 className="font-display text-xl font-bold sm:text-2xl">Driver approvals & profiles</h2></div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-[#ddd6c8] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#f7f4ec]"><RefreshCw size={15}/>Refresh</button>
      </div>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search drivers..." className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30 sm:max-w-md" />

      <div className="overflow-hidden rounded-2xl border border-[#e6e0d3] bg-white shadow-sm">
        {/* Desktop table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[1100px] text-sm">
            <thead className="bg-[#faf8f3] text-left text-[11px] uppercase tracking-wider text-[#6a7880]">
              <tr><th className="px-4 py-3">Driver</th><th className="px-4 py-3">Vehicle</th><th className="px-4 py-3">License / NRC</th><th className="px-4 py-3">Docs</th><th className="px-4 py-3">Stats</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-[#efeae0]">
              {loading && <tr><td colSpan={7} className="px-4 py-8 text-center text-[#6a7880]">Loading...</td></tr>}
              {!loading && filtered.length===0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-[#6a7880]">No drivers found.</td></tr>}
              {filtered.map(d => (
                <tr key={d.id} className="hover:bg-[#fcfbf8] align-top">
                  <td className="px-4 py-3"><div className="font-semibold">{d.name}</div><div className="text-xs text-[#6a7880]">{d.email}</div><div className="text-xs text-[#6a7880]">{d.phone||'-'}</div></td>
                  <td className="px-4 py-3"><div className="font-medium">{d.car_make} {d.car_model}</div><div className="text-xs text-[#6a7880]">{d.car_plate} {d.car_color?`â€¢ ${d.car_color}`:''}</div></td>
                  <td className="px-4 py-3 text-xs"><div>Lic: <span className="font-semibold">{d.license_number}</span></div><div>NRC: <span className="font-semibold">{d.nrc_number}</span></div></td>
                  <td className="px-4 py-3">{docs(d)}</td>
                  <td className="px-4 py-3 text-xs"><div>{d.completed_trips} trips</div><div className="text-[#6a7880]">{money(d.total_earnings||0)}</div><div className="text-[#6a7880]">{d.avg_rating ? `â˜… ${d.avg_rating}` : 'No rating'}</div></td>
                  <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${badge(d.approval_status)}`}>{d.approval_status}</span>{d.approval_note && <div className="mt-1 max-w-[180px] text-[11px] text-[#6a7880]">{d.approval_note}</div>}</td>
                  <td className="px-4 py-3"><div className="min-w-[180px]">{actions(d)}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-[#efeae0] lg:hidden">
          {loading && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">Loading...</p>}
          {!loading && filtered.length===0 && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">No drivers found.</p>}
          {filtered.map(d => (
            <div key={d.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{d.name}</p>
                  <p className="mt-0.5 break-all text-xs text-[#6a7880]">{d.email}</p>
                  <p className="text-xs text-[#6a7880]">{d.phone||'-'}</p>
                </div>
                <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${badge(d.approval_status)}`}>{d.approval_status}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-[#6a7880]">Vehicle</span><p className="font-semibold">{d.car_make} {d.car_model}</p><p className="text-[#6a7880]">{d.car_plate}{d.car_color?` â€¢ ${d.car_color}`:''}</p></div>
                <div><span className="text-[#6a7880]">Stats</span><p className="font-semibold">{d.completed_trips} trips</p><p className="text-[#6a7880]">{money(d.total_earnings||0)} {d.avg_rating ? `â€¢ â˜… ${d.avg_rating}` : ''}</p></div>
              </div>
              <div className="text-xs"><span className="text-[#6a7880]">License/NRC: </span><span className="font-semibold">{d.license_number} Â· {d.nrc_number}</span></div>
              {d.approval_note && <p className="text-[11px] text-[#6a7880]">Note: {d.approval_note}</p>}
              {docs(d)}
              {actions(d)}
            </div>
          ))}
        </div>
      </div>
    </div>
  </AppShell>;
}
