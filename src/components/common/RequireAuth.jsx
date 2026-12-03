import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { syncSessionUserContext } from "../../api/httpClient";

const RequireAuth = () => {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    syncSessionUserContext().then(() => {
      if (cancelled) return;
      const isLoggedIn = Boolean(localStorage.getItem("selo-user-context"));
      setStatus(isLoggedIn ? "authed" : "guest");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "checking") return null;
  if (status === "guest") {
    return <Navigate to="/" state={{ openLogin: true }} replace />;
  }
  return <Outlet />;
};

export default RequireAuth;