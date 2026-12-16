import { Navigate, Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import ThemeToggle from "@/utils/ThemeToggle";

const AdminLayout = () => {
  const token = localStorage.getItem("AdminToken");

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-950 overflow-x-hidden transition-colors duration-300">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 w-full">
        <main className="flex-1 p-4 md:p-8 mt-16 lg:mt-0 lg:ml-64 transition-all duration-300 ease-in-out">
          {/* Admin Header */}
          <div className="flex justify-end mb-4">
            <ThemeToggle />
          </div>

          <div className="max-w-7xl mx-auto bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl shadow-sm p-2 md:p-0 transition-colors duration-300">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
