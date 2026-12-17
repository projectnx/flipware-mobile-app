import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  LogIn,
  Menu,
  Moon,
  Sun,
  X,
  Wrench,
  CreditCard,
  Headphones,
  Building2,
  Briefcase,
  BookOpen,
  HelpCircle,
  Info,
} from "lucide-react";
import Logo from "./PublicLogo";
import { useTheme } from "../contexts/ThemeContext";

interface PublicMobileHeaderProps {
  title?: string;
  backTo?: string;
  showBack?: boolean;
}

const navItems = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/service-request", label: "Service Request", icon: Wrench },
  { to: "/customer-application", label: "Customer Apply", icon: Building2 },
  { to: "/vendor-application", label: "Vendor Apply", icon: Briefcase },
  { to: "/pricing", label: "Pricing", icon: CreditCard },
  { to: "/support", label: "Support", icon: Headphones },
  { to: "/corporate-faq", label: "FAQs", icon: HelpCircle },
  { to: "/user-menual", label: "User Manual", icon: BookOpen },
  { to: "/about", label: "About Flipware", icon: Info },
];

const PublicMobileHeader: React.FC<PublicMobileHeaderProps> = ({
  title,
  backTo = "/home",
  showBack = true,
}) => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [sheetOpen, setSheetOpen] = useState(false);
  const isDark = theme === "dark";

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(backTo);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:h-16">
          {/* Left: Back + Title / Logo */}
          <div className="flex min-w-0 items-center gap-2">
            {showBack && (
              <button
                type="button"
                onClick={handleBack}
                aria-label="Go back"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition active:scale-95 dark:bg-slate-900 dark:text-slate-200 lg:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}

            {title ? (
              <div className="min-w-0 lg:hidden">
                <h1 className="truncate text-base font-bold text-slate-900 dark:text-white">
                  {title}
                </h1>
              </div>
            ) : null}

            <Link
              to="/home"
              className={`${title ? "hidden lg:flex" : "flex"} min-w-0 items-center`}
            >
              <Logo className="h-10 w-32 object-contain" />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-5 lg:flex">
            <Link
              to="/home"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
            >
              Home
            </Link>
            <Link
              to="/service-request"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
            >
              Service Request
            </Link>
            <Link
              to="/pricing"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
            >
              Pricing
            </Link>
            <Link
              to="/support"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
            >
              Support
            </Link>
            <Link
              to="/about"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
            >
              About
            </Link>
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <Link
              to="/login"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 text-xs font-semibold text-white shadow-sm transition active:scale-95"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>

            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition active:scale-95 dark:bg-slate-900 dark:text-slate-200 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Native Mobile Bottom Sheet Menu */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSheetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[85dvh] overflow-y-auto rounded-t-[28px] border-t border-slate-200 bg-white px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />

            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Navigate Flipware Ops
              </span>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close menu"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSheetOpen(false)}
                    className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-xs font-semibold text-slate-700 transition active:scale-[0.98] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <Link
              to="/login"
              onClick={() => setSheetOpen(false)}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-lg"
            >
              <LogIn className="h-4 w-4" />
              Sign In to Workspace
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default PublicMobileHeader;
