import { Trash2, Edit3, Users, Mail, Phone, Building2 } from "lucide-react";
import { useEffect, useState } from "react";

import EditUserModal from "./EditUserModal";
import adminApi from "@/utils/adminAxios";

import SearchBar from "@/components/ui/SearchBar";
import usePagination from "@/hooks/usePagination";
import TablePagination from "@/components/ui/TablePagination";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserOrders, setSelectedUserOrders] = useState([]);
  const [openOrdersModel, setOpenOrdersModel] = useState(false);

  const fetchUserWithOrders = async (id) => {
    try {
      const res = await adminApi.get(`/api/admin/specificUser/${id}`);
      setSelectedUserOrders(res.data.data.orders || []);
      setOpenOrdersModel(true);
    } catch (error) {
      console.error(
        "Failed to fetch specific user:",
        error.response?.data || error.message,
      );
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await adminApi.get("/api/admin/users");
      setUsers(res.data.data || []);
    } catch (error) {
      console.error(
        "Failed to fetch users:",
        error.response?.data || error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await adminApi.delete(`/api/admin/userDelete/${id}`);
      setUsers((prev) => prev.filter((user) => user.id !== id));
    } catch (error) {
      console.error(
        "Failed to delete user:",
        error.response?.data || error.message,
      );
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Search Filter
  const filteredUsers = users.filter((user) => {
    const searchTerm = search.toLowerCase().trim();

    return (
      user.dotNumber?.toString().toLowerCase().includes(searchTerm) ||
      user.firstName?.toLowerCase().includes(searchTerm) ||
      user.lastName?.toLowerCase().includes(searchTerm) ||
      `${user.firstName || ""} ${user.lastName || ""}`
        .toLowerCase()
        .includes(searchTerm) ||
      user.email?.toLowerCase().includes(searchTerm) ||
      user.phone?.toString().toLowerCase().includes(searchTerm) ||
      user.companyName?.toLowerCase().includes(searchTerm)
    );
  });

  // Pagination
  const {
    paginatedData: paginatedUsers,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    startItem,
    endItem,
    changePage,
    changePageSize,
  } = usePagination(filteredUsers);

  if (loading) {
    return (
      <div className="w-full min-w-0 space-y-3">
        <Skeleton className="h-7 w-28 rounded-lg" />

        <Card className="gap-0 border-gray-200 bg-white py-0 dark:border-gray-800 dark:bg-gray-900">
          <CardContent className="space-y-3 p-3">
            {[1, 2, 3, 4, 5].map((item) => (
              <Skeleton key={item} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  const paginationProps = {
    currentPage,
    totalPages,
    pageSize,
    totalItems,
    startItem,
    endItem,
    onPageChange: changePage,
    onPageSizeChange: changePageSize,
  };

  const stickyHeaderClass =
    "sticky top-0 z-20 h-9 bg-gray-50 px-3 text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:bg-gray-800 dark:text-gray-400";

  return (
    <div className="w-full min-w-0 max-w-full space-y-3">
      {/* User Count and Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search users..."
          />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 dark:border-blue-900/50 dark:bg-blue-950/30">
          <Users size={14} className="text-blue-600 dark:text-blue-400" />

          <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            {filteredUsers.length} {search ? "Matching Users" : "Users"}
          </span>
        </div>
      </div>

      {/* Desktop Table Container */}
      <Card className="hidden h-[calc(100dvh-150px)] min-h-[100px] w-full min-w-0 flex-col gap-0 overflow-hidden border-gray-200 bg-white py-0 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:flex">
        {/* Scrollable Table Data */}
        <div className="hide-scrollbar min-h-0 w-full min-w-0 flex-1 overflow-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50 dark:bg-gray-800/70 dark:hover:bg-gray-800/70">
                <TableHead className={stickyHeaderClass}>DOT ID</TableHead>

                <TableHead className={stickyHeaderClass}>
                  User Details
                </TableHead>

                <TableHead className={stickyHeaderClass}>Email</TableHead>

                <TableHead className={stickyHeaderClass}>Company</TableHead>

                <TableHead className={`${stickyHeaderClass} text-center`}>
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedUsers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-xs text-gray-500"
                  >
                    {search ? "No matching users found." : "No users found."}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedUsers.map((user) => (
                  <TableRow
                    key={user.id}
                    className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-800/50"
                  >
                    <TableCell className="px-3 py-2.5 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {user.dotNumber}
                    </TableCell>

                    <TableCell className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => fetchUserWithOrders(user.id)}
                        className="text-left"
                      >
                        <p className="text-xs font-semibold text-gray-800 hover:text-blue-600 dark:text-gray-100 dark:hover:text-blue-400">
                          {user.firstName} {user.lastName}
                        </p>

                        <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                          {user.phone}
                        </p>
                      </button>
                    </TableCell>

                    <TableCell className="break-all px-3 py-2.5 text-xs text-gray-600 dark:text-gray-300">
                      {user.email}
                    </TableCell>

                    <TableCell className="px-3 py-2.5 text-xs text-gray-600 dark:text-gray-300">
                      {user.companyName || "—"}
                    </TableCell>

                    <TableCell className="px-3 py-2.5">
                      <div className="flex justify-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedUser(user);
                            setOpenEdit(true);
                          }}
                          className="h-7 w-7 rounded-md text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                          title="Edit User"
                        >
                          <Edit3 size={14} />
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteUser(user.id)}
                          className="h-7 w-7 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                          title="Delete User"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Desktop Pagination */}
        <div className="shrink-0 border-t border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
          <TablePagination {...paginationProps} />
        </div>
      </Card>

      {/* Mobile User Cards Container */}
      <div className="flex h-[calc(100dvh-200px)] min-h-[300px] flex-col overflow-hidden md:hidden">
        {/* Scrollable Mobile Data */}
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pb-2">
          {paginatedUsers.length === 0 ? (
            <Card className="gap-0 border-gray-200 py-0 dark:border-gray-800">
              <CardContent className="p-6 text-center text-xs text-gray-500 dark:text-gray-400">
                {search ? "No matching users found." : "No users found."}
              </CardContent>
            </Card>
          ) : (
            paginatedUsers.map((user) => (
              <Card
                key={user.id}
                className="w-full min-w-0 gap-0 border-gray-200 bg-white py-0 shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <CardContent className="min-w-0 p-3">
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                        DOT ID: {user.dotNumber}
                      </span>

                      <button
                        type="button"
                        onClick={() => fetchUserWithOrders(user.id)}
                        className="mt-0.5 block max-w-full text-left text-xs font-semibold text-gray-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
                      >
                        {user.firstName} {user.lastName}
                      </button>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedUser(user);
                          setOpenEdit(true);
                        }}
                        className="h-7 w-7 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                        title="Edit User"
                      >
                        <Edit3 size={14} />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteUser(user.id)}
                        className="h-7 w-7 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                        title="Delete User"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2 border-t border-gray-100 pt-2.5 dark:border-gray-800">
                    <div className="flex min-w-0 items-start gap-2">
                      <Mail
                        size={13}
                        className="mt-0.5 shrink-0 text-gray-400"
                      />

                      <p className="min-w-0 break-all text-xs text-gray-600 dark:text-gray-300">
                        {user.email}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone size={13} className="shrink-0 text-gray-400" />

                      <p className="text-xs text-gray-600 dark:text-gray-300">
                        {user.phone}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Building2 size={13} className="shrink-0 text-gray-400" />

                      <p className="min-w-0 break-words text-xs text-gray-600 dark:text-gray-300">
                        {user.companyName || "No company"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Mobile Pagination */}
        <div className="shrink-0 border-t border-gray-200 bg-white px-2 py-2 dark:border-gray-800 dark:bg-gray-900">
          <TablePagination {...paginationProps} />
        </div>
      </div>

      {/* Purchased Courses Modal */}
      {openOrdersModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px]">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 shadow-2xl dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-3">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Purchased Courses
              </h3>

              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                Courses purchased by the selected user.
              </p>
            </div>

            {selectedUserOrders.length === 0 ? (
              <p className="py-8 text-center text-xs text-gray-500 dark:text-gray-400">
                No purchased courses found.
              </p>
            ) : (
              <div className="space-y-1">
                {selectedUserOrders.map((order, index) => (
                  <div
                    key={order.id || index}
                    className="flex min-w-0 items-center gap-2.5 border-b border-gray-100 py-2.5 last:border-0 dark:border-gray-800"
                  >
                    <img
                      src={order.course.image}
                      alt={order.course.title}
                      className="h-12 w-12 shrink-0 rounded-md object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-xs font-semibold text-gray-900 dark:text-gray-100">
                        {order.course.title}
                      </h4>

                      <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                        ${order.amount} ·{" "}
                        <span className="capitalize">{order.status}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="sticky bottom-0 mt-3 flex justify-end border-t border-gray-100 bg-white pt-3 dark:border-gray-800 dark:bg-gray-900">
              <Button
                type="button"
                size="sm"
                onClick={() => setOpenOrdersModel(false)}
                className="h-8 px-4 text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {openEdit && selectedUser && (
        <EditUserModal
          user={selectedUser}
          close={() => setOpenEdit(false)}
          refresh={fetchUsers}
        />
      )}
    </div>
  );
};

export default UserManagement;
