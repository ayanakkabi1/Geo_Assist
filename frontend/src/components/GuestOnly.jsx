import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function GuestOnly({ children }) {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'CLIENT' ? '/client' : '/technicien'} replace />;
  }
  return children;
}
