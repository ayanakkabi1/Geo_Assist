import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function RequireRole({ role, children }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== role) {
    return <Navigate to={user.role === 'CLIENT' ? '/client' : '/technicien'} replace />;
  }
  return children;
}
