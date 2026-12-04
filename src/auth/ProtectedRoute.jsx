import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuth } from './AuthContext.jsx';
import Spinner from '../components/Spinner.jsx';

/** Renders child routes only for a logged-in admin; otherwise sends them to /login and back afterwards. */
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner label="Loading your workspace…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
