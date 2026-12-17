import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import adminApi from "@/utils/adminAxios";

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [adminAuthorized, setAdminAuthorized] = useState(false);
  const [adminLoading, setAdminLoading] = useState(true);

  // Track whether login/logout happened during session restoration
  const authActionRef = useRef(false);

  // Restore Admin Session on Page Refresh
  const restoreAdminSession = useCallback(async () => {
    try {
      const res = await adminApi.post("/api/admin/refresh-token", {});

      // Do not overwrite a newer login/logout action
      if (authActionRef.current) return;

      setAdmin(res.data.admin || null);
      setAdminAuthorized(true);
    } catch (error) {
      if (authActionRef.current) return;

      setAdmin(null);
      setAdminAuthorized(false);

      console.error(
        "Admin Session Restore Error:",
        error.response?.data || error.message,
      );
    } finally {
      if (!authActionRef.current) {
        setAdminLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    restoreAdminSession();
  }, [restoreAdminSession]);

  // Admin Login
  const loginAdmin = (adminData) => {
    authActionRef.current = true;

    setAdmin(adminData);
    setAdminAuthorized(true);
    setAdminLoading(false);
  };

  // Admin Logout
  const logoutAdmin = async () => {
    authActionRef.current = true;

    try {
      await adminApi.post("/api/admin/logout", {});
    } catch (error) {
      console.error(
        "Admin Logout Error:",
        error.response?.data || error.message,
      );
    } finally {
      setAdmin(null);
      setAdminAuthorized(false);
      setAdminLoading(false);
    }
  };

  // Handle Expired Admin Session
  useEffect(() => {
    const handleAdminSessionExpired = () => {
      authActionRef.current = true;

      setAdmin(null);
      setAdminAuthorized(false);
      setAdminLoading(false);
    };

    window.addEventListener("admin:session-expired", handleAdminSessionExpired);

    return () => {
      window.removeEventListener(
        "admin:session-expired",
        handleAdminSessionExpired,
      );
    };
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        adminAuthorized,
        adminLoading,
        loginAdmin,
        logoutAdmin,
        restoreAdminSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }

  return context;
};
