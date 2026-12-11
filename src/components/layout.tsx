import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { BusFront, LogOut, Menu, X, LayoutDashboard, MapPin, Route, Users, CreditCard, BarChart3, CarFront, UserRound, WalletCards, History } from 'lucide-react';
import { useState } from 'react';

export function Brand() {
  return <Link to="/" className="flex items-center gap-2.5">
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f0a33b] text-[#1b3140] shadow-[4px_4px_0_#1b3140]"><BusFront size={18} strokeWidth={2.5} /></span>
    <span className="font-display text-xl font-bold tracking-[-.04em] text-inherit">hailo<span className="text-[#1a8a82]">.</span></span>
  </Link>;
}

export function AppShell({ children, title }: { children: React.ReactNode; title: string }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const role = user?.role || 'passenger';
  const links = role === 'admin'
    ? [['/admin','Overview',LayoutDashboard],['/admin/rides','Rides',Route],['/admin/drivers','Drivers',Users],['/admin/users','Users',UserRound],['/admin/stops','Stops',MapPin],['/admin/prices','Prices',CreditCard],['/admin/reports','Reports',BarChart3]] as const
    : role === 'driver'
    ? [['/driver','Dashboard',LayoutDashboard],['/driver/rides','My Rides',Route],['/driver/report','Trip Report',WalletCards],['/driver/profile','Driver Profile',CarFront]] as const
    : [['/passenger','Book a Ride',MapPin],['/passenger/rides','My Rides',History],['/passenger/profile','Profile',UserRound]] as const;

  return <div className="min-h-[100dvh] bg-[#f5f2ea] text-[#1f3342] lg:flex">
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] transform flex-col bg-[#1b3140] text-[#f7f3e9] transition-transform duration-200 lg:static lg:w-[260px] lg:max-w-none lg:translate-x-0 ${open ? 'translate-x-0':'-translate-x-full'}`}>
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5 sm:h-[4.5rem] sm:px-6">
        <div className="text-[#f7f3e9]"><Brand /></div>
        <button className="grid h-9 w-9 place-items-center rounded-lg text-white/70 hover:bg-white/10 lg:hidden" onClick={()=>setOpen(false)} aria-label="Close menu"><X size={20}/></button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4">
        <p className="px-3 pb-3 font-mono text-[10px] uppercase tracking-[.18em] text-white/40">{role} console</p>
        <nav className="space-y-1">
          {links.map(([href,label,Icon]) => (
            <NavLink key={href} to={href} end={href==='/admin'||href==='/driver'||href==='/passenger'} onClick={()=>setOpen(false)}
              className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${isActive?'bg-white/10 text-white':'text-white/65 hover:bg-white/5 hover:text-white'}`}>
              <Icon size={17}/>{label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3 pt-6">
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="truncate text-xs font-bold">{user?.name}</p>
            <p className="mt-1 truncate text-[11px] text-white/50">{user?.email}</p>
            <p className="mt-2 inline-flex rounded-full bg-[#1a8a82]/25 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#8fe0d8]">{role}</p>
          </div>
          <button onClick={async()=>{ await logout(); nav('/login'); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-white/65 hover:bg-white/5 hover:text-white"><LogOut size={16}/>Sign out</button>
        </div>
      </div>
    </aside>
    {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={()=>setOpen(false)} />}
    <main className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#e2ddd0] bg-[#f5f2ea]/95 px-3 backdrop-blur sm:h-[4.5rem] sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-black/5 lg:hidden" onClick={()=>setOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="min-w-0"><p className="truncate font-mono text-[10px] font-bold uppercase tracking-[.18em] text-[#1a8a82]">Hailo / {role}</p><h1 className="truncate font-display text-base font-bold tracking-[-.03em] sm:text-lg">{title}</h1></div>
        </div>
        <div className="hidden shrink-0 sm:block"><span className="rounded-xl border border-[#e8e2d6] bg-white px-3 py-2 text-xs font-semibold text-[#5a6a74] shadow-sm">{user?.name}</span></div>
      </header>
      <div className="mx-auto w-full max-w-[1400px] flex-1 p-3 sm:p-6 lg:p-10">{children}</div>
    </main>
  </div>;
}

export function StatCard({label,value,detail,icon:Icon,tone='teal'}:{label:string;value:string|number;detail?:string;icon:any;tone?:'teal'|'orange'|'dark'}) {
  const tones: any = { teal:'bg-[#1a8a82]/10 text-[#1a8a82]', orange:'bg-[#f0a33b]/20 text-[#a06210]', dark:'bg-[#1b3140] text-[#f7f3e9]' };
  return <div className="rounded-2xl border border-[#e6e0d3] bg-white p-4 shadow-sm">
    <div className="mb-4 flex items-start justify-between"><span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}><Icon size={17}/></span>{detail && <span className="text-[11px] font-bold text-[#1a8a82]">{detail}</span>}</div>
    <p className="font-mono text-2xl font-medium tracking-[-.04em]">{value}</p>
    <p className="mt-1 text-xs font-semibold text-[#6a7880]">{label}</p>
  </div>;
}
