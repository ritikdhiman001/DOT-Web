import React from "react";

const data = [
  {
    title: "UCR Filing",
    description:
      "The Unified Carrier Registration (UCR) is an annual federal requirement for most interstate motor carriers. We'll handle the paperwork to keep you compliant and on the road.",
  },
  {
    title: "Biennial Update (MCS-150)",
    description:
      "The FMCSA requires all regulated entities to update their information every two years. Let us manage your MCS-150 form to ensure your DOT number remains active.",
  },
];

const ComplianceServices = () => {
  return (
    <section className="w-full min-w-0 overflow-hidden bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 py-7 md:py-9">
      {/* Heading */}
      <div className="w-full max-w-4xl mx-auto text-center mb-7">
        <span className="inline-block text-blue-600 dark:text-blue-400 font-semibold text-xs sm:text-sm uppercase tracking-wider mb-1">
          Our Solutions
        </span>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Compliance Services
        </h1>

        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Beyond training, we offer services to keep your operations running
          smoothly.
        </p>
      </div>

      {/* Service Cards */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data.map((item, index) => (
          <div
            key={item.title}
            style={{ animationDelay: `${index * 0.2}s` }}
            className="fade-up flex flex-col min-w-0 p-5 sm:p-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-sm transition-all duration-300"
          >
            <div className="text-center flex-1">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-2">
                {item.title}
              </h2>

              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-5">
                {item.description}
              </p>
            </div>

            <button
              type="button"
              disabled
              className="w-full bg-blue-600/10 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900 px-4 py-2.5 rounded-lg font-semibold cursor-not-allowed text-sm"
            >
              Coming Soon
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ComplianceServices;
