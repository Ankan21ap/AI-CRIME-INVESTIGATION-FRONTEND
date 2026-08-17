import { Navigate, Outlet } from "react-router-dom";
import { getAuthToken, getUserRole } from "../utils/auth";

/**
 * ProtectedRoute
 * - allowedRoles: optional array of roles e.g. ["user", "authorizer"]
 *   If omitted, any authenticated user may pass.
 */
export default function ProtectedRoute({ allowedRoles }) {
  const token = getAuthToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const role = getUserRole();
    if (!allowedRoles.includes(role)) {
      // Logged in but wrong role — send to dashboard
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <Outlet />;
}

