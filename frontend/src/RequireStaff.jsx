import { Navigate } from "react-router-dom";
import { isLoggedIn, getRole } from "./auth";

export default function RequireStaff({ children, role }) {
  if (!isLoggedIn()) {
    return <Navigate to="/staff/login" replace />;
  }
  if (role && getRole() !== role) {
    return <Navigate to="/kitchen" replace />;
  }
  return children;
}