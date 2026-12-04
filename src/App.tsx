import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import AuthProvider, { roleRoutes, useAuth } from "./contexts/AuthContext";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import VendorApplicationPage from "./pages/VendorApplicationPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { RoleRoutes } from "./services/roleRoute";

import ThemeProvider from "./contexts/ThemeContext";
import { ToastContainer } from "react-toastify";
import ServiceRequestForm from './pages/ServiceRequestForm';
import CustomerApplicationPage from './pages/CustomerApplication';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import ResetPasswordPage from './pages/ResetPasswordPage';
import PublicSupportPage from './pages/PublicSupport';
import Pricing from './pages/PricingPage';
import { useEffect } from 'react';
import { App } from "@capacitor/app";
import MobileHero from './pages/Home';
import { initPushNotifications } from './services/pushNotification';
import LoadingSpinner from './components/LoadingSpinner';
import { useTheme } from './contexts/ThemeContext';
import UserManualPage from './pages/UserManualPage';
import DisclaimerPage from './pages/DisclaimerPage';
import FAQPage from './pages/FAQ';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import AboutUs from './pages/AboutUs';
import SessionExpiredModal from './components/SessionExpiredModal';
import { AiChatBot } from './components/ai/AiChatBot';

function PublicEntry({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const dashboardRoute = user ? roleRoutes[user.userRoleName] : null;
  if (dashboardRoute) {
    return <Navigate to={dashboardRoute} replace />;
  }

  return <>{children}</>;
}

function Layout() {
  const location = useLocation();
  const { user } = useAuth();
  const { theme } = useTheme();
  const roleConfig = user?.userRoleName ? RoleRoutes[user.userRoleName] : null;
 
 useEffect(() => {
  let backHandler;

  const setupListener = async () => {
    backHandler = await App.addListener(
      "backButton",
      ({ canGoBack }) => {
        if (canGoBack) {
          window.history.back();
        } else {
          App.exitApp();
        }
      }
    );
  };

  setupListener();

  return () => {
    if (backHandler) {
      backHandler.remove();
    }
  };
}, []);


// useEffect(() => {
//   // ❌ content status bar ke neeche mat le jao
//   StatusBar.setOverlaysWebView({ overlay: false });

//   // ✅ almost transparent look (not black)
//   StatusBar.setBackgroundColor({
//     color: "#00000000" // alpha transparent
//   });

//   StatusBar.setStyle({
//     style: Style.Light
//   });
// }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("is-native", Capacitor.isNativePlatform());
    root.classList.toggle("is-android", Capacitor.getPlatform() === "android");
    root.classList.toggle("is-ios", Capacitor.getPlatform() === "ios");
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const platform = Capacitor.getPlatform();
    const isDark = theme === "dark";
    const statusBarColor = isDark ? "#111827" : "#ffffff";

    void StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    if (platform === "android") {
      void StatusBar.setBackgroundColor({ color: statusBarColor }).catch(() => {});
    }
    void StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => {});

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", statusBarColor);
    document
      .querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
      ?.setAttribute("content", isDark ? "black-translucent" : "default");
  }, [theme]);

// useEffect(() => {
//   initPushNotifications();
// }, []);


  return (
    <div className="app-shell min-h-screen pt-safe pb-safe bg-gray-50 dark:bg-gray-900">
      <main>
        <ToastContainer
          position="top-center"
          autoClose={2600}
          limit={2}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss={false}
          draggable
          hideProgressBar
        />
        <SessionExpiredModal />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicEntry><LandingPage /></PublicEntry>} />
                    <Route path="/home" element={<PublicEntry><MobileHero /></PublicEntry>} />

          <Route path="/login" element={<PublicEntry><LoginPage /></PublicEntry>} />
          <Route
            path="/vendor-application"
            element={<VendorApplicationPage />}
          />
           <Route
            path="/customer-application"
            element={<CustomerApplicationPage />}
          />
          <Route
            path="/service-request"
            element={<ServiceRequestForm />}
          />
           <Route
            path="/reset-password"
            element={<ResetPasswordPage />}
          />

          <Route
            path="/support"
            element={<PublicSupportPage />}
          />

           <Route
            path="/pricing"
            element={<Pricing />}
          />

          <Route path="/user-menual" element={<UserManualPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/corporate-faq" element={<FAQPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-conditions" element={<TermsConditions />} />
          <Route path="/about" element={<AboutUs />} />


          {/* Private role routes */}
          {roleConfig && (
            <Route
              path={roleConfig.path}
              element={
                <ProtectedRoute requiredRole={user.userRoleName}>
                  <AiChatBot />
                  <roleConfig.component />
                </ProtectedRoute>
              }
            />
           )} 
        </Routes>
      </main>

      
    </div>
  );
}

function AppRoot() {
   const stripePromise = loadStripe("pk_test_51RCEb3RtA7l5BI67iEbrXmUZKm07I8B9rxTlqrky9f4LYZngyT7Csf9YcBeD9BuND617LCHFkEOj0RMfHfpywGu800LGURHE5x");
  return (
     <Elements stripe={stripePromise}>
    <ThemeProvider>
      <Router>
        <AuthProvider>
          <Layout />
        </AuthProvider>
      </Router>
    </ThemeProvider>
    </Elements>
  );
}

export default AppRoot;

