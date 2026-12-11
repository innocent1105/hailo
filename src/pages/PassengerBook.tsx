import { useEffect, useMemo, useState } from 'react';
import { AppShell, StatCard } from '@/components/layout';
import MapView, { type RouteInfo } from '@/components/MapView';
import { TripMapPreview } from '@/components/TripMap';
import { api, money, type Stop, type RoutePrice, type Ride } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { MapPin, Navigation, Users, Clock3, CreditCard, Star, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PassengerBook() {
  const { user } = useAuth();
  const [stops, setStops] = useState<Stop[]>([]);
  const [prices, setPrices] = useState<RoutePrice[]>([]);
  const [pickupId, setPickupId] = useState<number|''>('');
  const [dropoffId, setDropoffId] = useState<number|''>('');
  const [count, setCount] = useState(1);
  const [bookForOther, setBookForOther] = useState(false);
  const [otherName, setOtherName] = useState('');
  const [otherPhone, setOtherPhone] = useState('');
  const [routeInfo, setRouteInfo] = useState<RouteInfo|null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{type:'ok'|'err'; text:string}|null>(null);
  const [activeRide, setActiveRide] = useState<Ride|null>(null);
  const [payMethod, setPayMethod] = useState('MTN MoMo');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const load = async () => {
    const [s, p, r] = await Promise.all([api.stops(), api.prices(), api.myRides()]);
    setStops(s.stops);
    setPrices(p.prices);
    const active = r.rides.find(x => !['cancelled'].includes(x.status) && !(x.status === 'paid')) || null;
    setActiveRide(active);
    if (!pickupId && s.stops[0]) setPickupId(s.stops[0].id);
    if (!dropoffId && s.stops[1]) setDropoffId(s.stops[1].id);
  };
  useEffect(() => { load().catch(e=>setMsg({type:'err',text:e.message})); }, []);

  const pickup = useMemo(()=>stops.find(s=>s.id===Number(pickupId))||null, [stops,pickupId]);
  const dropoff = useMemo(()=>stops.find(s=>s.id===Number(dropoffId))||null, [stops,dropoffId]);
  const priceRow = useMemo(()=>prices.find(p=>Number(p.pickup_stop_id)===Number(pickupId) && Number(p.dropoff_stop_id)===Number(dropoffId)), [prices,pickupId,dropoffId]);
  const farePer = priceRow ? Number(priceRow.price) : 0;
  const total = farePer * count;

  const submit = async () => {
    setMsg(null);
    if (!pickupId || !dropoffId) return setMsg({type:'err', text:'Select pickup and dropoff stops.'});
    if (pickupId === dropoffId) return setMsg({type:'err', text:'Pickup and dropoff must be different.'});
    if (!priceRow) return setMsg({type:'err', text:'No fare configured for this route. Please contact admin.'});
    setBusy(true);
    try {
      const r = await api.createRide({
        pickup_stop_id: Number(pickupId),
        dropoff_stop_id: Number(dropoffId),
        passenger_count: count,
        booked_for_name: bookForOther ? otherName : '',
        booked_for_phone: bookForOther ? otherPhone : '',
        distance_km: routeInfo ? Number(routeInfo.distanceKm.toFixed(2)) : null,
        estimated_minutes: routeInfo ? routeInfo.durationMin : null,
      });
      setActiveRide(r.ride);
      setMsg({type:'ok', text:'Ride requested successfully. A driver can now accept it.'});
      setBookForOther(false); setOtherName(''); setOtherPhone('');
    } catch (e:any) { setMsg({type:'err', text:e.message}); }
    finally { setBusy(false); }
  };

  const pay = async () => {
    if (!activeRide) return;
    setBusy(true); setMsg(null);
    try {
      const r = await api.payRate({ ride_id: activeRide.id, rating, comment, method: payMethod });
      setActiveRide(null);
      setMsg({type:'ok', text:`Payment received and driver rated. Thank you!`});
      await load();
    } catch(e:any) { setMsg({type:'err', text:e.message}); }
    finally { setBusy(false); }
  };

  const activeNeedsPayment = activeRide && activeRide.status === 'completed' && activeRide.payment_status !== 'paid';
  const activeInProgress = activeRide && !['completed','paid','cancelled'].includes(activeRide.status);

  return <AppShell title="Book a ride">
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Signed in as" value={user?.name?.split(' ')[0] || 'Passenger'} detail={user?.role} icon={Users} />
        <StatCard label="Estimated time" value={routeInfo ? `${routeInfo.durationMin} min` : '--'} detail={routeInfo ? `${routeInfo.distanceKm.toFixed(1)} km` : 'Select route'} icon={Clock3} tone="orange" />
        <StatCard label="Fare (per person)" value={farePer ? money(farePer) : 'N/A'} detail={count>1?`Total ${money(total)}`:'Fixed by admin'} icon={CreditCard} tone="dark" />
      </div>

      {msg && <div className={`rounded-xl border px-4 py-3 text-sm flex gap-2 items-start ${msg.type==='ok'?'bg-emerald-50 border-emerald-200 text-emerald-800':'bg-red-50 border-red-200 text-red-700'}`}>
        {msg.type==='ok'?<CheckCircle2 size={18} className="mt-0.5 shrink-0"/>:<AlertCircle size={18} className="mt-0.5 shrink-0"/>}<span>{msg.text}</span>
      </div>}

      {activeNeedsPayment && activeRide && (
        <section className="rounded-2xl border border-[#f0a33b] bg-[#fff9ef] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#a06210] font-bold">Trip completed</p>
              <h2 className="mt-1 font-display text-2xl font-bold">Pay & rate your driver</h2>
              <p className="mt-2 text-sm text-[#6a5a40]">{activeRide.pickup_name} → {activeRide.dropoff_name} • {activeRide.passenger_count} passenger(s) • Total {money(activeRide.total_fare)}</p>
              {activeRide.driver_name && <p className="mt-1 text-sm text-[#6a5a40]">Driver: <span className="font-semibold">{activeRide.driver_name}</span></p>}
            </div>
            <div className="rounded-2xl bg-[#1b3140] px-5 py-4 text-[#f7f3e9]">
              <p className="text-[10px] uppercase tracking-wider text-white/50">Amount due</p>
              <p className="mt-1 font-mono text-3xl">{money(activeRide.total_fare)}</p>
            </div>
          </div>
          <div className="mt-4"><TripMapPreview ride={activeRide} height={210} /></div>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-bold text-[#51606a]">Payment method</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {['MTN MoMo','Airtel Money','Cash'].map(m => (
                  <button key={m} onClick={()=>setPayMethod(m)} className={`rounded-xl border px-3 py-3 text-sm font-semibold ${payMethod===m?'border-[#1a8a82] bg-[#1a8a82]/10 text-[#136a64]':'border-[#e2ddd0] bg-white text-[#5f6d75]'}`}>{m}</button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-bold text-[#51606a]">Rate your driver</p>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={()=>setRating(n)} className="p-1"><Star size={28} className={n<=rating?'fill-[#f0a33b] text-[#f0a33b]':'text-[#d8d2c5]'} /></button>
                ))}
              </div>
              <textarea value={comment} onChange={e=>setComment(e.target.value)} placeholder="Optional comment for the driver..." className="mt-3 w-full rounded-xl border border-[#ddd6c8] bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" rows={3} />
            </div>
          </div>
          <button disabled={busy} onClick={pay} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1a8a82] px-5 py-3 text-sm font-bold text-white hover:brightness-95 disabled:opacity-60"><CreditCard size={16}/>{busy?'Processing...':'Pay now & submit rating'}</button>
        </section>
      )}

      {activeInProgress && activeRide && (
        <section className="rounded-2xl border border-[#1a8a82]/30 bg-[#effaf8] p-5 shadow-sm">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Active ride</p>
          <h2 className="mt-1 font-display text-xl font-bold">{activeRide.pickup_name} → {activeRide.dropoff_name}</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-white px-3 py-1.5 font-bold border border-[#d7ece8]">Status: {activeRide.status.replace('_',' ')}</span>
            <span className="rounded-full bg-white px-3 py-1.5 font-bold border border-[#d7ece8]">{activeRide.passenger_count} passenger(s)</span>
            <span className="rounded-full bg-white px-3 py-1.5 font-bold border border-[#d7ece8]">Total {money(activeRide.total_fare)}</span>
            {activeRide.estimated_minutes && <span className="rounded-full bg-white px-3 py-1.5 font-bold border border-[#d7ece8]">ETA ~{activeRide.estimated_minutes} min</span>}
            {activeRide.driver_name && <span className="rounded-full bg-white px-3 py-1.5 font-bold border border-[#d7ece8]">Driver: {activeRide.driver_name}</span>}
          </div>
          <p className="mt-3 text-sm text-[#55706d]">You'll be prompted to pay and rate when the driver completes the trip.</p>
          <div className="mt-4"><TripMapPreview ride={activeRide} height={210} /></div>
          <button onClick={load} className="mt-4 text-sm font-bold text-[#1a8a82] hover:underline">Refresh status</button>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[.95fr_1.05fr]">
        <section className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Plan your trip</p>
          <h2 className="mt-1 font-display text-2xl font-bold">Where are you going?</h2>
          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#51606a]"><MapPin size={14} className="text-[#1a8a82]"/> Pickup stop</span>
              <select value={pickupId} onChange={e=>setPickupId(Number(e.target.value))} className="h-12 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#1a8a82]/30">
                <option value="">Select pickup</option>
                {stops.map(s=><option key={s.id} value={s.id}>{s.name}{s.zone?` (${s.zone})`:''}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#51606a]"><Navigation size={14} className="text-[#f0a33b]"/> Destination stop</span>
              <select value={dropoffId} onChange={e=>setDropoffId(Number(e.target.value))} className="h-12 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#1a8a82]/30">
                <option value="">Select destination</option>
                {stops.map(s=><option key={s.id} value={s.id}>{s.name}{s.zone?` (${s.zone})`:''}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#51606a]"><Users size={14} className="text-[#1a8a82]"/> Number of people</span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={()=>setCount(c=>Math.max(1,c-1))} className="grid h-11 w-11 place-items-center rounded-xl border border-[#ddd6c8] bg-white text-lg font-bold hover:bg-[#f7f4ec]">-</button>
                <input type="number" min={1} max={20} value={count} onChange={e=>setCount(Math.max(1, Math.min(20, Number(e.target.value)||1)))} className="h-11 w-20 rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] text-center text-sm font-bold outline-none" />
                <button type="button" onClick={()=>setCount(c=>Math.min(20,c+1))} className="grid h-11 w-11 place-items-center rounded-xl border border-[#ddd6c8] bg-white text-lg font-bold hover:bg-[#f7f4ec]">+</button>
                <span className="text-xs text-[#6a7880]">Book for yourself or a group</span>
              </div>
            </label>

            <div className="rounded-xl border border-[#ece7da] bg-[#fbf9f4] p-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={bookForOther} onChange={e=>setBookForOther(e.target.checked)} className="h-4 w-4 accent-[#1a8a82]" />
                <span className="text-sm font-bold text-[#1f3342]">Book on behalf of another person</span>
              </label>
              {bookForOther && <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input value={otherName} onChange={e=>setOtherName(e.target.value)} placeholder="Passenger name" className="h-11 rounded-xl border border-[#ddd6c8] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" />
                <input value={otherPhone} onChange={e=>setOtherPhone(e.target.value)} placeholder="Passenger phone" className="h-11 rounded-xl border border-[#ddd6c8] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" />
              </div>}
            </div>

            <div className="rounded-xl bg-[#f7f4ec] p-4 space-y-2">
              <div className="flex items-center justify-between text-sm"><span className="text-[#6a7880]">Fare per person</span><span className="font-bold">{farePer ? money(farePer) : 'Not set'}</span></div>
              <div className="flex items-center justify-between text-sm"><span className="text-[#6a7880]">Passengers</span><span className="font-bold">{count}</span></div>
              <div className="flex items-center justify-between text-sm"><span className="text-[#6a7880]">Distance / ETA</span><span className="font-bold">{routeInfo ? `${routeInfo.distanceKm.toFixed(1)} km • ~${routeInfo.durationMin} min` : 'Select route'}</span></div>
              <div className="border-t border-[#e6e0d3] pt-2 flex items-center justify-between"><span className="font-bold text-[#1f3342]">Total</span><span className="font-display text-2xl font-bold text-[#1a8a82]">{farePer ? money(total) : '--'}</span></div>
            </div>

            <button disabled={busy || !!activeInProgress || !!activeNeedsPayment} onClick={submit} className="w-full rounded-xl bg-[#1a8a82] px-4 py-3.5 text-sm font-bold text-white hover:brightness-95 disabled:opacity-60">
              {busy ? 'Submitting...' : activeInProgress ? 'You have an active ride' : activeNeedsPayment ? 'Pay for your completed ride first' : 'Request ride'}
            </button>
            <p className="text-[11px] text-[#7a868d]">Fare is fixed per route by admin. You pay after the trip is completed.</p>
          </div>
        </section>

        <div className="space-y-4">
          <MapView stops={stops} pickup={pickup} dropoff={dropoff} onRoute={setRouteInfo} heightClass="h-[320px] sm:h-[430px]" />
          <div className="rounded-2xl border border-[#e6e0d3] bg-white p-5 shadow-sm">
            <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Route preview</p>
            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="font-bold">{pickup?.name || 'Pickup'}</span>
              <span className="h-px flex-1 bg-[#d8d2c5]" />
              <span className="font-bold">{dropoff?.name || 'Dropoff'}</span>
            </div>
            <p className="mt-3 text-xs text-[#6a7880]">Map uses OpenStreetMap tiles and OSRM for road routing and ETA estimation.</p>
          </div>
        </div>
      </div>
    </div>
  </AppShell>;
}
