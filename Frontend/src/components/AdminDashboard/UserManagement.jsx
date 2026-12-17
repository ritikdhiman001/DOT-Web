import { LoaderCircle, Trash2, Edit3 } from "lucide-react";
import { useEffect, useState } from "react";

import EditUserModal from "./EditUserModal";
import adminApi from "@/utils/adminAxios";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserOrders, setSelectedUserOrders] = useState([]);
  const [openOrdersModel, setOpenOrdersModel] = useState(false);

  // Fetch specific user with purchased courses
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

  // Fetch all users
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

  // Delete user
  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure to delete this user?")) return;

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

  if (loading) {
    return (
      <div className="flex h-64 justify-center items-center">
        <LoaderCircle size={50} className="animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-2 md:p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-gray-100">
          User Management
        </h2>

        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
          Total: {users.length}
        </span>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden bg-white dark:bg-gray-900 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 dark:bg-gray-800">
                <TableHead className="p-4 text-sm font-semibold text-gray-600 dark:text-gray-300">
                  DOT ID
                </TableHead>

                <TableHead className="p-4 text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Name
                </TableHead>

                <TableHead className="p-4 text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Email
                </TableHead>

                <TableHead className="p-4 text-sm font-semibold text-gray-600 dark:text-gray-300">
                  Company
                </TableHead>

                <TableHead className="p-4 text-sm font-semibold text-gray-600 dark:text-gray-300 text-center">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {users.map((user) => (
                <TableRow
                  key={user.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <TableCell className="p-4 text-sm font-mono font-medium text-blue-600">
                    {user.dotNumber}
                  </TableCell>

                  <TableCell
                    onClick={() => fetchUserWithOrders(user.id)}
                    className="p-4 text-sm text-gray-700 dark:text-gray-200 cursor-pointer hover:underline"
                  >
                    {user.firstName} {user.lastName}
                    <div className="text-xs text-gray-400 mt-0.5">
                      {user.phone}
                    </div>
                  </TableCell>

                  <TableCell className="p-4 text-sm text-gray-700 dark:text-gray-200">
                    {user.email}
                  </TableCell>

                  <TableCell className="p-4 text-sm text-gray-700 dark:text-gray-200">
                    {user.companyName || "—"}
                  </TableCell>

                  <TableCell className="p-4">
                    <div className="flex justify-center gap-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedUser(user);
                          setOpenEdit(true);
                        }}
                        className="text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg"
                        title="Edit User"
                      >
                        <Edit3 size={18} />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteUser(user.id)}
                        className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg"
                        title="Delete User"
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {users.map((user) => (
          <div
            key={user.id}
            className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                  DOT: {user.dotNumber}
                </span>

                <h3
                  className="font-bold text-gray-800 dark:text-gray-100 cursor-pointer"
                  onClick={() => fetchUserWithOrders(user.id)}
                >
                  {user.firstName} {user.lastName}
                </h3>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSelectedUser(user);
                    setOpenEdit(true);
                  }}
                  className="text-blue-600 bg-blue-50 dark:bg-blue-950 rounded-md"
                  title="Edit User"
                >
                  <Edit3 size={16} />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteUser(user.id)}
                  className="text-red-600 bg-red-50 dark:bg-red-950 rounded-md"
                  title="Delete User"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>

            <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
              <p>
                <span className="font-medium">Email:</span> {user.email}
              </p>

              <p>
                <span className="font-medium">Phone:</span> {user.phone}
              </p>

              <p>
                <span className="font-medium">Company:</span>{" "}
                {user.companyName || "N/A"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Purchased Courses Modal */}
      {openOrdersModel && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6 shadow-xl">
            <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-100">
              Purchased Courses
            </h3>

            {selectedUserOrders.length === 0 ? (
              <p className="text-gray-500 text-center py-10">
                No Purchased Courses Found
              </p>
            ) : (
              <div className="space-y-1">
                {selectedUserOrders.map((order, index) => (
                  <div
                    key={order.id || index}
                    className="flex items-center gap-4 border-b border-gray-200 dark:border-gray-700 last:border-0 py-4"
                  >
                    <img
                      src={order.course.image}
                      alt={order.course.title}
                      className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-lg flex-shrink-0"
                    />

                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {order.course.title}
                      </h4>

                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        ${order.amount} •{" "}
                        <span className="capitalize">{order.status}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-center sticky bottom-0 bg-white dark:bg-gray-900 pt-4">
              <Button
                type="button"
                onClick={() => setOpenOrdersModel(false)}
                className="w-full sm:w-auto px-8 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl"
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
