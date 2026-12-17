import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Check, Search } from "lucide-react";

const AnimatedSelect = ({
  value,
  onChange,
  options = [],
  placeholder = "Select option",
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (open) {
      searchRef.current?.focus();
    } else {
      setSearch("");
    }
  }, [open]);

  const selectedOption = options.find((option) => option.value === value);

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div ref={dropdownRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`w-full flex items-center justify-between border rounded-lg px-3 py-2 bg-white dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-200 transition-all duration-300 outline-none ${
          open
            ? "border-blue-500 ring-2 ring-blue-100 dark:ring-blue-900/50"
            : "border-gray-300 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500"
        }`}
      >
        <span>{selectedOption?.label || placeholder}</span>

        <ChevronDown
          size={16}
          className={`text-gray-500 dark:text-gray-400 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`absolute top-full left-0 w-full mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-[200] overflow-hidden origin-top transition-all duration-200 ease-out ${
          open
            ? "opacity-100 translate-y-0 scale-y-100 visible"
            : "opacity-0 -translate-y-2 scale-y-95 invisible pointer-events-none"
        }`}
      >
        <div className="p-2 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 px-2.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800">
            <Search size={14} className="text-gray-400 shrink-0" />

            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search options..."
              className="w-full py-2 text-xs bg-transparent outline-none text-gray-700 dark:text-gray-200 placeholder:text-gray-400"
            />
          </div>
        </div>

        <div className="py-1 max-h-48 overflow-y-auto">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <button
                type="button"
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  setSearch("");
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs transition-colors duration-200 ${
                  value === option.value
                    ? "bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold"
                    : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                {option.label}

                {value === option.value && (
                  <Check
                    size={14}
                    className="text-blue-600 dark:text-blue-400"
                  />
                )}
              </button>
            ))
          ) : (
            <p className="px-3 py-3 text-center text-xs text-gray-500 dark:text-gray-400">
              No options found
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnimatedSelect;
