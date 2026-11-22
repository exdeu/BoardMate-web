import { Navigate, Outlet } from "react-router";
import { getStoredUser } from "../lib/api";

/** Keeps admin accounts inside the admin console; everyone else uses the normal app. */
export default function MemberRoute() {
  const user = getStoredUser();
  if (user?.role?.toLowerCase() === "admin") {
    return <Navigate to="/admin" replace />;
  }
  return <Outlet />;
}
