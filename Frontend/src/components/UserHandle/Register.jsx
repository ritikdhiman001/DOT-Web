import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IoSearch } from "react-icons/io5";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { Loader2, ArrowLeft } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { apiBaseUrl } from "@/utils/common";

const initialForm = {
  dotNumber: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  companyName: "",
  password: "",
};

const inputClass =
  "w-full px-4 py-2.5 border rounded-xl border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none";

const labelClass = "text-sm font-semibold text-gray-700 dark:text-gray-200";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleDotSearch = async () => {
    if (!formData.dotNumber.trim()) {
      toast.error("Please enter a DOT number first");
      return;
    }

    setIsSearching(true);

    try {
      const res = await axios.get(
        `${apiBaseUrl}/api/dot/search/${encodeURIComponent(formData.dotNumber.trim())}`,
      );

      if (!res.data.data?.length) {
        toast.error("No record found for this DOT number");
        return;
      }

      const dotData = res.data.data[0];
      const [first, ...rest] = (dotData.legal_name || "").split(" ");

      setFormData((prev) => ({
        ...prev,
        firstName: first || "",
        lastName: rest.join(" ") || "",
        companyName: dotData.legal_name || "",
        phone: dotData.phone || "",
      }));

      toast.success("Company details retrieved!");
    } catch (error) {
      console.error("DOT Search Error:", error);
      toast.error(
        error.response?.data?.message ||
          "System busy. Please fill details manually.",
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await axios.post(`${apiBaseUrl}/api/register`, formData);
      toast.success(res.data.message);
      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        setErrors(data.errors);
        const firstError = Object.values(data.errors)[0];
        if (firstError) toast.error(firstError);
      } else {
        toast.error(data?.message || data?.error || "Registration failed");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderInput = (name, label, type = "text", required = false) => (
    <div className="space-y-1">
      <label className={labelClass}>
        {label} {required && "*"}
      </label>
      <input
        type={type}
        name={name}
        className={inputClass}
        value={formData[name]}
        onChange={handleChange}
        required={required}
      />
      {errors[name] && (
        <span className="text-red-500 text-[10px] font-bold uppercase">
          {errors[name]}
        </span>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-6xl mb-4">
        <Link
          to="/"
          className="group flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 transition-colors w-fit font-medium"
        >
          <ArrowLeft
            size={18}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Back to site
        </Link>
      </div>

      <div className="w-full max-w-6xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gray-200 dark:border-gray-700">
        <div className="w-full md:w-1/2 p-8 lg:p-12 overflow-y-auto max-h-[90vh]">
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Create Account
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Get started with your compliance dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className={labelClass}>Enter DOT Number *</label>
              <div className="flex gap-2 mt-1">
                <input
                  type="text"
                  name="dotNumber"
                  className={inputClass}
                  onChange={handleChange}
                  value={formData.dotNumber}
                />
                <button
                  type="button"
                  onClick={handleDotSearch}
                  disabled={isSearching}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-xl transition-all flex items-center justify-center disabled:opacity-50"
                >
                  {isSearching ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <IoSearch size={20} />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderInput("firstName", "First Name", "text", true)}
              {renderInput("lastName", "Last Name")}
            </div>

            {renderInput("email", "Email Address", "email", true)}
            {renderInput("phone", "Phone Number", "tel", true)}
            {renderInput("companyName", "Company Name")}

            <div className="space-y-1">
              <label className={labelClass}>Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className={`${inputClass} pr-12`}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600"
                >
                  {showPassword ? (
                    <AiOutlineEyeInvisible size={20} />
                  ) : (
                    <AiOutlineEye size={20} />
                  )}
                </button>
              </div>
              {errors.password && (
                <span className="text-red-500 text-[10px] font-bold uppercase">
                  {errors.password}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-100 dark:shadow-none transition-all active:scale-[0.98] disabled:bg-blue-400 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                "Create Account"
              )}
            </button>

            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-blue-600 dark:text-blue-400 font-bold hover:underline"
              >
                Sign in
              </Link>
            </p>
          </form>
        </div>

        <div className="hidden md:flex md:w-1/2 relative overflow-hidden flex-col justify-end p-12 text-white">
          <div className="absolute top-0 left-0 w-full h-full">
            <img
              src="https://res.cloudinary.com/dpqggtyjw/image/upload/v1769593875/Login1_ave8la.png"
              className="w-full h-full object-cover"
              alt="Background"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
