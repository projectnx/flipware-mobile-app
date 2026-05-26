import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { BASE_URL } from "../services/api";

interface LogoProps {
  className?: string;
  showText?: boolean;
  variant?: "light" | "dark" | "custom";
}

const Logo: React.FC<LogoProps> = ({
  className = "w-48 h-14",
  showText = true,
  variant,
}) => {
  const { theme } = useTheme();
  const { user, isLoading } = useAuth();

  /* -------------------------------------------
   *  Prevent render while auth is loading
   * ------------------------------------------- */
  if (isLoading) {
    return (
      <div className="flex items-center">
        <div
          className={`${className} bg-gray-200 animate-pulse rounded`}
        />
      </div>
    );
  }

  /* -------------------------------------------
   *  Auto detect logo variant from theme
   * ------------------------------------------- */
  const logoVariant: "light" | "dark" | "custom" =
    variant ?? (theme === "dark" ? "light" : "dark");

  /* -------------------------------------------
   *  Select logo based on variant
   * ------------------------------------------- */
  const logoSrc =
    logoVariant === "light"
      ? user?.displayDarkLogoUrl
      : logoVariant === "dark"
      ? user?.displayLogoUrl
      : user?.displayCustomLogoUrl;

  /* -------------------------------------------
   *  Final image source (with fallback)
   * ------------------------------------------- */
  const fallbackLogoSrc = logoVariant === "light" ? "/logo_dark.png" : "/logo.png";
  const finalLogoSrc = logoSrc ? `${BASE_URL}/${logoSrc}` : fallbackLogoSrc;

  return (
    <div className="flex items-center">
      <img
        key={logoVariant} // 🔥 FORCE remount on theme change
        src={finalLogoSrc}
        alt="Ops Management System Logo"
        className={className}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src =
            fallbackLogoSrc;
        }}
      />
    </div>
  );
};

export default Logo;
