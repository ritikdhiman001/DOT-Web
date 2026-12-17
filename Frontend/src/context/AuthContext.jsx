import { apiBaseUrl } from "@/utils/common";
import api from "@/utils/axios";
import axios from "axios";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthorization, setIsAuthorization] = useState(false);
  const [purchasedCourses, setPurchasedCourses] = useState([]);
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);

  // Fetch User Profile
  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.get("/api/user/profile");
      setUser(res.data.data || null);
      setIsAuthorization(true);
    } catch (error) {
      console.error(
        "Error Fetching Profile:",
        error.response?.data || error.message,
      );
      throw error;
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // Fetch Purchased Courses
  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get("/api/order/course");
      setPurchasedCourses(res.data.data || []);
    } catch (error) {
      console.error(
        "Error Fetch Orders:",
        error.response?.data || error.message,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore Session on Page Refresh
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        await axios.post(
          `${apiBaseUrl}/api/refresh-token`,
          {},
          { withCredentials: true },
        );

        if (!isMounted) return;

        setIsAuthorization(true);

        await Promise.all([fetchProfile(), fetchOrders()]);
      } catch (error) {
        if (!isMounted) return;

        setUser(null);
        setIsAuthorization(false);
        setPurchasedCourses([]);
        setLoading(false);
        setProfileLoading(false);
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [fetchProfile, fetchOrders]);

  // Login: Backend already sets HttpOnly cookies
  const login = (userData = null) => {
    setUser(userData);
    setIsAuthorization(true);
    setProfileLoading(false);
  };

  // Logout
  const logout = async () => {
    try {
      await axios.post(
        `${apiBaseUrl}/api/logout`,
        {},
        { withCredentials: true },
      );
    } catch (error) {
      console.error("Logout Error:", error.response?.data || error.message);
    } finally {
      setUser(null);
      setIsAuthorization(false);
      setPurchasedCourses([]);
      setLoading(false);
      setProfileLoading(false);
    }
  };

  // Handle Expired Session
  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setIsAuthorization(false);
      setPurchasedCourses([]);
      setLoading(false);
      setProfileLoading(false);
    };

    window.addEventListener("auth:session-expired", handleSessionExpired);

    return () => {
      window.removeEventListener("auth:session-expired", handleSessionExpired);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthorization,
        login,
        logout,
        purchasedCourses,
        loading,
        fetchOrders,
        user,
        setUser,
        profileLoading,
        fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
