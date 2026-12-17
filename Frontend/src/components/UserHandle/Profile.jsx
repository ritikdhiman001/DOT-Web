import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  UserRound,
  Mail,
  Phone,
  Hash,
  ShieldCheck,
  BookOpen,
  Pencil,
  X,
  CreditCard,
  History,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import api from "@/utils/axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Profile = () => {
  const { user, setUser, isAuthorization, profileLoading } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });

  // FETCH PAYMENT HISTORY
  const fetchPaymentHistory = async () => {
    setPaymentsLoading(true);

    try {
      const res = await api.get("/api/order/course");

      if (res.data.success) {
        setPayments(res.data.data || []);
      }
    } catch (error) {
      console.error(
        "Payment History Error:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message || "Failed to fetch payment history",
      );
    } finally {
      setPaymentsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "payments" && isAuthorization) {
      fetchPaymentHistory();
    }
  }, [activeTab, isAuthorization]);

  if (profileLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthorization || !user) {
    return <Navigate to="/login" replace />;
  }

  const fullName =
    `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User";

  const initials = fullName
    .split(" ")
    .map((name) => name[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const profileDetails = [
    {
      label: "First Name",
      value: user.firstName,
      icon: UserRound,
    },
    {
      label: "Last Name",
      value: user.lastName,
      icon: UserRound,
    },
    {
      label: "Email Address",
      value: user.email,
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: user.phone,
      icon: Phone,
    },
    {
      label: "DOT Number",
      value: user.dotNumber,
      icon: Hash,
    },
    {
      label: "Account Role",
      value: user.role,
      icon: ShieldCheck,
    },
  ];

  const handleEditOpen = () => {
    setFormData({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      phone: user.phone || "",
    });

    setIsEditOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // UPDATE PROFILE
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!formData.firstName.trim()) {
      toast.error("First name is required");
      return;
    }

    setIsSaving(true);

    try {
      const res = await api.put("/api/user/profile", {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone.trim(),
      });

      if (res.data.success) {
        setUser(res.data.data);
        setIsEditOpen(false);
        toast.success(res.data.message || "Profile updated successfully");
      }
    } catch (error) {
      console.error(
        "Update Profile Error:",
        error.response?.data || error.message,
      );

      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toUpperCase()) {
      case "PAID":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";

      case "FAILED":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

      case "PENDING":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";

      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-950 py-27 px-4 sm:px-6 lg:px-10">
      <div className="w-full max-w-none mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-6">
          {/* Sidebar */}
          <Card className="h-fit border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm rounded-2xl gap-0 py-0">
            <CardContent className="p-3">
              <p className="px-3 pt-2 pb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Account Menu
              </p>

              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  activeTab === "profile"
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                <UserRound size={18} />
                My Profile
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("payments")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  activeTab === "payments"
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                <CreditCard size={18} />
                Payment History
              </button>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="min-w-0">
            {/* MY PROFILE */}
            {activeTab === "profile" && (
              <>
                <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm rounded-2xl mb-6 gap-0 py-0">
                  <CardContent className="p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                      <div className="h-20 w-20 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center text-2xl font-bold shrink-0">
                        {initials}
                      </div>

                      <div className="flex-1">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                          {fullName}
                        </h2>

                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          {user.email}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                            Active Account
                          </span>

                          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                            {user.role || "USER"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Button
                          onClick={handleEditOpen}
                          className="gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                        >
                          <Pencil size={16} />
                          Edit Profile
                        </Button>

                        <Link
                          to="/purchasescourse"
                          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-xl transition-colors"
                        >
                          <BookOpen size={17} />
                          My Courses
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Personal Information */}
                <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm rounded-2xl gap-0 py-0">
                  <CardContent className="p-6 sm:p-8">
                    <div className="mb-6">
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                        Personal Information
                      </h2>

                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Your registered account details.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {profileDetails.map((item) => {
                        const Icon = item.icon;

                        return (
                          <div
                            key={item.label}
                            className="flex items-start gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50"
                          >
                            <div className="h-10 w-10 shrink-0 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                              <Icon size={19} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                {item.label}
                              </p>

                              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 break-words">
                                {item.value || "Not provided"}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* PAYMENT HISTORY */}
            {activeTab === "payments" && (
              <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm rounded-2xl gap-0 py-0">
                <CardContent className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                        <History size={21} />
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                          Payment History
                        </h2>

                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          View all your course payment transactions.
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      onClick={fetchPaymentHistory}
                      disabled={paymentsLoading}
                      className="gap-2"
                    >
                      <RefreshCw
                        size={15}
                        className={paymentsLoading ? "animate-spin" : ""}
                      />
                      Refresh
                    </Button>
                  </div>

                  {paymentsLoading ? (
                    <div className="flex justify-center py-16">
                      <div className="h-9 w-9 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : payments.length === 0 ? (
                    <div className="min-h-[250px] flex flex-col items-center justify-center text-center border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6">
                      <div className="h-14 w-14 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                        <CreditCard size={26} />
                      </div>

                      <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                        No Payment History
                      </h3>

                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
                        You haven't made any course purchases yet.
                      </p>

                      <Link
                        to="/"
                        className="mt-5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Explore Courses
                      </Link>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
                      <table className="w-full min-w-[750px] text-left">
                        <thead className="bg-gray-50 dark:bg-gray-800/70">
                          <tr className="text-xs text-gray-500 dark:text-gray-400">
                            <th className="py-4 px-4 font-semibold">Course</th>
                            <th className="py-4 px-4 font-semibold">Amount</th>
                            <th className="py-4 px-4 font-semibold">
                              Transaction ID
                            </th>
                            <th className="py-4 px-4 font-semibold">
                              Payment Date
                            </th>
                            <th className="py-4 px-4 font-semibold">Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {payments.map((payment) => {
                            const status = payment.status?.toUpperCase();

                            return (
                              <tr
                                key={payment.id}
                                className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
                              >
                                <td className="py-4 px-4">
                                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {payment.course?.title || "Course"}
                                  </p>
                                </td>

                                <td className="py-4 px-4 text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                  ₹
                                  {Number(payment.amount || 0).toLocaleString(
                                    "en-IN",
                                  )}
                                </td>

                                <td className="py-4 px-4 text-xs text-gray-500 dark:text-gray-400 break-all max-w-[180px]">
                                  {payment.paymentId ||
                                    payment.razorpayOrderId ||
                                    "—"}
                                </td>

                                <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                  {payment.createdAt
                                    ? new Date(
                                        payment.createdAt,
                                      ).toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                      })
                                    : "—"}
                                </td>

                                <td className="py-4 px-4">
                                  <span
                                    className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                                      status,
                                    )}`}
                                  >
                                    {status || "UNKNOWN"}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {!paymentsLoading && payments.length > 0 && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
                      Total transactions: {payments.length}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6"
          onClick={() => !isSaving && setIsEditOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 shadow-xl border border-gray-200 dark:border-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Edit Profile
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Update your personal information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                disabled={isSaving}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="p-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>

                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  placeholder="Enter first name"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>

                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  placeholder="Enter last name"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>

                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-blue-600 hover:bg-blue-700 text-white min-w-28"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
