
import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ allowedRoles }) {
    const token = localStorage.getItem('token');

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem('user'));
    } catch (error) {
        user = null;
    }

    // Check login
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // Check user role
    if (!allowedRoles.includes(user.role)) {
        if (user.role === 'admin') {
            return <Navigate to="/admin-dashboard" replace />;
        }

        if (user.role === 'worker') {
            return <Navigate to="/worker-dashboard" replace />;
        }

        if (user.role === 'customer') {
            return <Navigate to="/customer-dashboard" replace />;
        }

        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
