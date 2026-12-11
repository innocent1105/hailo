import { useNavigate } from 'react-router-dom';
import { Map as MapIcon, Maximize2, MapPin } from 'lucide-react';
import MapView from '@/components/MapView';
import type { Ride, Stop } from '@/lib/api';

type TripLike = Pick<Ride,
  'id' | 'pickup_stop_id' | 'dropoff_stop_id' | 'pickup_name' | 'dropoff_name' |
  'pickup_lat' | 'pickup_lng' | 'dropoff_lat' | 'dropoff_lng' |
  'distance_km' | 'estimated_minutes'
>;

function toStop(id: number | undefined, name: string | undefined, lat: number | undefined, lng: number | undefined): Stop | null {
  const n = Number(lat);
  const g = Number(lng);
  if (!lat || !lng || Number.isNaN(n) || Number.isNaN(g)) return null;
  return { id: Number(id) || 0, name: name || 'Stop', zone: '', lat: n, lng: g };
}

export function tripStops(ride: TripLike) {
  const pickup = toStop(ride.pickup_stop_id, ride.pickup_name, ride.pickup_lat, ride.pickup_lng);
  const dropoff = toStop(ride.dropoff_stop_id, ride.dropoff_name, ride.dropoff_lat, ride.dropoff_lng);
  return { pickup, dropoff, hasCoords: !!pickup && !!dropoff };
}

export function tripGpsPath(ride: TripLike) {
  return `/trip/${ride.id}/map`;
}

/** Opens the dedicated full-screen GPS route screen for a trip. */
export function TripMapButton({ ride, label = 'Map', className = '' }: { ride: TripLike; label?: string; className?: string }) {
  const nav = useNavigate();
  const { hasCoords } = tripStops(ride);
  return (
    <button
      type="button"
      onClick={() => nav(tripGpsPath(ride))}
      title={hasCoords ? 'Open GPS route screen' : 'Map unavailable — stop coordinates missing'}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-[#ddd6c8] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1a8a82] hover:bg-[#f7f4ec] ${className}`}
    >
      <MapIcon size={14} /> {label}
    </button>
  );
}

/** Inline preview map with an expand button that opens the GPS route screen. */
export function TripMapPreview({ ride, height = 190 }: { ride: TripLike; height?: number }) {
  const nav = useNavigate();
  const { pickup, dropoff, hasCoords } = tripStops(ride);

  if (!hasCoords) {
    return <div className="grid h-24 place-items-center rounded-2xl border border-dashed border-[#ddd6c8] bg-[#faf8f3] text-xs text-[#7a868d]">Map unavailable — stop coordinates missing</div>;
  }

  return (
    <div className="relative">
      <MapView pickup={pickup} dropoff={dropoff} showOtherStops={false} height={height} />
      <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-[900] flex items-center justify-between gap-2">
        <span className="pointer-events-auto inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[10px] font-bold text-[#1a8a82] shadow-sm backdrop-blur">
          <MapPin size={11} /> GPS
        </span>
        <button
          type="button"
          onClick={() => nav(tripGpsPath(ride))}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-[11px] font-bold text-[#1a8a82] shadow-md backdrop-blur hover:bg-white"
        >
          <Maximize2 size={13} /> Expand
        </button>
      </div>
    </div>
  );
}
