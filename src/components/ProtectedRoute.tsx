import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AlertTriangle, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "./LoadingSpinner";
import {
  formatUtcTimestamp,
  getExpiryWarningDaysRemaining,
  isSubscriptionBypassType,
} from "../types/tenantSettings";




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
  const [expiryWarningDismissed, setExpiryWarningDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("expiryWarningDismissed") === "1";
    } catch {
      return false;
    }
  });

  const isSubscriptionPage = location.pathname === "/admin/subscription";
  const isSubscriptionBypassed = Boolean(
    user?.SuperAdminMode ||
      user?.userRoleName === "SuperAdmin" ||
      isSubscriptionBypassType(user?.tenantType),
  );
  const expiryDaysRemaining =
    user && user.userRoleName !== "SuperAdmin"
      ? getExpiryWarningDaysRemaining(user.expiryDate, 7)
      : null;
  const showExpiryWarningModal =
    Boolean(user) &&
    expiryDaysRemaining !== null &&
    !expiryWarningDismissed;

  useEffect(() => {
    try {
      setExpiryWarningDismissed(
        sessionStorage.getItem("expiryWarningDismissed") === "1",
      );
    } catch {
      setExpiryWarningDismissed(false);
    }
  }, [user?.token, user?.expiryDate]);

  const dismissExpiryWarning = () => {
    setExpiryWarningDismissed(true);
    try {
      sessionStorage.setItem("expiryWarningDismissed", "1");
    } catch {}
  };

  useEffect(() => {
    if (!showExpiryWarningModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissExpiryWarning();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showExpiryWarningModal]);

  useEffect(() => {
    const onSubRoute = location.pathname.startsWith("/admin/subscription");

    if (onSubRoute || isSubscriptionBypassed) {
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
  }, [user, location.pathname, isSubscriptionBypassed]);

 
 

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (requiredRole && user.userRoleName !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  if (user && isSubscriptionBypassed && isSubscriptionPage) {
    return <Navigate to="/admin" replace />;
  }

  if (
    user &&
    !isSubscriptionBypassed &&
    !isSubscriptionPage &&
    !user.planDaysLeft &&
    user.isPlanActive === false
  ) {
    if (user.userRoleName === "TenantAdmin") {
      return <Navigate to="/admin/subscription" replace />;
    }
  }

  return (
    <>
      {/* ⚠️ Access Expiry Warning Modal (<= 7 days remaining) */}
      {showExpiryWarningModal && expiryDaysRemaining !== null && (
        <div
          className="fixed inset-0 z-[9998] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4"
          onClick={dismissExpiryWarning}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Account Access Expiring Soon"
            className="w-full max-w-md bg-white dark:bg-gray-900 rounded-t-[28px] sm:rounded-2xl shadow-2xl border border-amber-200 dark:border-amber-800 px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
            <button
              type="button"
              onClick={dismissExpiryWarning}
              aria-label="Close warning modal"
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <AlertTriangle className="w-7 h-7" />
              </div>

              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Access Expiring Soon
              </h2>

              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                Please contact your administrator. Your account access has only{" "}
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  {expiryDaysRemaining}{" "}
                  {expiryDaysRemaining === 1 ? "day" : "days"} remaining
                </span>
                .
              </p>

              {user?.expiryDate && (
                <div className="mt-4 w-full px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                  Expires on: {formatUtcTimestamp(user.expiryDate)}
                </div>
              )}

              <button
                type="button"
                onClick={dismissExpiryWarning}
                className="mt-6 w-full bg-amber-600 hover:bg-amber-700 text-white py-2.5 px-4 rounded-xl text-sm font-semibold shadow-sm transition-colors"
              >
                OK, Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔒 Subscription Modal */}
      {!isSubscriptionBypassed && showSubscriptionModal && (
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
