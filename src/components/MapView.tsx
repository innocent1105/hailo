import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useState } from 'react';
import type { Stop } from '@/lib/api';

// Fix default marker icons for Vite
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const pickupIcon = new L.DivIcon({ className:'', html:`<div style="background:#1a8a82;width:18px;height:18px;border-radius:999px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.35)"></div>`, iconSize:[18,18], iconAnchor:[9,9] });
const dropIcon = new L.DivIcon({ className:'', html:`<div style="background:#f0a33b;width:18px;height:18px;border-radius:999px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.35)"></div>`, iconSize:[18,18], iconAnchor:[9,9] });

function Fit({ points }: { points: [number,number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 14);
    else if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [30,30] });
  }, [points.map(p=>p.join(',')).join('|')]);
  return null;
}

// Keep Leaflet in sync when its container changes size (modals, fullscreen, rotation).
function Resizer() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    const t = window.setTimeout(() => map.invalidateSize(), 120);
    return () => { ro.disconnect(); window.clearTimeout(t); };
  }, [map]);
  return null;
}

export type RouteInfo = { distanceKm: number; durationMin: number; geometry: [number,number][] };

export default function MapView({
  stops = [],
  pickup,
  dropoff,
  onRoute,
  height = 380,
  heightClass,
  className = '',
  showOtherStops = true,
}: {
  stops?: Stop[];
  pickup?: Stop | null;
  dropoff?: Stop | null;
  onRoute?: (info: RouteInfo | null) => void;
  height?: number | string;
  heightClass?: string;
  className?: string;
  showOtherStops?: boolean;
}) {
  const [route, setRoute] = useState<[number,number][]>([]);
  const center: [number,number] = [-15.4167, 28.2833]; // Lusaka

  useEffect(() => {
    let cancelled = false;
    async function calc() {
      if (!pickup?.lat || !pickup?.lng || !dropoff?.lat || !dropoff?.lng) {
        setRoute([]); onRoute?.(null); return;
      }
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${pickup.lng},${pickup.lat};${dropoff.lng},${dropoff.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();
        const r = data?.routes?.[0];
        if (!r) throw new Error('no route');
        const coords: [number,number][] = r.geometry.coordinates.map((c: number[]) => [c[1], c[0]]);
        if (cancelled) return;
        setRoute(coords);
        onRoute?.({ distanceKm: r.distance / 1000, durationMin: Math.max(1, Math.round(r.duration / 60)), geometry: coords });
      } catch {
        // fallback straight line + haversine
        if (cancelled) return;
        const a = [pickup.lat, pickup.lng] as [number,number];
        const b = [dropoff.lat, dropoff.lng] as [number,number];
        const dist = haversine(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng);
        setRoute([a,b]);
        onRoute?.({ distanceKm: dist, durationMin: Math.max(1, Math.round((dist / 28) * 60)), geometry:[a,b] });
      }
    }
    calc();
    return () => { cancelled = true; };
  }, [pickup?.id, dropoff?.id]);

  const points: [number,number][] = [];
  if (pickup?.lat && pickup?.lng) points.push([pickup.lat, pickup.lng]);
  if (dropoff?.lat && dropoff?.lng) points.push([dropoff.lat, dropoff.lng]);
  if (points.length === 0 && stops.length) {
    stops.filter(s=>s.lat&&s.lng).slice(0,1).forEach(s=>points.push([s.lat as number, s.lng as number]));
  }

  return <div
    className={`overflow-hidden rounded-2xl border border-[#e6e0d3] shadow-sm ${heightClass || ''} ${className}`}
    style={heightClass ? undefined : { height }}
  >
    <MapContainer center={center} zoom={12} style={{height:'100%', width:'100%'}} scrollWheelZoom={true}>
      <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Resizer />
      {points.length > 0 && <Fit points={route.length ? route : points} />}
      {showOtherStops && stops.filter(s=>s.lat&&s.lng).map(s => {
        const isPickup = pickup?.id === s.id;
        const isDrop = dropoff?.id === s.id;
        if (!isPickup && !isDrop) return (
          <Marker key={s.id} position={[s.lat as number, s.lng as number]}>
            <Popup><strong>{s.name}</strong><br/>{s.zone}</Popup>
          </Marker>
        );
        return null;
      })}
      {pickup?.lat && pickup?.lng && <Marker position={[pickup.lat, pickup.lng]} icon={pickupIcon}><Popup>Pickup: {pickup.name}</Popup></Marker>}
      {dropoff?.lat && dropoff?.lng && <Marker position={[dropoff.lat, dropoff.lng]} icon={dropIcon}><Popup>Dropoff: {dropoff.name}</Popup></Marker>}
      {route.length > 0 && <Polyline positions={route} pathOptions={{ color:'#1a8a82', weight:5, opacity:0.85 }} />}
    </MapContainer>
  </div>;
}

function haversine(lat1:number, lon1:number, lat2:number, lon2:number) {
  const R=6371; const dLat=(lat2-lat1)*Math.PI/180; const dLon=(lon2-lon1)*Math.PI/180;
  const a=Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R*2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
