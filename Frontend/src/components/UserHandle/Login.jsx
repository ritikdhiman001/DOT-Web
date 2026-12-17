import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/utils/axios";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-all";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const res = await api.post("/api/login", formData);

      // Backend sets HttpOnly cookies automatically
      // Only user details are stored in AuthContext
      login(res.data.user);

      toast.success(res.data.message || "Login Successful");

      setFormData({ email: "", password: "" });

      setTimeout(() => navigate("/"), 1000);
    } catch (error) {
      const data = error.response?.data;

      if (data?.errors) {
        setErrors(data.errors);
      } else {
        toast.error(data?.message || "Invalid credentials or server error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-12">
      <div className="max-w-5xl w-full bg-white dark:bg-gray-900 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-gray-200 dark:border-gray-700">
        <div className="hidden md:block relative">
          <img
            src="https://res.cloudinary.com/dpqggtyjw/image/upload/v1769593875/Login1_ave8la.png"
            alt="Login Illustration"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-8 md:p-16 flex flex-col justify-center">
          <Link
            to="/"
            className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-blue-600 flex items-center gap-2 mb-8 transition-colors group"
          >
            <ArrowLeft
              size={16}
              className="group-hover:-translate-x-1 transition-transform"
            />
            Back to site
          </Link>

          <h1 className="text-3xl text-gray-900 dark:text-white font-bold mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            Please enter your details to sign in.
          </p>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {[{ name: "email", label: "Email Address", type: "email" }].map(
              ({ name, label, type }) => (
                <div key={name}>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5">
                    {label}
                  </label>
                  <input
                    name={name}
                    type={type}
                    value={formData[name]}
                    onChange={handleChange}
                    required
                    className={`${inputClass} ${errors[name] ? "border-red-500" : ""}`}
                  />
                  {errors[name] && (
                    <p className="text-red-500 text-xs mt-1">{errors[name]}</p>
                  )}
                </div>
              ),
            )}

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Password
                </label>
                <Link
                  to="/forget-password"
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                  className={`${inputClass} pr-12 ${errors.password ? "border-red-500" : ""}`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  {showPassword ? (
                    <AiOutlineEyeInvisible size={22} />
                  ) : (
                    <AiOutlineEye size={22} />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-bold hover:bg-blue-700 active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-blue-200 dark:shadow-none flex justify-center items-center gap-2 disabled:opacity-60"
            >
              {loading && <Loader2 size={20} className="animate-spin" />}
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-8">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-blue-600 dark:text-blue-400 font-bold hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
