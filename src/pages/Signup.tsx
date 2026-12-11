import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Brand } from '@/components/layout';

export default function Signup() {
  const [sp] = useSearchParams();
  const [role, setRole] = useState<'passenger'|'driver'>((sp.get('role') === 'driver' ? 'driver' : 'passenger'));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const { refresh } = useAuth();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setLoading(true);
    try {
      const r = await api.signup({name,email,phone,password,role});
      await refresh();
      nav(r.user.role === 'driver' ? '/driver/profile' : '/passenger');
    } catch (e:any) { setErr(e.message || 'Signup failed'); }
    finally { setLoading(false); }
  };

  return <div className="min-h-[100dvh] bg-[#f5f2ea] px-4 py-8 sm:grid sm:place-items-center">
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8 flex justify-center"><Brand /></div>
      <div className="rounded-[1.5rem] border border-[#e6e0d3] bg-white p-6 shadow-sm sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Create account</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-[-.04em]">Join Hailo</h1>
        <p className="mt-2 text-sm text-[#6a7880]">Book shared rides or register as a driver.</p>
        {err && <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{err}</div>}

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[#f3efe6] p-1">
          {(['passenger','driver'] as const).map(r => (
            <button key={r} type="button" onClick={()=>setRole(r)} className={`rounded-lg px-3 py-2.5 text-sm font-bold capitalize ${role===r?'bg-white shadow-sm text-[#1b3140]':'text-[#6a7880]'}`}>{r}</button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Full name</span>
            <input required value={name} onChange={e=>setName(e.target.value)} className="h-12 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" placeholder="Sarah Mwale" />
          </label>
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Email</span>
            <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="h-12 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" placeholder="you@example.com" />
          </label>
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Phone</span>
            <input value={phone} onChange={e=>setPhone(e.target.value)} className="h-12 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" placeholder="+260..." />
          </label>
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Password</span>
            <input required minLength={6} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="h-12 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" placeholder="Min 6 characters" />
          </label>
          {role === 'driver' && <div className="rounded-xl bg-[#f0a33b]/10 border border-[#f0a33b]/30 p-3 text-xs text-[#7a4e0a]">After signup you'll submit your driver's license, NRC, and car image for admin approval before taking rides.</div>}
          <button disabled={loading} className="w-full rounded-xl bg-[#1a8a82] px-4 py-3.5 text-sm font-bold text-white hover:brightness-95 disabled:opacity-60">{loading?'Creating account...':`Create ${role} account`}</button>
        </form>
        <p className="mt-6 text-center text-sm text-[#6a7880]">Already have an account? <Link to="/login" className="font-bold text-[#1a8a82] hover:underline">Sign in</Link></p>
      </div>
    </div>
  </div>;
}
