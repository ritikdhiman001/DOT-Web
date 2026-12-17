import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuth } from "@/context/AdminAuthContext";

const AdminProtectedRoute = () => {
  const { admin, adminAuthorized, adminLoading } = useAdminAuth();

  const location = useLocation();
  console.log("ADMIN PROTECTED ROUTE:", {
    admin,
    adminAuthorized,
    adminLoading,
    role: admin?.role,
  });
  // Wait until Admin session restoration completes
  if (adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // Check Admin authentication and role
  if (!adminAuthorized || admin?.role !== "ADMIN") {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }
  console.log("ADMIN ACCESS GRANTED");

  return <Outlet />;
};

export default AdminProtectedRoute;
