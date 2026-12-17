import { useState, useEffect } from "react";
import { X, Save, User } from "lucide-react";
import { toast } from "react-toastify";

import adminApi from "@/utils/adminAxios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EditUserModal = ({ user, close, refresh }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    companyName: "",
  });

  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
        companyName: user.companyName || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleUpdate = async () => {
    if (isUpdating) return;

    setIsUpdating(true);

    try {
      await adminApi.put(`/api/admin/updateUser/${user.id}`, formData);

      toast.success("User updated successfully!");
      refresh();
      close();
    } catch (error) {
      console.error(
        "Failed to update user:",
        error.response?.data || error.message,
      );

      toast.error(error.response?.data?.message || "Failed to update user");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-100"
        onClick={close}
      ></div>

      <div className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <User size={20} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                Edit Profile
              </h3>

              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                DOT ID: {user.dotNumber}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={close}
            className="h-auto w-auto p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-all"
          >
            <X size={20} />
          </Button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm font-bold text-gray-700 dark:text-gray-200 ml-1">
                First Name
              </Label>

              <Input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First Name"
                className="w-full h-auto px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white dark:bg-gray-900 outline-none transition-all text-gray-800"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-sm font-bold text-gray-700 dark:text-gray-200 ml-1">
                Last Name
              </Label>

              <Input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last Name"
                className="w-full h-auto px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white dark:bg-gray-900 outline-none transition-all text-gray-800"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label className="text-sm font-bold text-gray-700 dark:text-gray-200 ml-1">
                Phone Number
              </Label>

              <Input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 (555) 000-0000"
                className="w-full h-auto px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white dark:bg-gray-900 outline-none transition-all text-gray-800"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label className="text-sm font-bold text-gray-700 dark:text-gray-200 ml-1">
                Company Name
              </Label>

              <Input
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="Logistics Company Name"
                className="w-full h-auto px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white dark:bg-gray-900 outline-none transition-all text-gray-800"
              />
            </div>
          </div>
        </div>

        <div className="p-6 border-t bg-gray-50/50 dark:bg-gray-800 flex flex-col sm:flex-row gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={close}
            className="flex-1 order-2 sm:order-1 px-5 py-3 h-auto text-gray-600 font-bold hover:bg-gray-200 rounded-xl transition-all active:scale-95"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleUpdate}
            disabled={isUpdating}
            className="flex-1 order-1 sm:order-2 px-5 py-3 h-auto bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {isUpdating ? (
              "Updating..."
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EditUserModal;
