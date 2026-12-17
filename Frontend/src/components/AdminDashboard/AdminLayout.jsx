import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import ThemeToggle from "@/utils/ThemeToggle";

const PAGES = {
  "/admin/dashboard": ["Dashboard", "An overview of your platform."],
  "/admin/users": ["Users", "Manage user accounts and access."],
  "/admin/courses": ["Courses", "Create and manage your courses."],
  "/admin/blogs": ["Blogs", "Manage your articles and publications."],
  "/admin/payments": ["Payments", "Review transactions and payment records."],
};

const AdminLayout = () => {
  const { pathname } = useLocation();

  // Prefix match, so nested routes such as /admin/courses/123 keep their title
  const match = Object.keys(PAGES).find(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
  const [title, description] = PAGES[match] ?? [
    "Administration",
    "Manage your platform.",
  ];

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <Sidebar />

      <div className="min-h-screen min-w-0 pt-14 lg:ml-64 lg:pt-0">
        <main className="w-full min-w-0 p-3">
          <header className="mb-3 flex items-center justify-between gap-4 border-b border-gray-200 pb-2 dark:border-gray-800">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {description}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden text-sm text-gray-500 dark:text-gray-400 sm:block">
                {today}
              </span>
              <ThemeToggle />
            </div>
          </header>

          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
