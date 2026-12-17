import React from "react";
import { Phone, Mail, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer>
      <div className="bg-[#050F2C] dark:bg-gray-950 text-white py-10 md:py-12 px-5 md:px-7 transition-colors duration-300">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-9 md:gap-8">
          {/* Company Info */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <img
              src="https://res.cloudinary.com/dpqggtyjw/image/upload/v1769667900/logofooter_xtk7u1.svg"
              alt="DOT Council"
              className="w-28 md:w-32 h-auto mb-4"
            />

            <p className="text-sm leading-6 max-w-sm text-gray-200 dark:text-gray-300">
              Leading provider of DOT compliance training for transportation
              companies. Ensuring safety and regulatory compliance across the
              trucking industry.
            </p>
          </div>

          {/* Quick Links */}
          <div className="text-center md:text-left">
            <h3 className="text-base md:text-lg font-semibold mb-4 mt-1 md:mt-0 text-white">
              Quick Links
            </h3>

            <ul className="space-y-2.5 text-sm list-inside md:list-disc inline-block md:block text-left text-gray-200 dark:text-gray-300">
              <li>
                <Link
                  to="/courses"
                  className="hover:text-white hover:underline transition-colors"
                >
                  Courses
                </Link>
              </li>

              <li>
                <Link
                  to="/insights"
                  className="hover:text-white hover:underline transition-colors"
                >
                  Insights
                </Link>
              </li>

              <li>
                <Link
                  to="/contact"
                  className="hover:text-white hover:underline transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="text-center md:text-left">
            <h3 className="text-base md:text-lg font-semibold mb-4 text-white">
              Contact Info
            </h3>

            <ul className="space-y-3 text-sm inline-block md:block text-left text-gray-200 dark:text-gray-300">
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 shrink-0" />
                <span>7696126769</span>
              </li>

              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 shrink-0" />
                <a
                  href="mailto:info@dotcouncil.org"
                  className="hover:text-white transition-colors"
                >
                  info@dotcouncil.org
                </a>
              </li>

              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />

                <span>
                  30 N Gould St Ste R, Sheridan,
                  <br className="hidden md:block" />
                  Wyoming, 82801
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-9 md:mt-10 pt-5 md:pt-6 text-center text-xs md:text-sm leading-6 text-gray-300">
          <p>© 2026 DOT Council. All rights reserved.</p>

          <div className="mt-2 flex items-center justify-center gap-2">
            <Link
              to="/privacy"
              className="hover:text-white hover:underline transition-colors"
            >
              Privacy Policy
            </Link>

            <span className="text-gray-500">|</span>

            <Link
              to="/terms"
              className="hover:text-white hover:underline transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
