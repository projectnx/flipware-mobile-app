import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  fullScreen?: boolean;
  label?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  className = "",
  fullScreen,
  label = "Loading workspace...",
}) => {
  const isFullScreen = fullScreen ?? size !== "sm";

  const inlineSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-7 h-7",
  };

  if (!isFullScreen) {
    return (
      <Loader2
        className={`animate-spin text-current shrink-0 ${inlineSizes[size]} ${className}`}
        aria-label="Loading"
      />
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#f4f7fc] px-6 dark:bg-[#020617] ${className}`}
    >
      {/* Ambient Radial Glows */}
      <div className="pointer-events-none absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-blue-500/15 blur-3xl dark:bg-blue-500/10" />
      <div className="pointer-events-none absolute -bottom-20 right-1/4 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-600/10" />

      {/* Center Professional Loader Card */}
      <div className="relative z-10 flex w-full max-w-[280px] flex-col items-center rounded-[28px] border border-slate-200/80 bg-white/95 px-6 py-7 text-center shadow-[0_20px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/95 dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        {/* Brand Logo */}
        {/* <div className="mb-5 flex h-10 items-center justify-center">
          <img
            src="/logo.png"
            alt="Flipware Ops"
            className="h-9 w-auto object-contain dark:hidden"
          />
          <img
            src="/logo_dark.png"
            alt="Flipware Ops"
            className="hidden h-9 w-auto object-contain dark:block"
          />
        </div> */}

        {/* Dual-Ring Precision Spinner */}
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-[3px] border-blue-100 dark:border-slate-800" />
          <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-blue-600 border-r-indigo-500 dark:border-t-blue-400 dark:border-r-indigo-400" />
          <div className="h-3.5 w-3.5 animate-pulse rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-sm shadow-blue-500/40" />
        </div>

        {/* Status Text */}
        <p className="mt-5 text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
          {label}
        </p>
        <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Please wait a moment
        </p>

        {/* Subtle Indeterminate Shimmer Bar */}
        <div className="mt-4 h-1 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full w-1/2 animate-[pulse_1.4s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 mx-auto" />
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
