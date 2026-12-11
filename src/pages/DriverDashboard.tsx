import { useEffect, useState } from 'react';
import { AppShell, StatCard } from '@/components/layout';
import { api, money, type Ride } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { TripMapButton, TripMapPreview } from '@/components/TripMap';
import { CarFront, Clock3, CheckCircle2, WalletCards, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DriverDashboard() {
  const { user, driver, refresh } = useAuth();
  const [rides, setRides] = useState<Ride[]>([]);
  const [report, setReport] = useState<any>(null);
  const load = async () => {
    const [r, rep] = await Promise.all([api.availableRides().catch(()=>({rides:[]})), api.driverReport().catch(()=>null)]);
    setRides(r.rides || []);
    setReport(rep);
  };
  useEffect(()=>{ load(); }, []);

  const pending = driver?.approval_status !== 'approved';
  const available = rides.filter(r => r.status === 'requested');
  const mineActive = rides.filter(r => r.driver_user_id === user?.id && ['assigned','boarding','in_progress'].includes(r.status));

  return <AppShell title="Driver dashboard">
    <div className="space-y-6">
      {pending && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Driver approval required</p>
              <p className="mt-1 text-sm">Your account is {driver ? `currently "${driver.approval_status}"` : 'missing driver details'}. Submit your license, NRC, and car image on the Driver Profile page. You can accept rides only after admin approval.</p>
              <Link to="/driver/profile" className="mt-3 inline-flex rounded-xl bg-[#1b3140] px-4 py-2 text-sm font-bold text-white">Complete driver profile</Link>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Available requests" value={available.length} detail="Waiting now" icon={Clock3} />
        <StatCard label="My active rides" value={mineActive.length} detail="Assigned to you" icon={CarFront} tone="orange" />
        <StatCard label="Completed trips" value={report?.summary?.trips || 0} detail="All time" icon={CheckCircle2} tone="dark" />
        <StatCard label="Earnings" value={money(report?.summary?.earnings || 0)} detail="Driver share" icon={WalletCards} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">Open ride requests</h2><button onClick={load} className="text-sm font-bold text-[#1a8a82] hover:underline">Refresh</button></div>
          <div className="mt-4 space-y-3">
            {available.length === 0 && <p className="text-sm text-[#6a7880] py-6 text-center">No open requests right now.</p>}
            {available.slice(0,6).map(r => (
              <div key={r.id} className="rounded-xl border border-[#ece7da] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{r.pickup_name} → {r.dropoff_name}</p>
                    <p className="mt-1 text-xs text-[#6a7880]">{r.passenger_count} passenger(s) • {money(r.total_fare)} {r.distance_km?`• ${Number(r.distance_km).toFixed(1)} km`:''} {r.estimated_minutes?`• ~${r.estimated_minutes} min`:''}</p>
                    {r.booked_for_name && <p className="mt-1 text-xs text-[#6a7880]">Booked for: {r.booked_for_name} {r.booked_for_phone}</p>}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <TripMapButton ride={r} />
                    <button disabled={pending} onClick={async()=>{ try{ await api.acceptRide(r.id); await load(); } catch(e:any){ alert(e.message);} }} className="rounded-xl bg-[#1a8a82] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Accept</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
          <h2 className="font-display text-xl font-bold">My active rides</h2>
          <div className="mt-4 space-y-3">
            {mineActive.length === 0 && <p className="text-sm text-[#6a7880] py-6 text-center">No active rides. Accept a request to get started.</p>}
            {mineActive.map(r => (
              <div key={r.id} className="rounded-xl border border-[#ece7da] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{r.pickup_name} → {r.dropoff_name}</p>
                    <p className="mt-1 text-xs text-[#6a7880]">{r.passenger_name} • {r.passenger_phone || 'no phone'} • {r.passenger_count} passenger(s)</p>
                    <span className="mt-2 inline-flex rounded-full bg-[#eef7f6] px-2.5 py-1 text-[11px] font-bold text-[#1a6f69] capitalize">{r.status.replace('_',' ')}</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {r.status === 'assigned' && <button onClick={async()=>{await api.rideStatus(r.id,'boarding'); load();}} className="rounded-lg bg-[#f0a33b] px-3 py-2 text-xs font-bold text-[#1b3140]">Start boarding</button>}
                    {r.status === 'boarding' && <button onClick={async()=>{await api.rideStatus(r.id,'in_progress'); load();}} className="rounded-lg bg-[#1a8a82] px-3 py-2 text-xs font-bold text-white">Start trip</button>}
                    {r.status === 'in_progress' && <button onClick={async()=>{await api.rideStatus(r.id,'completed'); load();}} className="rounded-lg bg-[#1b3140] px-3 py-2 text-xs font-bold text-white">Complete trip</button>}
                  </div>
                </div>
                <div className="mt-3"><TripMapPreview ride={r} height={170} /></div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-[#6a7880]">When you mark a trip complete, the passenger is prompted to pay and rate you.</p>
        </section>
      </div>
    </div>
  </AppShell>;
}
