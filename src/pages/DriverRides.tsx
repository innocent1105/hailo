import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout';
import { TripMapButton } from '@/components/TripMap';
import { api, money, fmtDate, type Ride } from '@/lib/api';
import { RefreshCw } from 'lucide-react';

const badge = (s:string) => {
  const m:any = {requested:'bg-amber-100 text-amber-800', assigned:'bg-blue-100 text-blue-800', boarding:'bg-indigo-100 text-indigo-800', in_progress:'bg-cyan-100 text-cyan-800', completed:'bg-emerald-100 text-emerald-800', paid:'bg-green-100 text-green-800', cancelled:'bg-red-100 text-red-700'};
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${m[s]||'bg-gray-100 text-gray-700'}`}>{s.replace('_',' ')}</span>;
};

function Actions({ r, act, accept }: { r: Ride; act:(id:number,status:string)=>void; accept:(id:number)=>void }) {
  return <div className="flex flex-wrap gap-2">
    {r.status==='requested' && <button onClick={()=>accept(r.id)} className="rounded-lg bg-[#1a8a82] px-3 py-1.5 text-xs font-bold text-white">Accept</button>}
    {r.status==='assigned' && <button onClick={()=>act(r.id,'boarding')} className="rounded-lg bg-[#f0a33b] px-3 py-1.5 text-xs font-bold text-[#1b3140]">Boarding</button>}
    {r.status==='boarding' && <button onClick={()=>act(r.id,'in_progress')} className="rounded-lg bg-[#1a8a82] px-3 py-1.5 text-xs font-bold text-white">Start</button>}
    {r.status==='in_progress' && <button onClick={()=>act(r.id,'completed')} className="rounded-lg bg-[#1b3140] px-3 py-1.5 text-xs font-bold text-white">Complete</button>}
    {['completed','paid','cancelled'].includes(r.status) && <span className="text-xs text-[#7a868d]">â€”</span>}
  </div>;
}

export default function DriverRides() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const load = async () => { setLoading(true); try { const r = await api.availableRides(); setRides(r.rides); } finally { setLoading(false); } };
  useEffect(()=>{ load(); }, []);

  const act = async (id:number, status:string) => { try { await api.rideStatus(id,status); load(); } catch(e:any){ alert(e.message); } };
  const accept = async (id:number) => { try { await api.acceptRide(id); load(); } catch(e:any){ alert(e.message); } };

  return <AppShell title="My rides">
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Driver</p><h2 className="font-display text-xl font-bold sm:text-2xl">Ride queue & assignments</h2></div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-[#ddd6c8] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#f7f4ec]"><RefreshCw size={15}/>Refresh</button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#e6e0d3] bg-white shadow-sm">
        {/* Desktop table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[1060px] text-sm">
            <thead className="bg-[#faf8f3] text-left text-[11px] uppercase tracking-wider text-[#6a7880]">
              <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Route</th><th className="px-4 py-3">Passenger</th><th className="px-4 py-3">People</th><th className="px-4 py-3">Fare</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Requested</th><th className="px-4 py-3">Map</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-[#efeae0]">
              {loading && <tr><td className="px-4 py-8 text-center text-[#6a7880]" colSpan={9}>Loading...</td></tr>}
              {!loading && rides.length===0 && <tr><td className="px-4 py-8 text-center text-[#6a7880]" colSpan={9}>No rides available.</td></tr>}
              {rides.map(r => (
                <tr key={r.id} className="hover:bg-[#fcfbf8]">
                  <td className="px-4 py-3 font-mono text-xs">#{r.id}</td>
                  <td className="px-4 py-3"><div className="font-semibold">{r.pickup_name} â†’ {r.dropoff_name}</div><div className="text-xs text-[#6a7880]">{r.distance_km?`${Number(r.distance_km).toFixed(1)} km`:''} {r.estimated_minutes?`â€¢ ~${r.estimated_minutes} min`:''}</div></td>
                  <td className="px-4 py-3 text-xs">{r.passenger_name}<div className="text-[#6a7880]">{r.passenger_phone || ''}</div>{r.booked_for_name && <div className="text-[#9a6a1a]">For: {r.booked_for_name}</div>}</td>
                  <td className="px-4 py-3">{r.passenger_count}</td>
                  <td className="px-4 py-3 font-semibold">{money(r.total_fare)}</td>
                  <td className="px-4 py-3">{badge(r.status)}</td>
                  <td className="px-4 py-3 text-xs text-[#6a7880]">{fmtDate(r.requested_at)}</td>
                  <td className="px-4 py-3"><TripMapButton ride={r} /></td>
                  <td className="px-4 py-3"><Actions r={r} act={act} accept={accept} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-[#efeae0] lg:hidden">
          {loading && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">Loading...</p>}
          {!loading && rides.length===0 && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">No rides available.</p>}
          {rides.map(r => (
            <div key={r.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[#8a949a]">#{r.id} Â· {fmtDate(r.requested_at)}</p>
                  <p className="mt-1 font-semibold leading-snug">{r.pickup_name} <span className="text-[#8a949a]">â†’</span> {r.dropoff_name}</p>
                  <p className="mt-1 text-xs text-[#6a7880]">{r.passenger_name} â€¢ {r.passenger_phone || 'no phone'}{r.booked_for_name ? ` â€¢ For: ${r.booked_for_name}` : ''}</p>
                </div>
                {badge(r.status)}
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div><span className="text-[#6a7880]">Fare</span><p className="font-bold">{money(r.total_fare)}</p></div>
                <div><span className="text-[#6a7880]">People</span><p className="font-semibold">{r.passenger_count}</p></div>
                <div><span className="text-[#6a7880]">Distance</span><p className="font-semibold">{r.distance_km ? `${Number(r.distance_km).toFixed(1)} km` : 'â€”'}</p></div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <TripMapButton ride={r} label="View map" />
                <Actions r={r} act={act} accept={accept} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </AppShell>;
}
