import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Store, User } from "lucide-react";

const JoinUsButton = () => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Main Button */}
      <button
        onClick={() => setOpen(!open)}
        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300"
      >
        Join Us
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-300 ${open ? "rotate-180" : ""
            }`}
        />
      </button>

      {/* Dropdown Menu */}
      <div
        className={`absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden transform transition-all duration-300 origin-top-right ${open
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
          }`}
      >
        <Link
          to="/vendor-application"
          className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-blue-700 transition-colors"
          onClick={() => setOpen(false)}
        >
          <Store className="w-4 h-4 text-blue-600" />
          <span>Become a Vendor</span>
        </Link>
        <div className="border-t border-gray-100" />
        <Link
          to="/customer-application"
          className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-blue-700 transition-colors"
          onClick={() => setOpen(false)}
        >
          <User className="w-4 h-4 text-blue-600" />
          <span>Become a Customer</span>
        </Link>
      </div>
    </div>
  );
};

export default JoinUsButton;
