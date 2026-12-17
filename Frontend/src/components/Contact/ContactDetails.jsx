import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import { apiBaseUrl } from "@/utils/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ContactDetails = () => {
  const initialFormData = {
    fullName: "",
    email: "",
    company: "",
    phone: "",
    subject: "",
    message: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    try {
      setLoading(true);

      const res = await axios.post(`${apiBaseUrl}/api/contact`, formData);

      toast.success(res.data.message);
      setFormData(initialFormData);
      setErrors({});
    } catch (error) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        toast.error(error.response?.data?.message || "Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
      errors[field] ? "border-red-500" : "border-gray-200 dark:border-gray-700"
    }`;

  return (
    <section className="w-full min-w-0 overflow-hidden bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 py-7 md:py-9">
      {/* Contact Information Cards */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
        <InfoCard
          icon={<Phone size={20} />}
          title="Phone"
          main="(307) 429-4946"
          sub="Mon-Fri 8AM-6PM"
        />

        <InfoCard
          icon={<Mail size={20} />}
          title="Email"
          main="info@dotcouncil.org"
          sub="Within 24 hours"
        />

        <InfoCard
          icon={<MapPin size={20} />}
          title="Address"
          main="30 N Gould St Ste R"
          sub="Sheridan, WY"
        />

        <InfoCard
          icon={<Clock size={20} />}
          title="Hours"
          main="Mon – Fri"
          sub="8AM – 6PM EST"
        />
      </div>

      {/* Main Content */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
        {/* Contact Form */}
        <div className="min-w-0 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm p-4 sm:p-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-1">
            Send us a Message
          </h2>

          <p className="text-gray-600 dark:text-gray-400 text-sm mb-5">
            Fill out the form below and we'll get back to you shortly.
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Full Name and Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <Label className="theme-label">
                  Full Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="text"
                  name="fullName"
                  placeholder="John Doe"
                  className={inputClass("fullName")}
                  onChange={handleChange}
                  value={formData.fullName}
                />
                {errors.fullName && (
                  <p className="text-red-500 text-xs">{errors.fullName}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <Label className="theme-label">
                  Email Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="email"
                  name="email"
                  placeholder="email@example.com"
                  className={inputClass("email")}
                  onChange={handleChange}
                  value={formData.email}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs">{errors.email}</p>
                )}
              </div>
            </div>

            {/* Company and Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <Label className="theme-label">Company Name</Label>
                <Input
                  name="company"
                  placeholder="Logistics Inc."
                  className={inputClass("company")}
                  onChange={handleChange}
                  value={formData.company}
                />
              </div>

              <div className="flex flex-col gap-1">
                <Label className="theme-label">Phone Number</Label>
                <Input
                  name="phone"
                  placeholder="Phone number"
                  className={inputClass("phone")}
                  onChange={handleChange}
                  value={formData.phone}
                />
              </div>
            </div>

            {/* Subject */}
            <div className="flex flex-col gap-1">
              <Label className="theme-label">
                Subject <span className="text-red-500">*</span>
              </Label>
              <Input
                type="text"
                name="subject"
                placeholder="How can we help?"
                className={inputClass("subject")}
                onChange={handleChange}
                value={formData.subject}
              />
              {errors.subject && (
                <p className="text-red-500 text-xs">{errors.subject}</p>
              )}
            </div>

            {/* Message */}
            <div className="flex flex-col gap-1">
              <Label className="theme-label">
                Message <span className="text-red-500">*</span>
              </Label>
              <textarea
                rows="3"
                name="message"
                placeholder="Your message here..."
                className={`${inputClass("message")} resize-y`}
                onChange={handleChange}
                value={formData.message}
              />
              {errors.message && (
                <p className="text-red-500 text-xs">{errors.message}</p>
              )}
            </div>

            {/* Submit */}
            <Button
              className="w-full h-auto bg-blue-800 hover:bg-blue-900 text-white py-3 rounded-lg font-semibold text-sm flex justify-center items-center gap-2 transition-all active:scale-[0.98] shadow-sm cursor-pointer"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Message"}
              {!loading && <Send size={17} />}
            </Button>
          </form>
        </div>

        {/* Right Side */}
        <div className="flex flex-col gap-4 min-w-0">
          <div className="hidden lg:block relative h-64 xl:h-72 overflow-hidden rounded-xl group">
            <img
              src="https://res.cloudinary.com/dpqggtyjw/image/upload/v1769666999/ContactForm_xsp73d.png"
              alt="Support Team"
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
          </div>

          {/* Immediate Help */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 sm:p-6 shadow-sm">
            <h3 className="font-bold text-lg sm:text-xl text-gray-900 dark:text-white mb-2">
              Need Immediate Help?
            </h3>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
              For urgent compliance questions or technical support, reach out to
              our team directly.
            </p>

            <div className="space-y-3">
              <a
                href="tel:7696126769"
                className="flex items-center gap-3 text-base font-bold text-gray-900 dark:text-white hover:text-blue-600 transition-colors"
              >
                <span className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                  <Phone size={18} />
                </span>
                7696126769
              </a>

              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <Clock size={17} />
                Available Mon–Fri, 8AM–6PM EST
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

function InfoCard({ icon, title, main, sub }) {
  return (
    <div className="min-w-0 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3 sm:p-4 text-center hover:border-blue-500 hover:shadow-md transition-all duration-300">
      <div className="flex justify-center mb-2 text-blue-700 dark:text-blue-400">
        {icon}
      </div>

      <h3 className="font-bold text-sm text-gray-900 dark:text-white">
        {title}
      </h3>

      <p className="mt-1 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 truncate">
        {main}
      </p>

      <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1">
        {sub}
      </p>
    </div>
  );
}

export default ContactDetails;
