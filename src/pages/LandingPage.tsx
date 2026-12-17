import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";

const SplashScreen = () => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    const progressTimer = setTimeout(() => setProgress(100), 120);
    const navTimer = setTimeout(() => {
      navigate("/home", { replace: true });
    }, 2200);

    return () => {
      clearTimeout(progressTimer);
      clearTimeout(navTimer);
    };
  }, [navigate]);

  const handleContinue = () => {
    navigate("/home", { replace: true });
  };

  return (
    <div
      onClick={handleContinue}
      className="relative flex min-h-[100dvh] w-full cursor-pointer flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-slate-50 via-blue-50/70 to-indigo-100/80 px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))] dark:from-[#050a18] dark:via-[#0b1329] dark:to-[#0f172a]"
    >
      {/* Ambient Radial Glows */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-500/20 blur-3xl dark:bg-blue-500/15" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl dark:bg-indigo-600/15" />

      {/* Top Skip Pill */}
      <div className="relative z-10 flex w-full max-w-md items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-wide text-blue-700 shadow-sm backdrop-blur dark:border-blue-500/30 dark:bg-slate-900/70 dark:text-blue-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          OPS MOBILE
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleContinue();
          }}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600 backdrop-blur transition active:scale-95 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300"
        >
          Skip
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Center Brand Showcase */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <div className="animate-slideUpSoft mb-6 flex h-36 w-56 items-center justify-center rounded-[32px] border border-white/90 bg-white/90 p-5 shadow-[0_20px_50px_rgba(37,99,235,0.16)] backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/90 dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <img
            src="/logo.png"
            alt="Flipware Ops Management"
            className="h-full w-full object-contain dark:hidden"
          />
          <img
            src="/logo_dark.png"
            alt="Flipware Ops Management"
            className="hidden h-full w-full object-contain dark:block"
          />
        </div>

        <div className="animate-fadeUp space-y-2">
          <h1 className="bg-gradient-to-r from-slate-900 via-blue-700 to-indigo-600 bg-clip-text text-[28px] font-extrabold tracking-tight text-transparent dark:from-white dark:via-blue-300 dark:to-indigo-400">
            Flipware Ops
          </h1>
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
            Smart Field & Service Operations
          </p>
          <p className="mx-auto max-w-[260px] text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Dispatch teams, manage verified vendors & track SLAs in real time.
          </p>
        </div>

        {/* Sleek Native Progress Bar */}
        <div className="mt-8 flex w-full max-w-[220px] flex-col items-center gap-2.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 transition-all duration-[1900ms] ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
            Preparing your mobile workspace...
          </span>
        </div>
      </div>

      {/* Bottom Metadata */}
      <div className="relative z-10 flex flex-col items-center gap-1 text-center">
        <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
          v1.0.12 • Mobile App
        </span>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          © 2026 Flipware • Augsta Infosystems
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
