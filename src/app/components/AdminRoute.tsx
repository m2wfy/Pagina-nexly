import { Navigate } from 'react-router';
import { auth } from '../utils/auth';

interface AdminRouteProps {
  children: React.ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
  if (!auth.isAdmin()) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}
