import React, { useEffect, useState } from "react";
import { apiService } from "../services/api";

const CountryCodeSelect = ({
  value = "+91",
  onChange,
  className = "",
}) => {
  const [data, setData] = useState([]);

  const selectedCountry =
    data.find((c) => c.dialCode === value || c.isdCode === value) || data[0];

  const getCountryList = async () => {
    try {
      const list = await apiService.getcountries();
      setData(list || []);
    } catch (error) {
      console.error("Error fetching countries:", error);
    }
  };

  useEffect(() => {
    getCountryList();
  }, []);

  return (
    <div
      className={`
        flex items-center
        h-10 sm:h-11
        px-2 sm:px-3
        bg-gray-50 dark:bg-gray-900
        border-r border-gray-300 dark:border-gray-600
        rounded-l-md
        ${className}
      `}
    >
      {/* Flag */}
      <img
        src={`https://flagsapi.com/${
          selectedCountry?.countryCode || "IN"
        }/flat/24.png`}
        alt={selectedCountry?.countryCode}
        className="
          w-5 h-5 sm:w-6 sm:h-6
          rounded-sm
          object-cover
          mr-1.5 sm:mr-2
          flex-shrink-0
        "
      />

      {/* Select */}
      <div className="relative w-full">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="
            w-full
            bg-transparent dark:bg-gray-900
            text-xs sm:text-sm
            text-gray-800 dark:text-gray-100
            outline-none
            cursor-pointer
            appearance-none
            pr-6
            py-1
          "
        >
          {data.map((c) => (
            <option key={c.countryCode} value={c.dialCode}>
              {c.isdCode} ({c?.countryCode})
            </option>
          ))}
        </select>

        {/* Arrow */}
        <svg
          className="
            absolute right-1 top-1/2
            -translate-y-1/2
            w-3.5 h-3.5 sm:w-4 sm:h-4
            text-gray-500 dark:text-gray-300
            pointer-events-none
          "
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </div>
  );
};

export default CountryCodeSelect;
