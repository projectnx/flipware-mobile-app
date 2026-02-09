import React from "react";
import logo2 from "../../public/logo2.png";
import logo_dark from "../../public/logo_dark.png";
import logo from "../../public/logo.png";

import { useTheme } from "../contexts/ThemeContext";


const PrivateFooter = () => {
  const { theme } = useTheme();

// Auto-detect variant based on theme if not specified
const logoVariant = theme === "dark" ? "light" : "dark";
const logoSrc = logoVariant === "light" ? logo_dark : logo; // dark mode logo (white version)
  return (
    <footer className="bg-white dark:bg-gray-900 custom:bg-custom-surface border-t border-gray-200 dark:border-gray-800 custom:border-custom-border">
  <div className="max-w-7xl mx-auto px-4 py-4">
    <div className="flex flex-col md:flex-row items-center justify-between gap-6">

      {/* Left: Product Logo */}
      <div className="flex items-center justify-center md:justify-start">
        <img
          src={logoSrc}
          alt="Ops Management System Logo"
          className="h-14 w-auto object-contain"
        />
      </div>

      {/* Center: Powered By */}
      <div className="flex flex-col items-center">
        <span className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Powered by
        </span>
        <div className="flex items-center gap-2 mt-1">
          <img
            src={logo2}
            alt="Augsta Logo"
            className="h-6 w-auto object-contain"
          />
          <span className="text-sm font-semibold text-gray-800 dark:text-white custom:text-custom-heading">
            Augsta Infosystems
          </span>
        </div>
      </div>

      {/* Right: Copyright */}
      <div className="text-xs text-gray-500 dark:text-gray-400 text-center md:text-right">
        © 2019 Ops Management System  
        <br className="md:hidden" />
        <span className="hidden md:inline"> • </span>
        All rights reserved.
      </div>

    </div>
  </div>
</footer>

  );
};

export default PrivateFooter;
