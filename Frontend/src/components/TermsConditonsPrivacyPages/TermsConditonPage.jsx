import React, { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { Button } from "../ui/button";

const termsData = [
  {
    title: "License of Use",
    content:
      "Upon successful registration or payment, DOT Council grants you a limited, non-exclusive, non-transferable, and revocable right to access and use the specific Services purchased via our website. This license is solely for your personal or business compliance use. You may not share, resell, or use the Services for any commercial purpose beyond your business operations. Unauthorized use constitutes a breach of this Agreement and may result in termination of access and potential legal action.",
  },
  {
    title: "Usage Rules and Restrictions",
    content: `By using DOT Council's Services, you agree not to:
• Share login credentials with any other person or organization.
• Sell, rent, reproduce, or distribute our content or materials.
• Reverse-engineer or tamper with security or system infrastructure.
• Integrate DOT Council's materials into your own offerings, services, or courses.
• Conduct system scans or penetration testing without written authorization.
• Remove or modify any copyright, ownership, or trademark notices.

Violations may lead to immediate suspension or termination of your access.`,
  },
];

const TermsCondtionPage = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleAccordion = (index) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="bg-[#F9FAFB] dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-10 mt-28 md:mt-20">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md p-8 text-center">
          <FileText className="mx-auto text-blue-600" size={40} />

          <h1 className="text-3xl font-bold mt-4 text-gray-900 dark:text-white">
            Terms & Conditions
          </h1>

          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Last Updated: October 25, 2025
          </p>

          <hr className="my-6 border-gray-200 dark:border-gray-700" />

          <div className="text-gray-600 dark:text-gray-300 text-[15px] leading-relaxed text-start">
            <p>
              This document ("Agreement") outlines the terms between you
              ("User", "You") and DOT Council LLC ("DOT Council", "We", "Our",
              "Us"). By accessing or using any of DOT Council's services,
              platforms, training programs, compliance systems, or materials
              through dotcouncil.org (collectively, the "Services"), you agree
              to the following terms and conditions. If you do not agree, please
              discontinue use immediately. This Agreement includes limitations
              of liability, dispute resolution terms, and other provisions
              affecting your legal rights.
            </p>
          </div>
        </div>

        <div className="space-y-4 mt-6">
          {termsData.map((item, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-900 rounded-lg shadow-sm overflow-hidden"
            >
              <Button
                type="button"
                variant="ghost"
                onClick={() => toggleAccordion(index)}
                className="w-full h-auto flex justify-between items-center px-6 py-4 font-semibold text-left text-[18px] text-gray-900 dark:text-white hover:bg-[#F9FAFB] dark:hover:bg-gray-800 rounded-none"
              >
                <span>
                  {index + 1}. {item.title}
                </span>

                <ChevronDown
                  className={`shrink-0 transition-transform text-blue-800 dark:text-blue-400 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </Button>

              {openIndex === index && (
                <div className="px-6 pb-4 text-gray-600 dark:text-gray-300 text-[15px] whitespace-pre-line">
                  {item.content}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TermsCondtionPage;
