import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SplashScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home", { replace: true });
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center
             bg-gradient-to-br from-indigo-700 via-blue-700 to-cyan-600"
    >
      <div
        className="flex flex-col items-center text-center px-6
               animate-fadeIn"
      >
        {/* Logo Container */}
        <div
          className="mb-6 p-6 rounded-3xl
             bg-white/10 backdrop-blur-lg
             shadow-2xl
             animate-slideUpSoft
             [animation-delay:0.15s]"
        >
          <img
            src="/image_logo_dark_theme.png"
            alt="App Logo"
            className="w-56 sm:w-64 object-contain"
          />
        </div>

        {/* App Name */}
        <h1 className="text-white text-2xl font-semibold tracking-wide">
          Roster App
        </h1>

        {/* Divider */}
        <div className="w-10 h-[2px] bg-white/40 rounded-full my-3" />

        {/* Tagline */}
        <p className="text-white/75 text-sm leading-relaxed max-w-xs">
          Smart scheduling. Simple management.
        </p>

        {/* Loader */}
        <div className="flex gap-2 mt-6">
          <span className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></span>
          <span className="w-2.5 h-2.5 bg-white/70 rounded-full animate-pulse delay-150"></span>
          <span className="w-2.5 h-2.5 bg-white/40 rounded-full animate-pulse delay-300"></span>
        </div>
      </div>
      {/* Bottom Footer */}
      <div className="absolute bottom-6 w-full flex justify-center">
        <p className="text-white/60 text-xs tracking-wide animate-fadeUp">
          © 2019 Ops Management System • All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
