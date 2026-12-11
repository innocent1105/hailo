import { Routes, Route, Navigate } from 'react-router-dom';
import { Protected, GuestOnly } from '@/lib/guards';
import { useAuth } from '@/lib/auth';

import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import PassengerBook from '@/pages/PassengerBook';
import PassengerRides from '@/pages/PassengerRides';
import PassengerProfile from '@/pages/PassengerProfile';
import DriverDashboard from '@/pages/DriverDashboard';
import DriverRides from '@/pages/DriverRides';
import DriverReport from '@/pages/DriverReport';
import DriverProfilePage from '@/pages/DriverProfile';
import AdminOverview from '@/pages/AdminOverview';
import AdminRides from '@/pages/AdminRides';
import AdminDrivers from '@/pages/AdminDrivers';
import AdminUsers from '@/pages/AdminUsers';
import AdminStops from '@/pages/AdminStops';
import AdminPrices from '@/pages/AdminPrices';
import AdminReports from '@/pages/AdminReports';
import TripGPS from '@/pages/TripGPS';

function RoleRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-[100dvh] place-items-center">Loading...</div>;
  if (!user) return <Landing />;
  return <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'driver' ? '/driver' : '/passenger'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleRedirect />} />
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<Protected roles={['passenger','admin']} />}>
        <Route path="/passenger" element={<PassengerBook />} />
        <Route path="/passenger/rides" element={<PassengerRides />} />
        <Route path="/passenger/profile" element={<PassengerProfile />} />
      </Route>

      <Route element={<Protected roles={['driver']} />}>
        <Route path="/driver" element={<DriverDashboard />} />
        <Route path="/driver/rides" element={<DriverRides />} />
        <Route path="/driver/report" element={<DriverReport />} />
        <Route path="/driver/profile" element={<DriverProfilePage />} />
      </Route>

      <Route element={<Protected roles={['admin']} />}>
        <Route path="/admin" element={<AdminOverview />} />
        <Route path="/admin/rides" element={<AdminRides />} />
        <Route path="/admin/drivers" element={<AdminDrivers />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/stops" element={<AdminStops />} />
        <Route path="/admin/prices" element={<AdminPrices />} />
        <Route path="/admin/reports" element={<AdminReports />} />
      </Route>

      <Route element={<Protected roles={['passenger','driver','admin']} />}>
        <Route path="/trip/:id/map" element={<TripGPS />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
