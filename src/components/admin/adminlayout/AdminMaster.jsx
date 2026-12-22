import { Navigate, Outlet } from "react-router-dom";
import AdminHeader from "./AdminHeader";

function hasValidAdminToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    if (String(payload?.userType) !== "1") return false;
    if (payload?.exp && Date.now() >= payload.exp * 1000) return false;
    return true;
  } catch {
    return false;
  }
}

export default function AdminMaster() {
  const token = sessionStorage.getItem("token");
  const isLogin = sessionStorage.getItem("isLogin") === "true";
  const userType = sessionStorage.getItem("userType");

  if (!isLogin || String(userType) !== "1" || !hasValidAdminToken(token)) {
    return <Navigate to="/error404" replace />;
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <AdminHeader />
      <main className="flex-grow-1 admin-page-content-offset">
        <Outlet />
      </main>
    </div>
  );
}