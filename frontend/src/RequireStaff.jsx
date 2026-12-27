import { Navigate } from "react-router-dom";
import { isLoggedIn } from "./auth";

export default function RequireStaff({ children }) {
  return isLoggedIn() ? children : <Navigate to="/staff/login" replace />;
}