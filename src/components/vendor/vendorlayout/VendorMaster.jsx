import React, { useState, useEffect } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { baseUrl, vendor_profile } from "../../endpoints";
import VendorSidebar from "./VendorSidebar";
import VendorHeader from "./VendorHeader";
import VendorRewardNotifier from "./VendorRewardNotifier";

export default function VendorMaster() {
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = sessionStorage.getItem("token");
  const isLogin = sessionStorage.getItem("isLogin") === "true";
  const userType = sessionStorage.getItem("userType");
  const isVendorAuthorized = Boolean(token && isLogin && String(userType) === "3");

  const fetchProfile = async () => {
    if (!isVendorAuthorized) {
      return;
    }

    try {
      const res = await axios.post(
        baseUrl + vendor_profile,
        {},
        { headers: { Authorization: token } }
      );
      if (res.data.success) {
        setVendor(res.data.data);
      } else {
        toast.error(res.data.message || "Failed to load vendor profile.");
        if (res.data.status === 403 || res.data.status === 401) {
          navigate("/error404", { replace: true });
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Vendor authorization failed.");
      navigate("/error404", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isVendorAuthorized) {
      fetchProfile();
    }
  }, [isVendorAuthorized]);

  if (!isVendorAuthorized) {
    return <Navigate to="/error404" replace />;
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary" style={{ width: "3rem", height: "3rem" }} role="status"></div>
          <p className="mt-3 text-muted fw-semibold">Loading Vendor Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex min-vh-100 bg-light">
      <VendorRewardNotifier />
      <VendorSidebar vendor={vendor} />
      <div className="flex-grow-1 d-flex flex-column" style={{ minWidth: 0 }}>
        <VendorHeader vendor={vendor} />
        <main className="p-4 flex-grow-1 overflow-auto">
          <Outlet context={{ vendor, reloadVendor: fetchProfile }} />
        </main>
      </div>
    </div>
  );
}
