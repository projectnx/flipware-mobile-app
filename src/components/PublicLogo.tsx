import React from "react";
import { useTheme } from "../contexts/ThemeContext";

interface LogoProps {
  className?: string;
  showText?: boolean;
  variant?: "light" | "dark";
}

const Logo: React.FC<LogoProps> = ({
  className = "w-40 h-14",
  showText = true,
  variant,
}) => {
  const { theme } = useTheme();

  // Auto-detect variant based on theme if not specified
  const logoVariant = variant || (theme === "dark" ? "light" : "dark");
  const logoSrc = logoVariant === "light" ? "/logo_dark.png" : "/logo.png"; // dark mode logo (white version)
  return (
    <div className="flex items-center">
      <img
        src={logoSrc}
        alt="Ops Management System Logo"
        className={`${className} object-contain`}
      />
    </div>
  );
};

export default Logo;
