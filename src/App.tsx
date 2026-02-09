import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';'react-router-dom';
import { StatusBar, Style } from "@capacitor/status-bar";
import AuthProvider, { useAuth } from "./contexts/AuthContext";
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

function Layout() {
  const location = useLocation();
  const { user } = useAuth();
  const roleConfig = user?.userRoleName ? RoleRoutes[user.userRoleName] : null;
 
  useEffect(() => {
  const handler = App.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back();   // ✅ go back
    } else {
      App.exitApp();           // ✅ close app
    }
  });

  return () => {
    handler.remove();
  };
}, []);




useEffect(() => {
  // ❌ content status bar ke neeche mat le jao
  StatusBar.setOverlaysWebView({ overlay: false });

  // ✅ almost transparent look (not black)
  StatusBar.setBackgroundColor({
    color: "#00000000" // alpha transparent
  });

  StatusBar.setStyle({
    style: Style.Light
  });
}, []);

// useEffect(() => {
//   initPushNotifications();
// }, []);


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 custom:bg-custom-background transition-colors duration-300">
      <main>
        <ToastContainer />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
                    <Route path="/home" element={<MobileHero />} />

          <Route path="/login" element={<LoginPage />} />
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


          {/* Private role routes */}
          {roleConfig && (
            <Route
              path={roleConfig.path}
              element={
                <ProtectedRoute requiredRole={user.userRoleName}>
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

