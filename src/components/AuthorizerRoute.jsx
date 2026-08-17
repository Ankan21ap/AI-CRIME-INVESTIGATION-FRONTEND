import ProtectedRoute from "./ProtectedRoute";

/**
 * AuthorizerRoute — restricts access to authorizer role only.
 * Any logged-in user without the "authorizer" role is redirected to /dashboard.
 */
export default function AuthorizerRoute() {
  return <ProtectedRoute allowedRoles={["authorizer"]} />;
}
