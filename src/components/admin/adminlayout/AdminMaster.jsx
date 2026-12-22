import { Navigate, Outlet } from "react-router-dom";
import AdminHeader from "./AdminHeader";
import { hasValidRoleSession } from "../../auth/ProtectedRoute";

export default function AdminMaster() {
  if (!hasValidRoleSession(["1"])) {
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