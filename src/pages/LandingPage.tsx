import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SplashScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home", { replace: true });
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-gradient-to-br from-[#f5f7fb] to-[#e8ecf1] px-6 pb-8 pt-[15vh] dark:from-[#0f172a] dark:to-[#020617]">
      <div
        className="flex flex-col items-center text-center animate-fadeIn space-y-6"
      >
        {/* Logo - Direct Display */}
        <div className="mb-4 animate-slideUpSoft [animation-delay:0.1s]">
          <img
            src="/logo.png"
            alt="Flipware Ops Management Logo"
            className="w-60 sm:w-64 h-auto object-contain drop-shadow-lg dark:hidden"
          />
          <img
            src="/logo_dark.png"
            alt="Flipware Ops Management Logo"
            className="w-60 sm:w-64 h-auto object-contain drop-shadow-lg hidden dark:block"
          />
        </div>

        {/* App Name with Enhanced Typography */}
        <div className="space-y-3 animate-fadeUp [animation-delay:0.2s]">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">
            Ops Management
          </h1>

          {/* Tagline */}
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            Smart Service Operations
          </p>

          <p className="mt-4 max-w-xs text-sm leading-6 text-gray-600 dark:text-gray-300">
            Ready on your mobile device
          </p>
        </div>

        <div className="mt-12 flex items-center gap-2 animate-fadeUp [animation-delay:0.4s]">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-bounce" style={{animationDelay: '0s'}}></span>
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-bounce" style={{animationDelay: '0.2s'}}></span>
          <span className="h-2.5 w-2.5 rounded-full bg-blue-400 animate-bounce" style={{animationDelay: '0.4s'}}></span>
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 animate-bounce" style={{animationDelay: '0.6s'}}></span>
        </div>
      </div>

      <div className="flex w-full justify-center">
        <p className="text-center text-xs tracking-wider text-gray-500 dark:text-gray-400 animate-fadeUp [animation-delay:0.6s] font-medium">
          © 2019 Flipware • Ops Management System
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
