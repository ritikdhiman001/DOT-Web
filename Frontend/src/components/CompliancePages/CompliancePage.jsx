import React from "react";

const data = [
  {
    image:
      "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769686090/HomeStory1_epup4p.png",
    title: "A fantastic learning experience!",
    description:
      "This course made complex DOT regulations simple to understand. I feel much more confident in my compliance duties now.",
    name: "Michael R.",
    stars: "⭐⭐⭐⭐⭐",
  },
  {
    image:
      "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769686117/HomeStory2_pqrf39.png",
    title: "Clear, concise, and practical.",
    description:
      "I appreciated how straightforward the lessons were. Everything was explained in plain language with real-world examples.",
    name: "Jessica L.",
    stars: "⭐⭐⭐⭐⭐",
  },
  {
    image:
      "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769686158/HomeStory3_ir4thv.png",
    title: "Worth every minute!",
    description:
      "The course saved me hours of confusion. It guided me through every step of the supervisor responsibilities seamlessly.",
    name: "David P.",
    stars: "⭐⭐⭐⭐⭐",
  },
  {
    image:
      "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769686164/HomeStory4_bfqmga.png",
    title: "Easy to follow and engaging.",
    description:
      "I actually enjoyed learning about compliance, which I didn’t think was possible. Great visuals and examples throughout.",
    name: "Sophia K.",
    stars: "⭐⭐⭐⭐⭐",
  },
];

const CompliancePage = () => {
  return (
    <section className="w-full min-w-0 overflow-hidden bg-gray-50 dark:bg-gray-950 px-4 sm:px-6 py-7 md:py-9">
      {/* Heading */}
      <div className="w-full max-w-4xl mx-auto text-center mb-7">
        <span className="inline-block text-blue-600 dark:text-blue-400 font-semibold text-xs sm:text-sm uppercase tracking-wider mb-1">
          Customer Testimonials
        </span>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Compliance That Speaks for Itself
        </h1>

        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Success stories from those who’ve walked the road to certification
          with DOT Council.
        </p>
      </div>

      {/* Testimonials */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data.map((item, index) => (
          <div
            key={item.name}
            style={{ animationDelay: `${index * 0.15}s` }}
            className="fade-up group flex flex-col sm:flex-row items-center sm:items-start gap-4 p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300"
          >
            {/* Profile Image */}
            <div className="shrink-0">
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="w-20 h-20 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-blue-100 dark:border-blue-900/40 shadow-sm"
              />
            </div>

            {/* Review Content */}
            <div className="flex-1 min-w-0 text-center sm:text-left">
              <div className="text-yellow-500 text-sm tracking-widest mb-2">
                {item.stars}
              </div>

              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-2">
                {item.title}
              </h3>

              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-3">
                {item.description}
              </p>

              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="w-6 h-1 rounded-full bg-blue-600" />
                <span className="font-bold text-sm text-gray-900 dark:text-white">
                  {item.name}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CompliancePage;
