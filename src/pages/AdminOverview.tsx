import { useEffect, useState } from 'react';
import { AppShell, StatCard } from '@/components/layout';
import { api, money } from '@/lib/api';
import { Users, CarFront, Route, Banknote, Activity, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';

export default function AdminOverview() {
  const [stats, setStats] = useState<any>(null);
  const [err, setErr] = useState('');
  useEffect(()=>{ api.adminStats().then(setStats).catch(e=>setErr(e.message)); }, []);
  const c = stats?.counts || {};
  return <AppShell title="Overview">
    <div className="space-y-6">
      {err && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{err}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Passengers" value={c.users ?? '—'} icon={Users} />
        <StatCard label="Drivers (approved/pending)" value={`${c.approved_drivers ?? 0} / ${c.pending_drivers ?? 0}`} detail={`${c.drivers ?? 0} total`} icon={CarFront} tone="orange" />
        <StatCard label="Total rides" value={c.rides ?? '—'} detail={`${c.active_rides ?? 0} active`} icon={Route} tone="dark" />
        <StatCard label="Completed rides" value={c.completed_rides ?? '—'} icon={CheckCircle2} />
        <StatCard label="Revenue (paid)" value={money(c.revenue || 0)} detail={`Today ${money(c.today_revenue || 0)}`} icon={Banknote} tone="orange" />
        <StatCard label="Passengers moved" value={c.passengers_moved ?? '—'} icon={Activity} tone="dark" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Last 7 days</p>
          <h2 className="mt-1 font-display text-xl font-bold">Rides & revenue</h2>
          <div className="mt-6 h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(stats?.weekly||[]).map((d:any)=>({ ...d, day: String(d.day).slice(5), revenue: Number(d.revenue) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee7d8" />
                <XAxis dataKey="day" tick={{fontSize:12}} />
                <YAxis tick={{fontSize:12}} />
                <Tooltip />
                <Bar dataKey="rides" fill="#1a8a82" radius={[6,6,0,0]} name="Rides" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Last 6 months</p>
          <h2 className="mt-1 font-display text-xl font-bold">Monthly revenue</h2>
          <div className="mt-6 h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={(stats?.monthly||[]).map((d:any)=>({ ...d, revenue: Number(d.revenue) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee7d8" />
                <XAxis dataKey="month" tick={{fontSize:12}} />
                <YAxis tick={{fontSize:12}} />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#f0a33b" strokeWidth={3} dot={{r:4}} name="Revenue (K)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
          <h2 className="font-display text-xl font-bold">Top routes</h2>
          <div className="mt-4 space-y-3">
            {(stats?.topRoutes||[]).length===0 && <p className="text-sm text-[#6a7880]">No route data yet.</p>}
            {(stats?.topRoutes||[]).map((r:any,i:number)=>(
              <div key={i} className="flex items-center justify-between gap-4 border-b border-[#efeae0] pb-3 last:border-0 last:pb-0">
                <div><p className="text-sm font-semibold">{r.route}</p><p className="text-xs text-[#6a7880]">{r.trips} trips</p></div>
                <span className="font-mono text-sm font-medium text-[#1a8a82]">{money(r.revenue)}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
          <h2 className="font-display text-xl font-bold">Ride status breakdown</h2>
          <div className="mt-4 space-y-3">
            {(stats?.statusBreakdown||[]).length===0 && <p className="text-sm text-[#6a7880]">No rides yet.</p>}
            {(stats?.statusBreakdown||[]).map((s:any)=>(
              <div key={s.status} className="flex items-center justify-between rounded-xl bg-[#faf8f3] px-4 py-3">
                <span className="text-sm font-semibold capitalize">{String(s.status).replace('_',' ')}</span>
                <span className="font-mono font-medium">{s.count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  </AppShell>;
}
