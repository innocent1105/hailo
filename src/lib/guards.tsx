import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './auth';

export function Protected({ roles }: { roles?: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-[60vh] place-items-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

export function GuestOnly() {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-[60vh] place-items-center text-muted-foreground">Loading...</div>;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'driver' ? '/driver' : '/passenger'} replace />;
  return <Outlet />;
}
