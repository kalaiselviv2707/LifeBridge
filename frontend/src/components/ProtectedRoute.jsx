import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_DASHBOARD_MAP } from '../utils/constants';

const ProtectedRoute = ({ allowedRoles = [], children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FB]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2563EB]" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallback = ROLE_DASHBOARD_MAP[user.role] || '/';
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default ProtectedRoute;
