import { useEffect, useState } from 'react';
import { AppShell, StatCard } from '@/components/layout';
import { TripMapButton } from '@/components/TripMap';
import { api, money, fmtDate, type Ride } from '@/lib/api';
import { WalletCards, Route, Users, Star } from 'lucide-react';

export default function DriverReport() {
  const [data, setData] = useState<{summary:any; rides:Ride[]}|null>(null);
  const [err, setErr] = useState('');
  useEffect(()=>{ api.driverReport().then(setData).catch(e=>setErr(e.message)); }, []);
  return <AppShell title="Trip report">
    <div className="space-y-6">
      {err && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{err}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total trips" value={data?.summary?.trips || 0} icon={Route} />
        <StatCard label="Gross fares" value={money(data?.summary?.gross || 0)} icon={WalletCards} tone="orange" />
        <StatCard label="Earnings (80%)" value={money(data?.summary?.earnings || 0)} icon={WalletCards} tone="dark" />
        <StatCard label="Avg rating" value={data?.summary?.avg_rating ? Number(data.summary.avg_rating).toFixed(1) : 'â€”'} detail={`${data?.summary?.passengers||0} passengers`} icon={Star} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e6e0d3] bg-white shadow-sm">
        <div className="border-b border-[#efeae0] px-5 py-4"><h2 className="font-display text-xl font-bold">Trip history</h2><p className="text-xs text-[#6a7880] mt-1">Your completed and in-progress trips.</p></div>
        {/* Desktop table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[940px] text-sm">
            <thead className="bg-[#faf8f3] text-left text-[11px] uppercase tracking-wider text-[#6a7880]">
              <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Route</th><th className="px-4 py-3">Passenger</th><th className="px-4 py-3">People</th><th className="px-4 py-3">Fare</th><th className="px-4 py-3">Earning</th><th className="px-4 py-3">Rating</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Map</th></tr>
            </thead>
            <tbody className="divide-y divide-[#efeae0]">
              {!data && <tr><td colSpan={9} className="px-4 py-8 text-center text-[#6a7880]">Loading...</td></tr>}
              {data?.rides?.length===0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-[#6a7880]">No trips yet.</td></tr>}
              {data?.rides?.map(r => (
                <tr key={r.id} className="hover:bg-[#fcfbf8]">
                  <td className="px-4 py-3 font-mono text-xs">#{r.id}</td>
                  <td className="px-4 py-3 font-semibold">{r.pickup_name} â†’ {r.dropoff_name}</td>
                  <td className="px-4 py-3 text-xs">{r.passenger_name}</td>
                  <td className="px-4 py-3">{r.passenger_count}</td>
                  <td className="px-4 py-3">{money(r.total_fare)}</td>
                  <td className="px-4 py-3 font-semibold text-[#1a8a82]">{r.driver_earnings ? money(r.driver_earnings) : '-'}</td>
                  <td className="px-4 py-3">{r.rating ? `â˜… ${r.rating}` : <span className="text-[#9aa5ac]">â€”</span>}</td>
                  <td className="px-4 py-3 text-xs text-[#6a7880]">{fmtDate(r.completed_at || r.requested_at)}</td>
                  <td className="px-4 py-3"><TripMapButton ride={r} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-[#efeae0] lg:hidden">
          {!data && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">Loading...</p>}
          {data?.rides?.length===0 && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">No trips yet.</p>}
          {data?.rides?.map(r => (
            <div key={r.id} className="space-y-3 p-4">
              <div>
                <p className="font-mono text-[11px] text-[#8a949a]">#{r.id} Â· {fmtDate(r.completed_at || r.requested_at)}</p>
                <p className="mt-1 font-semibold leading-snug">{r.pickup_name} <span className="text-[#8a949a]">â†’</span> {r.dropoff_name}</p>
                <p className="mt-1 text-xs text-[#6a7880]">{r.passenger_name} â€¢ {r.passenger_count} passenger(s)</p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div><span className="text-[#6a7880]">Fare</span><p className="font-bold">{money(r.total_fare)}</p></div>
                <div><span className="text-[#6a7880]">Earning</span><p className="font-semibold text-[#1a8a82]">{r.driver_earnings ? money(r.driver_earnings) : '-'}</p></div>
                <div><span className="text-[#6a7880]">Rating</span><p className="font-semibold">{r.rating ? `â˜… ${r.rating}` : 'â€”'}</p></div>
              </div>
              <TripMapButton ride={r} label="View map" className="w-full justify-center py-2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </AppShell>;
}
