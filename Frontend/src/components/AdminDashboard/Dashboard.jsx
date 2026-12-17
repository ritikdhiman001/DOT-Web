import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Users, BookOpen, FileText, CreditCard, RotateCw } from "lucide-react";

import adminApi from "@/utils/adminAxios";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const STATS = [
  { key: "totalUsers", label: "Users", path: "/admin/users", icon: Users },
  {
    key: "totalCourses",
    label: "Courses",
    path: "/admin/courses",
    icon: BookOpen,
  },
  { key: "totalBlogs", label: "Blogs", path: "/admin/blogs", icon: FileText },
];

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const day = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const RecentList = ({ title, path, rows, loading }) => (
  <Card className="gap-0 border-gray-200 bg-white py-0 shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2 dark:border-gray-800">
      <h2 className="text-sm font-semibold">{title}</h2>
      <Link
        to={path}
        className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
      >
        View all
      </Link>
    </div>
    {loading ? (
      <Skeleton className="m-3 h-28" />
    ) : !rows?.length ? (
      <p className="p-3 text-sm text-gray-500">
        {rows ? "Nothing here yet." : "Not available."}
      </p>
    ) : (
      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex items-center justify-between gap-3 px-3 py-2"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">
                {row.name}
              </span>
              <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                {row.detail}
              </span>
            </span>
            <span className="shrink-0 text-right text-sm tabular-nums">
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    )}
  </Card>
);

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500";

const surface =
  "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await adminApi.get("/api/admin/dashboard-stats");
      const data = res.data?.data;
      if (!data) throw new Error("Stats missing from response");
      setStats(data);
    } catch (err) {
      console.error(
        "Dashboard stats error:",
        err.response?.data || err.message,
      );
      if ([401, 403].includes(err.response?.status)) {
        navigate("/admin/login", { replace: true });
        return;
      }
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const tiles = [
    ...STATS.map((t) => ({
      ...t,
      value: stats?.[t.key]?.toLocaleString("en-IN"),
    })),
    {
      key: "revenue",
      label: "Revenue",
      path: "/admin/payments",
      icon: CreditCard,
      value:
        stats?.totalRevenue != null ? money(stats.totalRevenue) : undefined,
    },
  ];
  tiles[0].note =
    stats?.newUsers != null ? `${stats.newUsers} new in last 30 days` : null;

  const users = stats?.recentUsers?.map((u) => ({
    id: u._id,
    name: u.name,
    detail: u.email,
    value: day(u.createdAt),
  }));

  const payments = stats?.recentPayments?.map((p) => ({
    id: p._id,
    name: p.user?.name ?? "Deleted user",
    detail: `${p.course?.title ?? "Deleted course"} · ${day(p.createdAt)}`,
    value: money(p.amount),
  }));

  return (
    <div className="w-full min-w-0 space-y-3">
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-red-300 p-3 text-sm text-red-700 dark:border-red-900 dark:text-red-300"
        >
          <span>Couldn’t load the dashboard.</span>
          <Button size="sm" variant="outline" onClick={fetchStats}>
            <RotateCw size={14} /> Try again
          </Button>
        </div>
      )}

      <section
        aria-label="Platform totals"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {tiles.map(({ key, label, path, icon: Icon, value, note }) => (
          <Link
            key={key}
            to={path}
            className={`min-w-0 rounded-lg border p-3 shadow-sm hover:border-blue-400 ${surface} ${focusRing}`}
          >
            <span className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <Icon size={15} /> {label}
            </span>
            {loading ? (
              <Skeleton className="mt-1 h-8 w-20" />
            ) : (
              <span className="mt-1 block truncate text-2xl font-semibold tabular-nums">
                {value ?? "—"}
              </span>
            )}
            {note && (
              <span className="block text-xs text-gray-500">{note}</span>
            )}
          </Link>
        ))}
      </section>

      <section className="grid gap-3 xl:grid-cols-2">
        <RecentList
          title="Recent payments"
          path="/admin/payments"
          rows={payments}
          loading={loading}
        />
        <RecentList
          title="New users"
          path="/admin/users"
          rows={users}
          loading={loading}
        />
      </section>
    </div>
  );
};

export default Dashboard;
