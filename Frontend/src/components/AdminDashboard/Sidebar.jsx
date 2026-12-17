import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  FileText,
  Menu,
  X,
  LogOut,
  CircleDollarSign,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import { useAdminAuth } from "@/context/AdminAuthContext";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navigate = useNavigate();
  const { logoutAdmin } = useAdminAuth();

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logoutAdmin();
      navigate("/admin/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const toggleSidebar = () => setIsOpen((prev) => !prev);
  const closeSidebar = () => setIsOpen(false);

  const navItems = [
    {
      to: "/admin",
      icon: LayoutDashboard,
      label: "Dashboard",
    },
    {
      to: "/admin/users",
      icon: Users,
      label: "Users",
    },
    {
      to: "/admin/courses",
      icon: BookOpen,
      label: "Courses",
    },
    {
      to: "/admin/blogs",
      icon: FileText,
      label: "Blogs",
    },
    {
      to: "/admin/payments",
      icon: CircleDollarSign,
      label: "Payments",
    },
  ];

  const renderNavigation = () => (
    <nav className="px-3 py-5">
      <p className="px-3 mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
        Main Menu
      </p>

      <div className="space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={closeSidebar}
              end={item.to === "/admin"}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-blue-600 dark:bg-blue-400" />
                  )}

                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.3 : 1.8}
                    className={
                      isActive
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-500 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200"
                    }
                  />

                  <span className="flex-1">{item.label}</span>

                  {isActive && (
                    <ChevronRight
                      size={15}
                      className="text-blue-500 dark:text-blue-400"
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 w-full h-14 px-4 flex items-center justify-between bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 z-50">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white">
            <ShieldCheck size={19} />
          </div>

          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
              DOT Council
            </p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">
              Administration
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {isOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 shrink-0
          h-screen w-64
          flex flex-col
          bg-white dark:bg-gray-950
          border-r border-gray-200 dark:border-gray-800
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/20">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-gray-900 dark:text-white">
              DOT Council
            </h2>
            <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
              Admin Console
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto">{renderNavigation()}</div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 p-3 mb-3 rounded-lg bg-gray-50 dark:bg-gray-900">
            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400">
              <ShieldCheck size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white">
                Administrator
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Control Panel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-red-100 dark:border-red-900/40 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-[13px] font-semibold hover:bg-red-600 hover:text-white dark:hover:bg-red-600 dark:hover:text-white transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoggingOut ? (
              <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
            ) : (
              <LogOut size={17} />
            )}

            {isLoggingOut ? "Signing out..." : "Sign Out"}
          </button>

          <p className="text-center text-[10px] text-gray-400 dark:text-gray-600 mt-3">
            DOT Council Admin Panel
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
