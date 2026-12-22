import { Navigate, Outlet } from "react-router-dom";

/**
 * Verifies that sessionStorage contains an active login session and a valid JWT
 * whose userType matches one of the allowed role codes:
 * "1" = Admin, "2" = Customer, "3" = Vendor.
 */
export function hasValidRoleSession(allowedRoles = []) {
  const token = sessionStorage.getItem("token");
  const isLogin = sessionStorage.getItem("isLogin") === "true";
  const userType = sessionStorage.getItem("userType");

  if (!isLogin || !token || typeof token !== "string") {
    return false;
  }

  const allowed = allowedRoles.map(String);
  if (!allowed.includes(String(userType))) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return false;
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    if (!allowed.includes(String(payload?.userType))) {
      return false;
    }
    if (payload?.exp && Date.now() >= payload.exp * 1000) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export default function ProtectedRoute({ allowedRoles = [] }) {
  if (!hasValidRoleSession(allowedRoles)) {
    return <Navigate to="/error404" replace />;
  }
  return <Outlet />;
}
