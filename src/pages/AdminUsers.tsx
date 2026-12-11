import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout';
import { api, fmtDate } from '@/lib/api';
import { RefreshCw } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const load = async () => { setLoading(true); try { const r = await api.adminUsers(); setUsers(r.users); } finally { setLoading(false); } };
  useEffect(()=>{ load(); }, []);

  const setStatus = async (id:number, status:string) => {
    try { await api.setUserStatus(id, status); await load(); } catch(e:any){ alert(e.message); }
  };

  const filtered = users.filter(u => `${u.name} ${u.email} ${u.phone||''} ${u.role}`.toLowerCase().includes(q.toLowerCase()));
  const action = (u:any) => u.role !== 'admin' && (
    <button onClick={()=>setStatus(u.id, u.status==='active'?'suspended':'active')} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${u.status==='active'?'bg-red-50 text-red-700 hover:bg-red-100':'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}>
      {u.status==='active'?'Suspend':'Activate'}
    </button>
  );
  const statusPill = (u:any) => <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${u.status==='active'?'bg-emerald-100 text-emerald-800':u.status==='suspended'?'bg-red-100 text-red-700':'bg-amber-100 text-amber-800'}`}>{u.status}</span>;

  return <AppShell title="Users">
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Operations</p><h2 className="font-display text-xl font-bold sm:text-2xl">All users</h2></div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-[#ddd6c8] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#f7f4ec]"><RefreshCw size={15}/>Refresh</button>
      </div>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search users..." className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30 sm:max-w-md" />
      <div className="overflow-hidden rounded-2xl border border-[#e6e0d3] bg-white shadow-sm">
        {/* Desktop table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-[#faf8f3] text-left text-[11px] uppercase tracking-wider text-[#6a7880]">
              <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email / Phone</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Rides</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-[#efeae0]">
              {loading && <tr><td colSpan={8} className="px-4 py-8 text-center text-[#6a7880]">Loading...</td></tr>}
              {!loading && filtered.length===0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-[#6a7880]">No users found.</td></tr>}
              {filtered.map(u => (
                <tr key={u.id} className="hover:bg-[#fcfbf8]">
                  <td className="px-4 py-3 font-mono text-xs">#{u.id}</td>
                  <td className="px-4 py-3 font-semibold">{u.name}</td>
                  <td className="px-4 py-3 text-xs"><div>{u.email}</div><div className="text-[#6a7880]">{u.phone||'-'}</div></td>
                  <td className="px-4 py-3"><span className="rounded-full bg-[#f3efe6] px-2.5 py-1 text-[11px] font-bold capitalize">{u.role}</span></td>
                  <td className="px-4 py-3">{u.ride_count}</td>
                  <td className="px-4 py-3">{statusPill(u)}</td>
                  <td className="px-4 py-3 text-xs text-[#6a7880]">{fmtDate(u.created_at)}</td>
                  <td className="px-4 py-3">{action(u)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-[#efeae0] lg:hidden">
          {loading && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">Loading...</p>}
          {!loading && filtered.length===0 && <p className="px-4 py-8 text-center text-sm text-[#6a7880]">No users found.</p>}
          {filtered.map(u => (
            <div key={u.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[#8a949a]">#{u.id} Â· Joined {fmtDate(u.created_at)}</p>
                  <p className="mt-1 font-semibold">{u.name}</p>
                  <p className="mt-0.5 break-all text-xs text-[#6a7880]">{u.email}{u.phone ? ` Â· ${u.phone}` : ''}</p>
                </div>
                {statusPill(u)}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#f3efe6] px-2.5 py-1 font-bold capitalize">{u.role}</span>
                <span className="rounded-full bg-[#f3efe6] px-2.5 py-1 font-bold">{u.ride_count} rides</span>
                <span className="ml-auto">{action(u)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </AppShell>;
}
