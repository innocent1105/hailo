import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Brand } from '@/components/layout';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const { refresh } = useAuth();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setLoading(true);
    try {
      const r = await api.login(email, password);
      await refresh();
      nav(r.user.role === 'admin' ? '/admin' : r.user.role === 'driver' ? '/driver' : '/passenger');
    } catch (e: any) { setErr(e.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return <div className="min-h-[100dvh] bg-[#f5f2ea] px-4 py-8 sm:grid sm:place-items-center">
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8 flex justify-center"><Brand /></div>
      <div className="rounded-[1.5rem] border border-[#e6e0d3] bg-white p-6 shadow-sm sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Welcome back</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-.04em]">Sign in to Hailo</h1>
        <p className="mt-2 text-sm text-[#6a7880]">Use your account to book, drive, or manage operations.</p>
        {err && <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{err}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Email</span>
            <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="h-12 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" placeholder="you@example.com" />
          </label>
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Password</span>
            <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="h-12 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" placeholder="••••••••" />
          </label>
          <button disabled={loading} className="w-full rounded-xl bg-[#1a8a82] px-4 py-3.5 text-sm font-bold text-white hover:brightness-95 disabled:opacity-60">{loading?'Signing in...':'Sign in'}</button>
        </form>
        <div className="mt-5 rounded-xl bg-[#f7f4ec] p-4 text-xs text-[#5f6d75]">
          <p className="font-bold text-[#1f3342]">Demo admin account</p>
          <p className="mt-1">Email: <span className="font-mono">admin@hailo.local</span></p>
          <p>Password: <span className="font-mono">Admin@12345</span></p>
        </div>
        <p className="mt-6 text-center text-sm text-[#6a7880]">No account? <Link to="/signup" className="font-bold text-[#1a8a82] hover:underline">Create one</Link></p>
      </div>
    </div>
  </div>;
}
