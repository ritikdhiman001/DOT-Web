import { useCart } from "@/context/CartContext";
import { useState } from "react";
import { IoCart, IoMenu, IoClose } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { IoPersonCircle } from "react-icons/io5";
import ThemeToggle from "@/utils/ThemeToggle";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { cart } = useCart();
  const { isAuthorization, logout, user } = useAuth();
  const navigate = useNavigate();

  const cartCount = cart.length;

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate("/login");
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white dark:bg-gray-900 rounded-b-3xl shadow-sm">
      <div className="flex justify-between items-center px-4 md:px-10 h-18 md:h-25">
        <Link to="/" className="shrink-0">
          <img
            src="https://res.cloudinary.com/dpqggtyjw/image/upload/v1769667839/logo_rrppc3.webp"
            alt="logo"
            className="w-18 md:w-32 cursor-pointer"
          />
        </Link>

        <div className="hidden md:flex gap-10 border border-gray-200 dark:border-gray-700 px-6 py-3 rounded-full font-medium">
          <Link
            to="/"
            className="text-gray-800 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-400 transition-colors"
          >
            Home
          </Link>

          <Link
            to="/courses"
            className="text-gray-800 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-400 transition-colors"
          >
            Courses
          </Link>

          <Link
            to="/insights"
            className="text-gray-800 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-400 transition-colors"
          >
            Insight
          </Link>

          <Link
            to="/contact"
            className="text-gray-800 dark:text-gray-200 hover:text-blue-900 dark:hover:text-blue-400 transition-colors"
          >
            Contact
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />

          <Link to="/cart" className="relative p-2">
            <IoCart className="text-2xl cursor-pointer text-blue-900 dark:text-blue-300" />

            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-600 text-white text-[10px] font-bold rounded-full px-2 py-1">
                {cartCount}
              </span>
            )}
          </Link>

          {isAuthorization ? (
            <div className="relative group py-2">
              <IoPersonCircle className="text-3xl text-blue-900 dark:text-blue-300 cursor-pointer" />

              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-xl border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 ease-in-out shadow-lg z-50">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                  <p className="text-sm font-semibold truncate">
                    {user?.firstName || "Welcome"}
                    {user?.lastName ? ` ${user.lastName}` : ""}
                  </p>

                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1">
                    {user?.email || ""}
                  </p>
                </div>

                <div className="flex flex-col p-2">
                  <Link
                    to="/dashboard"
                    className="block w-full px-4 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    Dashboard
                  </Link>

                  <Link
                    to="/profile"
                    className="block w-full px-4 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    My Profile
                  </Link>

                  <Link
                    to="/purchasescourse"
                    className="block w-full px-4 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    My Course
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm rounded-lg hover:bg-red-600 hover:text-white transition cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="bg-blue-900 dark:bg-blue-700 hover:bg-blue-950 dark:hover:bg-blue-600 text-white px-5 py-2 rounded-full transition-colors"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="bg-blue-900 dark:bg-blue-700 hover:bg-blue-950 dark:hover:bg-blue-600 text-white px-5 py-2 rounded-full transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <div className="md:hidden flex items-center gap-4">
          <ThemeToggle />

          <Link to="/cart" className="relative p-2">
            <IoCart className="text-2xl cursor-pointer text-blue-900 dark:text-blue-300" />

            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-600 text-white text-[10px] font-bold rounded-full px-2 py-1">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            className="text-3xl text-blue-900 dark:text-blue-300 outline-none"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <IoClose /> : <IoMenu />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 px-6 pb-8 pt-2 rounded-b-3xl shadow-xl flex flex-col gap-1 w-full left-0 animate-in fade-in slide-in-from-top-2 duration-300">
          <Link
            to="/"
            className="border-b border-gray-100 dark:border-gray-700 py-3 text-gray-700 dark:text-gray-200 font-medium"
            onClick={() => setIsOpen(false)}
          >
            Home
          </Link>

          <Link
            to="/courses"
            className="border-b border-gray-100 dark:border-gray-700 py-3 text-gray-700 dark:text-gray-200 font-medium"
            onClick={() => setIsOpen(false)}
          >
            Courses
          </Link>

          <Link
            to="/insights"
            className="border-b border-gray-100 dark:border-gray-700 py-3 text-gray-700 dark:text-gray-200 font-medium"
            onClick={() => setIsOpen(false)}
          >
            Insight
          </Link>

          <Link
            to="/contact"
            className="border-b border-gray-100 dark:border-gray-700 py-3 text-gray-700 dark:text-gray-200 font-medium"
            onClick={() => setIsOpen(false)}
          >
            Contact
          </Link>

          <div className="grid grid-cols-2 gap-3 pt-6">
            {isAuthorization ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="bg-blue-100 dark:bg-blue-900/40 text-blue-900 dark:text-blue-300 px-4 py-3 rounded-2xl font-bold text-center"
                >
                  Dashboard
                </Link>

                <Link
                  to="/profile"
                  onClick={() => setIsOpen(false)}
                  className="bg-blue-100 dark:bg-blue-900/40 text-blue-900 dark:text-blue-300 px-4 py-3 rounded-2xl font-bold text-center"
                >
                  My Profile
                </Link>

                <Link
                  to="/purchasescourse"
                  onClick={() => setIsOpen(false)}
                  className="col-span-2 bg-blue-100 dark:bg-blue-900/40 text-blue-900 dark:text-blue-300 px-4 py-3 rounded-2xl font-bold text-center"
                >
                  My Course
                </Link>

                <button
                  onClick={handleLogout}
                  className="col-span-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-4 py-3 rounded-2xl font-bold"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="bg-blue-900 dark:bg-blue-700 text-white px-4 py-3 rounded-2xl text-center"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="bg-blue-900 dark:bg-blue-700 text-white px-4 py-3 rounded-2xl text-center"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
