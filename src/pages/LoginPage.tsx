import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Shield,
  Smartphone,
  ArrowLeft,
  Menu,
  X,
  Phone,
  Mail,
  Home,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import LoadingSpinner from "../components/LoadingSpinner";
import Logo from "../components/PublicLogo";
import ThemeToggle from "../components/ThemeToggle";
import { showError, showSuccess } from "../services/toast";
import PrivateFooter from "../components/Privatefooter";
import JoinUsButton from "../services/joinsUsbutton";
import { apiService } from "../services/api";
import CountryCodeSelect from "../components/CountryCodeSelect";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    loginWithMobileOtp,
    loginWithEmailOtp,
    requestPasswordReset,
    isLoading,
  } = useAuth();
  const { theme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp: "",
    rememberMe: false,
    contactCountryCode: "+91",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState<"password" | "otp" | "forgot">(
    "password",
  );
  const [require2FA, setRequire2FA] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpMethod, setOtpMethod] = useState("mobile");
  const [errors, setErrors] = useState<any>({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: any = {};

    if (loginMethod === "password" && !require2FA) {
      if (!formData.email) {
        newErrors.email = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = "Email is invalid";
      }

      if (!formData.password) {
        newErrors.password = "Password is required";
      } else if (formData.password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      }
    }

    // ✅ FIX — OTP required ONLY when OTP input visible
    if (loginMethod === "otp" && showOtp === true && !formData.otp) {
      newErrors.otp = "OTP is required";
    }
    console.log("newErrors", newErrors);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage("");
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    let success = false;

    try {
      /* ================================
       1️⃣ PASSWORD LOGIN (NO 2FA)
    ================================= */
      if (loginMethod === "password" && !require2FA) {
        success = await login(
          formData.email,
          formData.password,
          formData.rememberMe,
        );

        if (!success) {
          // simulate 2FA for admin
          if (formData.email.includes("admin")) {
            setRequire2FA(true);
            setSuccessMessage("2FA required. Enter OTP sent to email.");
            return;
          }

          return;
        }
      }

      /* ================================
       2️⃣ OTP LOGIN – STEP 2 (VERIFY OTP)
    ================================= */
      if (loginMethod === "otp" && showOtp) {
        let response;

        if (otpMethod === "mobile") {
          const fullMobile = `${formData.contactCountryCode}${formData.contactPhone}`;
          response = await loginWithMobileOtp(fullMobile, formData.otp);
        } else {
          response = await loginWithEmailOtp(formData.email, formData.otp);
        }

        if (!response?.isSuccess) {
          return;
        }

        setShowOtp(false);
        success = true;
      }

      /* ================================
       3️⃣ OTP LOGIN – STEP 1 (SEND OTP)
    ================================= */
      if (loginMethod === "otp" && !showOtp) {
        let response;

        if (otpMethod === "mobile") {
          const fullMobile = `${formData.contactCountryCode}${formData.contactPhone}`;
          response = await apiService.SendOTPonMobile({
            phoneNumber: fullMobile,
          });
        } else {
          response = await apiService.SendOTPonEmail(formData.email);
        }

        if (!response?.isSuccess) {
          showError(response?.message);
          return;
        }

        setShowOtp(true);
        showSuccess(response?.message);
        return; // stop here, wait for OTP input
      }

      /* ================================
       4️⃣ FORGOT PASSWORD
    ================================= */
      if (loginMethod === "forgot") {
        await requestPasswordReset(formData.email);
        showSuccess("Password reset link sent to email");
        return;
      }

      /* ================================
       5️⃣ FINAL SUCCESS (ALL LOGIN TYPES)
    ================================= */
      if (success) {
        // Example role based redirect
        // const redirect = formData.email.includes("admin") ? "/admin" : "/dashboard";
        // navigate(redirect);

        showSuccess("Login successful");
      }
    } catch (err: any) {
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setLoginMethod("password");
    setRequire2FA(false);
    setErrors({});
    setSuccessMessage("");
    setFormData((prev) => ({ ...prev, otp: "" }));
  };

  return (
    <>
      <div
        className="
  
  bg-[#f5f9ff]
  dark:bg-[#020617]
  transition-colors duration-300
"
      >
        {/* Header */}
       <header
  className="sticky top-0 z-50 bg-white/80 px-5 py-1 dark:bg-gray-900/70 backdrop-blur-xl custom:bg-custom-surface
  border-b border-gray-200 dark:border-gray-700 custom:border-gray-300 shadow-sm"
>
  <div className="mx-auto max-w-7xl sm:px-4 lg:px-8">
    <div className="flex h-16 items-center justify-between">

      {/* LEFT: Home + Logo */}
      <div className="flex items-center ">
        
        <Logo />
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-4">
         <Link
          to="/home"
          className=" rounded-lg text-gray-600 hover:bg-gray-100
          dark:text-gray-300 dark:hover:bg-gray-800 transition"
        >
          <Home className="w-6 h-6" />
        </Link>
        <ThemeToggle />
      </div>

    </div>
  </div>
</header>
        {/* Main Content */}
        <div
          className="
   flex items-center justify-center min-h-[74svh]

  "
        >
          <div className="w-full max-w-sm sm:max-w-md">
            <div className="text-center mb-6 sm:mb-8 px-2">
              <h2
                className="
  text-2xl sm:text-3xl
  font-bold
  tracking-tight
  text-gray-900 dark:text-white
"
              >
                {loginMethod === "forgot"
                  ? "Reset Password"
                  : require2FA
                    ? "Two-Factor Authentication"
                    : loginMethod === "otp"
                      ? "Login with OTP"
                      : "Sign in to your account"}
              </h2>

              <p
                className="
      mt-2
      text-sm sm:text-base
      text-gray-600
      max-w-md
      mx-auto
      leading-relaxed
    "
              >
                {loginMethod === "forgot"
                  ? "Enter your email to receive reset instructions"
                  : require2FA
                    ? "Please enter the OTP sent to your email"
                    : loginMethod === "otp"
                      ? "We'll send a one-time password to your email"
                      : "Access your Ops Management System dashboard"}
              </p>
            </div>

            {/* Login Methods Tabs */}
            {!require2FA && loginMethod !== "forgot" && (
              <div
                className="
  flex rounded-xl bg-gray-100 p-1.5
  mb-5 sm:mb-6
  gap-1
"
              >
                <button
                  type="button"
                  onClick={() => setLoginMethod("password")}
                  className={`flex-1 py-2.5 px-3 text-sm  font-medium rounded-md transition-colors duration-200 ${
                    loginMethod === "password"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Shield className="w-4 h-4 inline mr-2" />
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMethod("otp")}
                  className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors duration-200 ${
                    loginMethod === "otp"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Smartphone className="w-4 h-4 inline mr-2" />
                  OTP
                </button>
              </div>
            )}

            {/* Form */}
            <div
              className="
  bg-white/80 dark:bg-gray-900/70
  backdrop-blur-xl
  border border-gray-200/60 dark:border-gray-700/60
  shadow-[0_25px_60px_rgba(0,0,0,0.12)]
  rounded-2xl
  px-6 py-8
"
            >
              {successMessage && (
                <div className="mb-4 p-4 bg-green-50 dark:bg-green-900 custom:bg-green-100 border border-green-200 dark:border-green-700 custom:border-green-300 rounded-lg">
                  <p className="text-sm text-green-600 dark:text-green-400 custom:text-green-700">
                    {successMessage}
                  </p>
                </div>
              )}

              {errors.general && (
                <div className="mb-4 p-4 bg-red-50 dark:bg-red-900 custom:bg-red-100 border border-red-200 dark:border-red-700 custom:border-red-300 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400 custom:text-red-700">
                    {errors.general}
                  </p>
                </div>
              )}

              <form className="space-y-6" onSubmit={handleSubmit}>
                {/* Email Field */}
                {loginMethod === "password" && !require2FA && (
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 custom:text-custom-text mb-2"
                    >
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3
  rounded-xl
  border border-gray-300 dark:border-gray-700
  bg-white dark:bg-gray-900
  focus:outline-none
  focus:ring-2 focus:ring-blue-500/40
  focus:border-blue-500
  transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200  ${
    errors.email ? "border-red-300" : "border-gray-300"
  }`}
                      placeholder="Enter your email address"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400 custom:text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </div>
                )}

                {loginMethod === "forgot" && (
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 custom:text-custom-text mb-2"
                    >
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3
  rounded-xl
  border border-gray-300 dark:border-gray-700
  bg-white dark:bg-gray-900
  focus:outline-none
  focus:ring-2 focus:ring-blue-500/40
  focus:border-blue-500
   focus:ring-blue-500 focus:border-transparent transition-all duration-200  ${
     errors.email ? "border-red-300" : "border-gray-300"
   }`}
                      placeholder="Enter your email address"
                    />
                  </div>
                )}

                {(loginMethod === "otp" || require2FA) && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                      Choose OTP Method
                    </label>

                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                      {/* Mobile Option */}
                      <label
                        className={`flex items-center justify-between w-full p-4 border rounded-lg cursor-pointer transition-all duration-200 
        ${
          otpMethod === "mobile"
            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400"
            : "border-gray-300 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500"
        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="otpMethod"
                            value="mobile"
                            checked={otpMethod === "mobile"}
                            onChange={() => {
                              (setOtpMethod("mobile"), setShowOtp(false));
                            }}
                            className="form-radio text-blue-500 h-5 w-5"
                          />
                          <span className="text-gray-800 dark:text-gray-200 font-medium">
                            Mobile
                          </span>
                        </div>
                        <Phone className="h-5 w-5 text-gray-400 dark:text-gray-400" />
                      </label>

                      {/* Email Option */}
                      <label
                        className={`flex items-center justify-between w-full p-4 border rounded-lg cursor-pointer transition-all duration-200 
        ${
          otpMethod === "email"
            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400"
            : "border-gray-300 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500"
        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name="otpMethod"
                            value="email"
                            checked={otpMethod === "email"}
                            onChange={() => setOtpMethod("email")}
                            className="form-radio text-blue-500 h-5 w-5"
                          />
                          <span className="text-gray-800 dark:text-gray-200 font-medium">
                            Email
                          </span>
                        </div>
                        <Mail className="h-5 w-5 text-gray-400 dark:text-gray-400" />
                      </label>
                    </div>

                    {otpMethod === "mobile" && (
                      <div className="mt-4">
                        <label
                          htmlFor="mobile"
                          className="block text-sm font-medium text-gray-700 mb-2"
                        >
                          Mobile Number
                        </label>
                        <div
                          className={`flex rounded-md overflow-hidden border ${
                            errors.contactPhone
                              ? "border-red-300"
                              : "border-gray-300 dark:border-gray-600"
                          }`}
                        >
                          {/* Country Code */}
                          <CountryCodeSelect
                            value={formData?.contactCountryCode}
                            onChange={(val) =>
                              setFormData((prev) => ({
                                ...prev,
                                contactCountryCode: val,
                              }))
                            }
                          />

                          {/* Phone Input */}
                          <input
                            type="tel"
                            name="contactPhone"
                            value={formData.mobile}
                            onChange={handleInputChange}
                            className="flex-1 h-11 px-3 bg-white dark:bg-gray-800 text-sm outline-none"
                            placeholder="111234567"
                          />
                        </div>
                        {errors.mobile && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.mobile}
                          </p>
                        )}
                      </div>
                    )}

                    {otpMethod === "email" && (
                      <div className="mt-4">
                        <label
                          htmlFor="email"
                          className="block text-sm font-medium text-gray-700 mb-2"
                        >
                          Email Address
                        </label>
                        <div className="relative">
                          <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            value={formData?.email}
                            onChange={handleInputChange}
                            className={`w-full px-4 py-3
  rounded-xl
  border border-gray-300 dark:border-gray-700
  bg-white dark:bg-gray-900
  focus:outline-none
  focus:ring-2 focus:ring-blue-500/40
  focus:border-blue-500
  transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
    errors.email ? "border-red-300" : "border-gray-300"
  }`}
                            placeholder="Enter your email address"
                          />
                          <span className="absolute inset-y-0 right-0 pr-3 flex items-center">
                            <Mail className="h-5 w-5 text-gray-400" />
                          </span>
                        </div>
                        {errors.email && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Password Field */}
                {loginMethod === "password" && !require2FA && (
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        value={formData.password}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3
  rounded-xl
  border border-gray-300 dark:border-gray-700
  bg-white dark:bg-gray-900
  focus:outline-none
  focus:ring-2 focus:ring-blue-500/40
  focus:border-blue-500
  transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200  ${
    errors.email ? "border-red-300" : "border-gray-300"
  }`}
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.password}
                      </p>
                    )}
                  </div>
                )}

                {/* OTP Field */}
                {loginMethod === "otp" && showOtp && (
                  <div>
                    <label
                      htmlFor="otp"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      One-Time Password
                    </label>
                    <input
                      id="otp"
                      name="otp"
                      type="text"
                      required
                      value={formData.otp}
                      onChange={handleInputChange}
                      maxLength={6}
                      className={` w-full px-4 py-3
  rounded-xl
  border border-gray-300 dark:border-gray-700
  bg-white dark:bg-gray-900
  focus:outline-none
  focus:ring-2 focus:ring-blue-500/40
  focus:border-blue-500
  transition-all duration-200 text-center text-2xl tracking-widest focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
    errors.otp ? "border-red-300" : "border-gray-300"
  }`}
                      placeholder="000000"
                    />
                    {errors.otp && (
                      <p className="mt-1 text-sm text-red-600">{errors.otp}</p>
                    )}
                  </div>
                )}

                {loginMethod === "otp" && showOtp && (
                  <div className="space-y-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className=" w-full py-3 rounded-xl
  bg-gradient-to-r from-blue-600 to-indigo-600
  hover:from-blue-700 hover:to-indigo-700
  text-white font-semibold
  shadow-lg shadow-blue-500/20
  transition-all duration-300
  active:scale-[0.98]
  disabled:opacity-50"
                    >
                      {loading ? <span>Processing...</span> : "Sign in "}
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setShowOtp(false);
                        setFormData((prev) => ({ ...prev, otp: "" }));
                        setErrors({});
                        setSuccessMessage("");
                      }}
                      className="
    w-full flex items-center justify-center gap-2
    rounded-xl px-6 py-3
    bg-gradient-to-r from-gray-500 to-gray-700
    text-white font-semibold
    shadow-md
    transition-all duration-300
    hover:from-gray-600 hover:to-gray-800
    hover:shadow-lg
    focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2
    active:scale-[0.98]
    disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none
  "
                    >
                      Reset
                    </button>
                  </div>
                )}

                {/* Remember Me & Forgot Password */}
                {loginMethod === "password" && !require2FA && (
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 sm:items-center sm:justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="rememberMe"
                        type="checkbox"
                        checked={formData.rememberMe}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label
                        htmlFor="remember-me"
                        className="ml-2 block text-sm text-gray-700"
                      >
                        Remember me
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLoginMethod("forgot")}
                      className="text-sm text-blue-600 hover:text-blue-500"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {/* Submit Button */}
                {loginMethod === "forgot" ||
                loginMethod === "password" ||
                require2FA ? (
                  <div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className=" w-full py-3 rounded-xl
  bg-gradient-to-r from-blue-600 to-indigo-600
  hover:from-blue-700 hover:to-indigo-700
  text-white font-semibold
  shadow-lg shadow-blue-500/20
  transition-all duration-300
  active:scale-[0.98]
  disabled:opacity-50"
                    >
                      {loading ? (
                        <span>Processing...</span>
                      ) : loginMethod === "forgot" ? (
                        "Send Reset Instructions"
                      ) : require2FA ? (
                        "Verify & Sign In"
                      ) : (
                        "Sign In"
                      )}
                    </button>
                  </div>
                ) : (
                  ""
                )}
                {loginMethod === "otp" && !showOtp && (
                  <div>
                    <button
                      type="submit"
                      disabled={loading}
                      className=" w-full py-3 rounded-xl
  bg-gradient-to-r from-blue-600 to-indigo-600
  hover:from-blue-700 hover:to-indigo-700
  text-white font-semibold
  shadow-lg shadow-blue-500/20
  transition-all duration-300
  active:scale-[0.98]
  disabled:opacity-50"
                    >
                      {loading ? <span>Processing...</span> : "Send OTP"}
                    </button>
                  </div>
                )}
                {/* Back to Login */}
                {(require2FA || loginMethod === "forgot") && (
                  <div className="mt-5 sm:mt-6 text-center">
                    <button
                      type="button"
                      onClick={handleBackToLogin}
                      className="text-sm text-blue-600 hover:text-blue-500"
                    >
                      ← Back to login
                    </button>
                  </div>
                )}
              </form>

              {/* Register Link */}
              {!require2FA && loginMethod !== "forgot" && (
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                    New contractor or vendor?{" "}
                    <Link
                      to="/vendor-application"
                      className="font-medium text-blue-600 hover:text-blue-500"
                    >
                      Apply here
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <PrivateFooter />
    </>
  );
};

export default LoginPage;
