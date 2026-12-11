import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Maximize2, Minimize2, MapPin, Navigation, Clock3, Route, WalletCards, UserRound, CarFront, AlertCircle, ExternalLink } from 'lucide-react';
import MapView, { type RouteInfo } from '@/components/MapView';
import { tripStops } from '@/components/TripMap';
import { api, money, fmtDate, type Ride } from '@/lib/api';

const badge = (s:string) => {
  const m:any = {requested:'bg-amber-100 text-amber-800', assigned:'bg-blue-100 text-blue-800', boarding:'bg-indigo-100 text-indigo-800', in_progress:'bg-cyan-100 text-cyan-800', completed:'bg-emerald-100 text-emerald-800', paid:'bg-green-100 text-green-800', cancelled:'bg-red-100 text-red-700'};
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${m[s]||'bg-gray-100 text-gray-700'}`}>{s.replace('_',' ')}</span>;
};

export default function TripGPS() {
  const { id } = useParams();
  const nav = useNavigate();
  const [ride, setRide] = useState<Ride | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [immersive, setImmersive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setErr(''); setRide(null);
    const rideId = Number(id);
    if (!rideId) { setErr('Invalid trip.'); setLoading(false); return; }
    api.getRide(rideId)
      .then(r => { if (!cancelled) setRide(r.ride); })
      .catch(e => { if (!cancelled) setErr(e.message || 'Could not load this trip.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const { pickup, dropoff, hasCoords } = ride ? tripStops(ride) : { pickup: null, dropoff: null, hasCoords: false };
  const distance = routeInfo?.distanceKm ?? (ride?.distance_km != null ? Number(ride.distance_km) : null);
  const eta = routeInfo?.durationMin ?? ride?.estimated_minutes ?? null;

  const directionsUrl = pickup && dropoff
    ? `https://www.google.com/maps/dir/?api=1&origin=${pickup.lat},${pickup.lng}&destination=${dropoff.lat},${dropoff.lng}&travelmode=driving`
    : null;

  return <div className={`gps-screen relative h-[100dvh] w-full overflow-hidden bg-[#dce8dd] ${immersive ? 'gps-immersive' : ''}`}>
    <div className="absolute inset-0">
      {hasCoords && pickup && dropoff ? (
        <MapView
          pickup={pickup}
          dropoff={dropoff}
          showOtherStops={false}
          onRoute={setRouteInfo}
          heightClass="h-full"
          className="rounded-none border-0 shadow-none"
        />
      ) : (
        <div className="grid h-full place-items-center bg-[#f5f2ea] p-6 text-center text-sm text-[#6a7880]">
          <div>
            <MapPin size={28} className="mx-auto mb-3 text-[#1a8a82]" />
            {loading ? 'Loading trip map…' : err || 'Map unavailable — stop coordinates missing.'}
          </div>
        </div>
      )}
    </div>

    {!immersive && (
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] p-3 sm:p-5">
        <div className="pointer-events-auto mx-auto flex w-full max-w-5xl items-center gap-2.5 rounded-2xl border border-white/70 bg-white/95 p-2.5 shadow-xl backdrop-blur sm:gap-3 sm:p-4">
          <button onClick={() => nav(-1)} aria-label="Back" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e2ddd0] bg-white text-[#1f3342] hover:bg-[#f7f4ec]">
            <ArrowLeft size={19} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[.18em] text-[#1a8a82]">
              <span className="inline-flex items-center gap-1"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1a8a82] opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#1a8a82]" /></span>GPS</span>
              {ride ? `Trip #${ride.id}` : 'Trip map'}
            </p>
            <h1 className="mt-0.5 truncate font-display text-sm font-bold sm:text-lg">
              {ride ? <>{ride.pickup_name || pickup?.name || 'Pickup'} <span className="text-[#8a949a]">→</span> {ride.dropoff_name || dropoff?.name || 'Dropoff'}</> : 'Route map'}
            </h1>
          </div>
          {ride && <span className="hidden shrink-0 sm:inline-flex">{badge(ride.status)}</span>}
          <button onClick={() => setImmersive(true)} aria-label="Expand map" title="Expand map" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e2ddd0] bg-white text-[#1f3342] hover:bg-[#f7f4ec]">
            <Maximize2 size={18} />
          </button>
        </div>
      </div>
    )}

    {immersive && (
      <button onClick={() => setImmersive(false)} aria-label="Show trip details" title="Show trip details" className="absolute right-3 top-3 z-[600] inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/95 px-3 py-2 text-xs font-bold text-[#1f3342] shadow-lg backdrop-blur hover:bg-white">
        <Minimize2 size={16} /> Trip details
      </button>
    )}

    {!immersive && (
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[500] p-3 sm:p-5">
        <div className="pointer-events-auto mx-auto w-full max-w-5xl rounded-2xl border border-white/70 bg-white/95 p-4 shadow-2xl backdrop-blur sm:p-5">
          {loading && <p className="text-center text-sm text-[#6a7880]">Loading trip details…</p>}
          {!loading && (err || !ride) && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div><p className="font-bold">Unable to open trip</p><p className="mt-1">{err || 'Trip not found.'}</p></div>
            </div>
          )}
          {!loading && ride && (
            <>
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eef7f6] text-[#1a8a82]"><Route size={18} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#6a7880]">Route</p>
                    <span className="sm:hidden">{badge(ride.status)}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                    <MapPin size={14} className="shrink-0 text-[#1a8a82]" /><span className="truncate">{pickup?.name || ride.pickup_name || 'Pickup'}</span>
                    <span className="h-px w-5 shrink-0 bg-[#d8d2c5]" />
                    <Navigation size={14} className="shrink-0 text-[#f0a33b]" /><span className="truncate">{dropoff?.name || ride.dropoff_name || 'Dropoff'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-[#faf8f3] p-3"><p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#6a7880]"><Route size={12} />Distance</p><p className="mt-1 text-sm font-bold">{distance != null ? `${Number(distance).toFixed(1)} km` : '—'}</p></div>
                <div className="rounded-xl bg-[#faf8f3] p-3"><p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#6a7880]"><Clock3 size={12} />ETA</p><p className="mt-1 text-sm font-bold">{eta != null ? `~${eta} min` : '—'}</p></div>
                <div className="rounded-xl bg-[#faf8f3] p-3"><p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#6a7880]"><WalletCards size={12} />Fare</p><p className="mt-1 text-sm font-bold">{money(ride.total_fare)}</p></div>
                <div className="rounded-xl bg-[#faf8f3] p-3"><p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#6a7880]"><UserRound size={12} />Passengers</p><p className="mt-1 text-sm font-bold">{ride.passenger_count}</p></div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6a7880]">
                <span className="inline-flex items-center gap-1.5"><UserRound size={13} />{ride.passenger_name || 'Passenger'}</span>
                <span className="inline-flex items-center gap-1.5"><CarFront size={13} />{ride.driver_name || 'Driver unassigned'}</span>
                <span>Requested {fmtDate(ride.requested_at)}</span>
                {directionsUrl && <a href={directionsUrl} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[#ddd6c8] bg-white px-2.5 py-1.5 font-bold text-[#1a8a82] hover:bg-[#f7f4ec]"><ExternalLink size={13} />Open directions</a>}
              </div>
            </>
          )}
        </div>
      </div>
    )}
  </div>;
}
