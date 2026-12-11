export type Role = 'passenger' | 'driver' | 'admin';
export interface User { id:number; name:string; email:string; phone?:string; role:Role; status:string; created_at?:string; }
export interface DriverProfile {
  id:number; user_id:number; license_number:string; nrc_number:string;
  car_make:string; car_model:string; car_plate:string; car_color?:string;
  car_image_path?:string; license_image_path?:string; nrc_image_path?:string;
  approval_status:'pending'|'approved'|'rejected'; approval_note?:string;
}
export interface Stop { id:number; name:string; zone?:string; lat:number|null; lng:number|null; is_active?:number; sort_order?:number; }
export interface RoutePrice { id:number; pickup_stop_id:number; dropoff_stop_id:number; price:number|string; is_active?:number; pickup_name?:string; dropoff_name?:string; }
export interface Ride {
  id:number; passenger_user_id:number; driver_user_id?:number|null;
  pickup_stop_id:number; dropoff_stop_id:number; passenger_count:number;
  booked_for_name?:string|null; booked_for_phone?:string|null;
  status:'requested'|'assigned'|'boarding'|'in_progress'|'completed'|'cancelled'|'paid';
  fare_per_person:number|string; total_fare:number|string;
  distance_km?:number|string|null; estimated_minutes?:number|null;
  driver_earnings?:number|string|null; payment_status:'unpaid'|'paid';
  rating?:number|null; rating_comment?:string|null;
  requested_at?:string; started_at?:string; completed_at?:string; paid_at?:string;
  pickup_name?:string; dropoff_name?:string; pickup_lat?:number; pickup_lng?:number; dropoff_lat?:number; dropoff_lng?:number;
  passenger_name?:string; passenger_phone?:string; driver_name?:string;
}

async function request<T>(url: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(url, { credentials: 'include', ...opts, headers: { ...(opts.headers||{}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.error || 'Request failed');
  return data as T;
}

export const api = {
  me: () => request<{ok:true; user:User|null; driver:DriverProfile|null}>('/api/auth.php?action=me'),
  login: (email:string, password:string) => request<{ok:true; user:User}>('/api/auth.php?action=login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email,password}) }),
  signup: (payload:any) => request<{ok:true; user:User}>('/api/auth.php?action=signup', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }),
  logout: () => request<{ok:true}>('/api/auth.php?action=logout', { method:'POST' }),

  stops: () => request<{ok:true; stops:Stop[]}>('/api/stops.php?action=list'),
  allStops: () => request<{ok:true; stops:Stop[]}>('/api/stops.php?action=all'),
  saveStop: (payload:any) => request<{ok:true; id:number}>('/api/stops.php?action=save', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }),
  deleteStop: (id:number) => request<{ok:true}>('/api/stops.php?action=delete', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id}) }),

  prices: () => request<{ok:true; prices:RoutePrice[]}>('/api/prices.php?action=list'),
  allPrices: () => request<{ok:true; prices:RoutePrice[]}>('/api/prices.php?action=all'),
  savePrice: (payload:any) => request<{ok:true}>('/api/prices.php?action=save', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }),
  deletePrice: (id:number) => request<{ok:true}>('/api/prices.php?action=delete', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id}) }),

  createRide: (payload:any) => request<{ok:true; ride:Ride}>('/api/rides.php?action=create', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }),
  myRides: () => request<{ok:true; rides:Ride[]}>('/api/rides.php?action=mine'),
  getRide: (id:number) => request<{ok:true; ride:Ride}>(`/api/rides.php?action=get&id=${id}`),
  availableRides: () => request<{ok:true; rides:Ride[]}>('/api/rides.php?action=available'),
  allRides: () => request<{ok:true; rides:Ride[]}>('/api/rides.php?action=all'),
  acceptRide: (ride_id:number) => request<{ok:true; ride:Ride}>('/api/rides.php?action=accept', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ride_id}) }),
  rideStatus: (ride_id:number, status:string) => request<{ok:true; ride:Ride}>('/api/rides.php?action=status', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ride_id,status}) }),
  payRate: (payload:any) => request<{ok:true; ride:Ride}>('/api/rides.php?action=pay_rate', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }),

  registerDriver: (form:FormData) => request<{ok:true; driver:DriverProfile}>('/api/drivers.php?action=register', { method:'POST', body: form }),
  myDriver: () => request<{ok:true; driver:DriverProfile|null}>('/api/drivers.php?action=me'),
  adminDrivers: () => request<{ok:true; drivers:any[]}>('/api/drivers.php?action=list'),
  approveDriver: (payload:any) => request<{ok:true}>('/api/drivers.php?action=approve', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }),
  driverReport: (user_id?:number) => request<{ok:true; summary:any; rides:Ride[]}>(`/api/drivers.php?action=report${user_id?`&user_id=${user_id}`:''}`),

  adminStats: () => request<{ok:true; counts:any; weekly:any[]; monthly:any[]; statusBreakdown:any[]; topRoutes:any[]}>('/api/admin.php?action=stats'),
  adminUsers: () => request<{ok:true; users:any[]}>('/api/admin.php?action=users'),
  setUserStatus: (id:number, status:string) => request<{ok:true}>('/api/admin.php?action=user_status', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id,status}) }),
};

export function money(n: any) { return `K${Number(n||0).toLocaleString('en-ZM', {minimumFractionDigits:0, maximumFractionDigits:2})}`; }
export function fmtDate(s?:string|null) { if(!s) return '-'; const d=new Date(s.replace(' ','T')); return isNaN(d.getTime())?s:d.toLocaleString(); }
