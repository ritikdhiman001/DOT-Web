import React from "react";
import { LuClock4, LuShieldCheck, LuUsers } from "react-icons/lu";

const cardData = [
  {
    id: 1,
    icon: LuClock4,
    name: "Flexible Learning",
    description: "Study at your own pace with 24/7 access to course materials.",
  },
  {
    id: 2,
    icon: LuShieldCheck,
    name: "Instant Certificates",
    description:
      "Download your completion certificates immediately after finishing.",
  },
  {
    id: 3,
    icon: LuUsers,
    name: "Expert Instructors",
    description:
      "Learn from industry professionals with years of compliance experience.",
  },
];

const DetailPage = () => {
  return (
    <section className="w-full min-w-0 overflow-hidden bg-gray-50 dark:bg-gray-950 py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8">
      {/* Heading */}
      <div className="w-full max-w-4xl mx-auto text-center mb-10 md:mb-14">
        <span className="inline-block text-blue-600 dark:text-blue-400 font-semibold text-sm uppercase tracking-widest mb-3">
          Our Advantages
        </span>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Why Choose DOT Council?
        </h1>

        <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base md:text-lg leading-relaxed max-w-3xl mx-auto">
          We provide comprehensive, up-to-date DOT training that keeps your
          business compliant and your team confident.
        </p>
      </div>

      {/* Cards */}
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7 fade-in">
        {cardData.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={item.id}
              style={{ animationDelay: `${index * 0.2}s` }}
              className="fade-up group flex flex-col items-center text-center p-6 sm:p-8 md:p-9 bg-white dark:bg-gray-900 rounded-2xl md:rounded-3xl border border-gray-200 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
            >
              <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-900/30 mb-6 shadow-inner group-hover:scale-110 transition-transform duration-300">
                <Icon size={28} className="text-blue-600 dark:text-blue-400" />
              </div>

              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-3">
                {item.name}
              </h2>

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm sm:text-base">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DetailPage;
