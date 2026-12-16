import React from "react";
import { Link } from "react-router-dom";
import { CircleArrowRight } from "lucide-react";

const ContactTeam = () => {
  return (
    <section className="w-full bg-blue-50 dark:bg-gray-900 text-gray-900 dark:text-white text-center px-4 py-6 sm:py-8 transition-colors duration-300">
      <div className="w-full max-w-6xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2 text-blue-800 dark:text-white">
          Contact Team
        </h1>

        <h3 className="text-sm sm:text-base md:text-lg leading-relaxed max-w-3xl mx-auto text-gray-700 dark:text-gray-300">
          Join thousands of transportation professionals who trust DOT Council
          for their compliance training needs.
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mt-5 max-w-5xl mx-auto">
          <Link
            className="border border-blue-700 dark:border-blue-500 bg-blue-800 dark:bg-blue-700 text-white px-4 py-3 rounded-xl text-sm sm:text-base font-bold cursor-pointer flex justify-center gap-3 items-center hover:bg-blue-900 dark:hover:bg-blue-600 transition-colors"
            to="/register"
          >
            <span>Start Your Training Today</span>
            <CircleArrowRight className="h-5 w-5 shrink-0" />
          </Link>

          <Link
            to="/contact"
            className="border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-blue-800 dark:text-white px-4 py-3 rounded-xl text-sm sm:text-base font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer flex justify-center items-center"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ContactTeam;
