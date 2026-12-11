import { useEffect, useState } from 'react';
import { AppShell, StatCard } from '@/components/layout';
import { api, money } from '@/lib/api';
import { BarChart3, TrendingUp, Users, Banknote } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Line, LineChart, Legend } from 'recharts';

export default function AdminReports() {
  const [stats, setStats] = useState<any>(null);
  useEffect(()=>{ api.adminStats().then(setStats).catch(()=>{}); }, []);
  const weekly = (stats?.weekly||[]).map((d:any)=>({ ...d, label: String(d.day).slice(5), revenue: Number(d.revenue), rides: Number(d.rides), passengers: Number(d.passengers) }));
  const monthly = (stats?.monthly||[]).map((d:any)=>({ ...d, revenue: Number(d.revenue), rides: Number(d.rides), passengers: Number(d.passengers) }));
  const c = stats?.counts || {};
  const totalWeeklyRevenue = weekly.reduce((a:any,b:any)=>a+Number(b.revenue||0),0);
  const totalWeeklyRides = weekly.reduce((a:any,b:any)=>a+Number(b.rides||0),0);

  return <AppShell title="Reports">
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Analytics</p>
        <h2 className="font-display text-2xl font-bold">Weekly & monthly reports</h2>
        <p className="mt-1 text-sm text-[#6a7880]">Operational and revenue summaries based on ride activity.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="7-day revenue" value={money(totalWeeklyRevenue)} icon={Banknote} />
        <StatCard label="7-day rides" value={totalWeeklyRides} icon={BarChart3} tone="orange" />
        <StatCard label="All-time revenue" value={money(c.revenue||0)} icon={TrendingUp} tone="dark" />
        <StatCard label="Passengers moved" value={c.passengers_moved||0} icon={Users} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
          <h3 className="font-display text-xl font-bold">Weekly rides & passengers</h3>
          <p className="text-xs text-[#6a7880] mt-1">Last 7 days</p>
          <div className="mt-6 h-64 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee7d8" />
                <XAxis dataKey="label" tick={{fontSize:12}} />
                <YAxis tick={{fontSize:12}} />
                <Tooltip />
                <Legend />
                <Bar dataKey="rides" fill="#1a8a82" radius={[6,6,0,0]} name="Rides" />
                <Bar dataKey="passengers" fill="#f0a33b" radius={[6,6,0,0]} name="Passengers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
          <h3 className="font-display text-xl font-bold">Monthly revenue trend</h3>
          <p className="text-xs text-[#6a7880] mt-1">Last 6 months</p>
          <div className="mt-6 h-64 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee7d8" />
                <XAxis dataKey="month" tick={{fontSize:12}} />
                <YAxis tick={{fontSize:12}} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#1a8a82" strokeWidth={3} name="Revenue (K)" />
                <Line type="monotone" dataKey="rides" stroke="#f0a33b" strokeWidth={2} name="Rides" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
        <h3 className="font-display text-xl font-bold">Weekly breakdown</h3>
        <div className="mt-4 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-[#faf8f3] text-left text-[11px] uppercase tracking-wider text-[#6a7880]">
              <tr><th className="px-4 py-3">Day</th><th className="px-4 py-3">Rides</th><th className="px-4 py-3">Passengers</th><th className="px-4 py-3">Revenue</th></tr>
            </thead>
            <tbody className="divide-y divide-[#efeae0]">
              {weekly.length===0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-[#6a7880]">No data for the last 7 days yet.</td></tr>}
              {weekly.map((d:any) => (
                <tr key={d.day}><td className="px-4 py-3 font-medium">{d.day}</td><td className="px-4 py-3">{d.rides}</td><td className="px-4 py-3">{d.passengers}</td><td className="px-4 py-3 font-semibold text-[#1a8a82]">{money(d.revenue)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 divide-y divide-[#efeae0] rounded-xl border border-[#efeae0] sm:hidden">
          {weekly.length===0 && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">No data for the last 7 days yet.</p>}
          {weekly.map((d:any) => (
            <div key={d.day} className="flex items-center justify-between gap-3 px-4 py-3">
              <div><p className="text-sm font-semibold">{d.day}</p><p className="text-xs text-[#6a7880]">{d.rides} rides · {d.passengers} passengers</p></div>
              <span className="text-sm font-semibold text-[#1a8a82]">{money(d.revenue)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  </AppShell>;
}
