import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout';
import { TripMapButton } from '@/components/TripMap';
import { api, money, fmtDate, type Ride } from '@/lib/api';
import { RefreshCw } from 'lucide-react';

const badge = (s:string) => {
  const m:any = {requested:'bg-amber-100 text-amber-800', assigned:'bg-blue-100 text-blue-800', boarding:'bg-indigo-100 text-indigo-800', in_progress:'bg-cyan-100 text-cyan-800', completed:'bg-emerald-100 text-emerald-800', paid:'bg-green-100 text-green-800', cancelled:'bg-red-100 text-red-700'};
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${m[s]||'bg-gray-100 text-gray-700'}`}>{s.replace('_',' ')}</span>;
};

export default function AdminRides() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const load = async () => { setLoading(true); try { const r = await api.allRides(); setRides(r.rides); } finally { setLoading(false); } };
  useEffect(()=>{ load(); }, []);
  const filtered = rides.filter(r => (status==='all' || r.status===status) && (`${r.id} ${r.passenger_name} ${r.driver_name||''} ${r.pickup_name} ${r.dropoff_name} ${r.booked_for_name||''}`.toLowerCase().includes(q.toLowerCase())));

  return <AppShell title="Rides">
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Operations</p><h2 className="font-display text-xl font-bold sm:text-2xl">All rides</h2></div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-[#ddd6c8] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#f7f4ec]"><RefreshCw size={15}/>Refresh</button>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search passenger, driver, route, id..." className="h-11 min-w-0 flex-1 rounded-xl border border-[#ddd6c8] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" />
        <select value={status} onChange={e=>setStatus(e.target.value)} className="h-11 rounded-xl border border-[#ddd6c8] bg-white px-4 text-sm font-semibold">
          {['all','requested','assigned','boarding','in_progress','completed','paid','cancelled'].map(s=><option key={s} value={s}>{s==='all'?'All statuses':s.replace('_',' ')}</option>)}
        </select>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#e6e0d3] bg-white shadow-sm">
        {/* Desktop table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[1220px] text-sm">
            <thead className="bg-[#faf8f3] text-left text-[11px] uppercase tracking-wider text-[#6a7880]">
              <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Passenger</th><th className="px-4 py-3">Route</th><th className="px-4 py-3">People</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Driver</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Requested</th><th className="px-4 py-3">Map</th></tr>
            </thead>
            <tbody className="divide-y divide-[#efeae0]">
              {loading && <tr><td colSpan={10} className="px-4 py-8 text-center text-[#6a7880]">Loading...</td></tr>}
              {!loading && filtered.length===0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-[#6a7880]">No rides found.</td></tr>}
              {filtered.map(r => (
                <tr key={r.id} className="hover:bg-[#fcfbf8]">
                  <td className="px-4 py-3 font-mono text-xs">#{r.id}</td>
                  <td className="px-4 py-3"><div className="font-semibold">{r.passenger_name}</div>{r.booked_for_name && <div className="text-xs text-[#9a6a1a]">For: {r.booked_for_name} {r.booked_for_phone}</div>}</td>
                  <td className="px-4 py-3"><div className="font-medium">{r.pickup_name} â†’ {r.dropoff_name}</div><div className="text-xs text-[#6a7880]">{r.distance_km?`${Number(r.distance_km).toFixed(1)} km`:''} {r.estimated_minutes?`â€¢ ~${r.estimated_minutes} min`:''}</div></td>
                  <td className="px-4 py-3">{r.passenger_count}</td>
                  <td className="px-4 py-3 font-semibold">{money(r.total_fare)}</td>
                  <td className="px-4 py-3 text-xs">{r.driver_name || <span className="text-[#9aa5ac]">Unassigned</span>}</td>
                  <td className="px-4 py-3">{badge(r.status)}</td>
                  <td className="px-4 py-3"><span className={`text-xs font-bold ${r.payment_status==='paid'?'text-emerald-700':'text-amber-700'}`}>{r.payment_status}</span>{r.rating ? <div className="text-[11px] text-[#6a7880]">â˜… {r.rating}</div>:null}</td>
                  <td className="px-4 py-3 text-xs text-[#6a7880]">{fmtDate(r.requested_at)}</td>
                  <td className="px-4 py-3"><TripMapButton ride={r} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-[#efeae0] lg:hidden">
          {loading && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">Loading...</p>}
          {!loading && filtered.length===0 && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">No rides found.</p>}
          {filtered.map(r => (
            <div key={r.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[#8a949a]">#{r.id} Â· {fmtDate(r.requested_at)}</p>
                  <p className="mt-1 font-semibold leading-snug">{r.pickup_name} <span className="text-[#8a949a]">â†’</span> {r.dropoff_name}</p>
                  <p className="mt-1 text-xs text-[#6a7880]">{r.passenger_name}{r.booked_for_name ? ` Â· For: ${r.booked_for_name}` : ''}</p>
                </div>
                {badge(r.status)}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-[#6a7880]">Total</span><p className="font-bold">{money(r.total_fare)}</p></div>
                <div><span className="text-[#6a7880]">Driver</span><p className="font-semibold">{r.driver_name || 'Unassigned'}</p></div>
                <div><span className="text-[#6a7880]">People</span><p className="font-semibold">{r.passenger_count}</p></div>
                <div><span className="text-[#6a7880]">Payment</span><p className={`font-semibold ${r.payment_status==='paid'?'text-emerald-700':'text-amber-700'}`}>{r.payment_status}{r.rating ? ` Â· â˜… ${r.rating}` : ''}</p></div>
              </div>
              <TripMapButton ride={r} label="View map" className="w-full justify-center py-2" />
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-[#6a7880]">Showing {filtered.length} of {rides.length} rides.</p>
    </div>
  </AppShell>;
}
