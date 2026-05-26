import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "./LoadingSpinner";




interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

interface Notification {
  id: number;
  message?: string;
  title?: string;
  type?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
}) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  const isSubscriptionPage = location.pathname === "/admin/subscription";


  useEffect(() => {
    const isSubscriptionPage = location.pathname.startsWith("/admin/subscription");

    if (isSubscriptionPage) {
      // ✅ Always hide on subscription page
      setShowSubscriptionModal(false);
      return;
    }

 if (
  user &&
  (user.planDaysLeft <= 0 || user.isPlanActive === false)
) {
  setShowSubscriptionModal(true);
} else {
  setShowSubscriptionModal(false);
}

  }, [user, location.pathname]);

 
 

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (requiredRole && user.userRoleName !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  if (user && (!user.planDaysLeft && user.isPlanActive === false)) {
    return <Navigate to="/subscription" replace />;
  }

  return (
    <>
     



      {/* 🔒 Subscription Modal */}
      {showSubscriptionModal && (
       <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
  {/* Modal */}
  <div className="relative w-full max-w-md rounded-t-[30px] bg-white px-5 pb-6 pt-3 text-center shadow-2xl dark:bg-gray-900 sm:rounded-3xl sm:p-8">
    {/* Mobile Drag Handle */}
    <div className="mx-auto mb-5 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />

    {/* Top Icon */}
    <div className="mb-4 flex justify-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl shadow-sm ring-8 ring-red-50/60 dark:bg-red-950/40 dark:ring-red-950/20">
        🚫
      </div>
    </div>

    {/* Title */}
    <h2 className="mb-2 text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
      Subscription Required
    </h2>

    {/* Subtitle */}
    <p className="mb-6 text-sm leading-6 text-gray-500 dark:text-gray-400">
      Your plan is inactive or expired. Upgrade your subscription to continue
      accessing premium features.
    </p>

    {/* Divider */}
    <div className="mb-5 border-t border-gray-100 dark:border-gray-800" />

    {/* Primary CTA */}
    <button
      onClick={() => {
        window.location.href = "/admin/subscription";
      }}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 font-semibold text-white shadow-md transition active:scale-[0.98] hover:from-blue-700 hover:to-indigo-700"
    >
      <span>🚀</span>
      Upgrade Now
    </button>

    {/* Bottom Note */}
    <p className="mt-5 text-xs text-gray-400 dark:text-gray-500">
      Need help? Contact support
    </p>
  </div>
</div>
      )}
      {/* 👇 Only render children if plan is active */}
      {(!showSubscriptionModal || isSubscriptionPage) && (
  <>
    {children}
  </>
)}
    </>


  );
};

export default ProtectedRoute;
