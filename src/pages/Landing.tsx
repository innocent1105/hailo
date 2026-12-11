import { Link } from 'react-router-dom';
import { Brand } from '@/components/layout';
import { ArrowRight, MapPin, ShieldCheck, Users, BusFront, Clock3, CreditCard } from 'lucide-react';

export default function Landing() {
  return <div className="min-h-[100dvh] bg-[#1b3140] text-[#f7f3e9] overflow-hidden">
    <div className="mx-auto max-w-[1400px] px-5 py-5 sm:px-8 lg:px-12">
      <nav className="flex items-center justify-between">
        <Brand />
        <div className="flex items-center gap-3">
          <Link to="/login" className="hidden sm:inline-flex rounded-xl px-4 py-2.5 text-sm font-bold text-white/75 hover:text-white hover:bg-white/5">Sign in</Link>
          <Link to="/signup" className="inline-flex items-center gap-2 rounded-xl bg-[#f0a33b] px-4 py-2.5 text-sm font-bold text-[#1b3140] hover:brightness-95">Get started <ArrowRight size={15}/></Link>
        </div>
      </nav>

      <section className="grid min-h-[calc(100dvh-6rem)] items-center gap-10 py-14 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-2 font-mono text-[10px] uppercase tracking-[.18em] text-white/70">
            <span className="h-2 w-2 rounded-full bg-[#f0a33b]" /> Lusaka, Zambia • shared mobility
          </div>
          <h1 className="max-w-xl font-display text-[clamp(3.2rem,8vw,7rem)] font-bold leading-[.9] tracking-[-.07em]">
            Public transport,<br /><span className="text-[#f0a33b]">finally in sync.</span>
          </h1>
          <p className="mt-8 max-w-md text-base leading-relaxed text-white/65 sm:text-lg">
            Hailo groups passengers at registered bus stops, connects them with approved drivers, and gives operations a clear view of every ride.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/signup" className="inline-flex items-center gap-2 rounded-xl bg-[#f0a33b] px-5 py-3.5 text-sm font-bold text-[#1b3140] hover:brightness-95">Book a ride <ArrowRight size={16}/></Link>
            <Link to="/signup?role=driver" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3.5 text-sm font-bold text-white hover:bg-white/5">Become a driver</Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            {['Stop-based', 'Fixed fares', 'Admin controlled', 'Mobile money ready'].map(t => <span key={t} className="rounded-lg bg-white/10 px-3 py-2 text-xs font-bold text-white/70">{t}</span>)}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-10 rounded-full bg-[#1a8a82]/20 blur-3xl" />
          <div className="relative rounded-[2rem] border border-white/10 bg-[#dce8dd] p-6 text-[#1b3140] shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[.16em] text-[#1a8a82] font-bold">Live network</p>
                <h2 className="mt-2 font-display text-3xl font-bold">Great East Road corridor</h2>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#1b3140] text-[#f0a33b]"><BusFront/></div>
            </div>
            <div className="mt-8 space-y-3">
              {[['UNZA Main Gate','Pickup hub','7 waiting'],['Manda Hill','Shared stop','12 min'],['Arcades','Shared stop','18 min'],['Kabulonga','Drop-off zone','24 min']].map((r,i)=>(
                <div key={r[0]} className="flex items-center gap-4 rounded-2xl bg-white/80 p-4">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl ${i===0?'bg-[#1a8a82] text-white':'bg-[#f0a33b]/20 text-[#1b3140]'}`}><MapPin size={18}/></div>
                  <div className="flex-1"><p className="text-sm font-bold">{r[0]}</p><p className="text-xs text-[#5f6d75]">{r[1]}</p></div>
                  <span className="text-xs font-bold text-[#1a8a82]">{r[2]}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[{i:Users,v:'Multi-seat',l:'Book for 1+ people'},{i:Clock3,v:'ETA',l:'Distance-based time'},{i:CreditCard,v:'Fixed fare',l:'Admin controlled'}].map(x=>(
                <div key={x.v} className="rounded-xl bg-[#1b3140] p-3 text-[#f7f3e9]"><x.i size={16} className="text-[#f0a33b]"/><p className="mt-3 text-xs font-bold">{x.v}</p><p className="mt-1 text-[10px] text-white/55">{x.l}</p></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 py-10 grid gap-4 sm:grid-cols-3">
        {[{i:MapPin,t:'Stop-to-stop booking',d:'Pick registered stops, see the route on a real map, and get a fare before you confirm.'},
          {i:ShieldCheck,t:'Approved drivers',d:'Drivers submit license, NRC, and car image and only go live after admin approval.'},
          {i:Users,t:'Built for operations',d:'Admin controls stops, prices, users, drivers, rides, and sees weekly/monthly reports.'}].map(f=>(
          <div key={f.t} className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f0a33b]/20 text-[#f0a33b]"><f.i size={18}/></div>
            <h3 className="mt-4 font-display text-lg font-bold">{f.t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/60">{f.d}</p>
          </div>
        ))}
      </section>
    </div>
  </div>;
}
