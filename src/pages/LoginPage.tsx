import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Shield,
  Smartphone,
  Phone,
  Mail,
  Home,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import Logo from "../components/PublicLogo";
import ThemeToggle from "../components/ThemeToggle";
import { showError, showSuccess } from "../services/toast";
import PrivateFooter from "../components/Privatefooter";
import { apiService } from "../services/api";
import CountryCodeSelect from "../components/CountryCodeSelect";
import TechnicianDeviceModal from "../components/device/TechnicianDeviceModal";

const LoginPage = () => {
  const {
    login,
    loginWithMobileOtp,
    loginWithEmailOtp,
    requestPasswordReset,
    isLoading,
    deviceChallenge,
    setDeviceChallenge,
    completeTechnicianDeviceLogin,
    cancelDeviceChallenge,
  } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp: "",
    rememberMe: false,
    contactCountryCode: "+91",
    contactPhone: "",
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

  const inputClass = (hasError?: boolean) =>
    `h-12 w-full rounded-2xl border bg-white px-4 text-sm text-gray-900 outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:bg-gray-950 dark:text-white dark:placeholder:text-gray-500 ${
      hasError
        ? "border-red-300 dark:border-red-500"
        : "border-gray-300 dark:border-gray-700"
    }`;

  const primaryButtonClass =
    "h-12 w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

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

        if (!response) {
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
        className="min-h-screen bg-[#f5f7fb] text-gray-900 transition-colors duration-300 dark:bg-[#020617] dark:text-white"
      >
        <header className="sticky top-0 z-50 bg-gradient-to-b from-blue-50/95 to-[#f5f7fb]/90 px-4 pb-3 pt-3 backdrop-blur dark:from-slate-950 dark:to-[#020617]/90">
          <div className="mx-auto flex h-[62px] max-w-md items-center justify-between rounded-[22px] border border-white bg-white px-3.5 shadow-[0_10px_30px_rgba(37,99,235,0.12)] dark:border-gray-800 dark:bg-gray-950 lg:max-w-6xl">
            <Link to="/home" className="flex min-w-0 items-center">
              <Logo className="h-12 w-36 object-contain" />
            </Link>

            <div className="flex items-center gap-2">
              <Link
                to="/home"
                aria-label="Go to home"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition active:scale-[0.96] dark:bg-gray-800 dark:text-gray-300"
              >
                <Home className="h-5 w-5" />
              </Link>
              {/* <div className="rounded-full border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <ThemeToggle />
              </div> */}
            </div>
          </div>
        </header>

        <main className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 pb-8 pt-3 sm:px-6 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1fr_28rem] lg:items-center lg:py-12">
          <section className="hidden lg:block">
            <div className="max-w-xl">
              <p className="mb-4 inline-flex items-center rounded-full border border-blue-200 bg-white/70 px-3 py-1 text-sm font-medium text-blue-700 shadow-sm dark:border-blue-500/30 dark:bg-blue-950/40 dark:text-blue-200">
                <Shield className="mr-2 h-4 w-4" />
                Secure workforce operations
              </p>
              <h1 className="text-5xl font-bold leading-tight text-gray-950 dark:text-white">
                Manage jobs, teams, and service requests in one place.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-gray-600 dark:text-gray-300">
                Sign in to continue to your dashboard with saved role access, faster mobile workflows, and real-time operational visibility.
              </p>
              <div className="mt-8 grid max-w-lg gap-3 text-sm text-gray-700 dark:text-gray-300">
                {["Role-based dashboards", "Mobile-friendly field access", "Job and invoice tracking"].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <span className="font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="w-full">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-5 pt-2 text-left lg:pt-0">
                <p className="mb-2 inline-flex rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                  Welcome back
                </p>
                <h2 className="text-[28px] font-bold leading-tight tracking-tight text-gray-950 dark:text-white sm:text-3xl">
                {loginMethod === "forgot"
                  ? "Reset Password"
                  : require2FA
                    ? "Two-Factor Authentication"
                    : loginMethod === "otp"
                      ? "Login with OTP"
                      : "Sign in to your account"}
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-6 text-gray-600 dark:text-gray-300">
                {loginMethod === "forgot"
                  ? "Enter your email to receive reset instructions"
                  : require2FA
                    ? "Please enter the OTP sent to your email"
                    : loginMethod === "otp"
                      ? otpMethod === "mobile"
                        ? "We'll send a one-time password to your mobile number"
                        : "We'll send a one-time password to your email"
                      : "Access your Ops Management System dashboard"}
                </p>
              </div>

            {/* Login Methods Tabs */}
            {!require2FA && loginMethod !== "forgot" && (
              <div className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-white bg-white p-1.5 shadow-sm dark:border-gray-800 dark:bg-gray-950">
                <button
                  type="button"
                  onClick={() => setLoginMethod("password")}
                  className={`flex h-11 items-center justify-center rounded-xl px-3 text-sm font-semibold transition-all duration-200 ${
                    loginMethod === "password"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-500 hover:bg-white hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-200"
                  }`}
                >
                  <Shield className="mr-2 h-4 w-4" />
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => setLoginMethod("otp")}
                  className={`flex h-11 items-center justify-center rounded-xl px-3 text-sm font-semibold transition-all duration-200 ${
                    loginMethod === "otp"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-500 hover:bg-white hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-200"
                  }`}
                >
                  <Smartphone className="mr-2 h-4 w-4" />
                  OTP
                </button>
              </div>
            )}

            {/* Form */}
            <div className="rounded-[28px] border border-white bg-white px-5 py-6 shadow-[0_14px_38px_rgba(15,23,42,0.08)] dark:border-gray-800 dark:bg-gray-950 sm:px-6 sm:py-7">
              {successMessage && (
                <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-950/40">
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">
                    {successMessage}
                  </p>
                </div>
              )}

              {errors.general && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950/40">
                  <p className="text-sm font-medium text-red-700 dark:text-red-300">
                    {errors.general}
                  </p>
                </div>
              )}

              <form className="space-y-5" onSubmit={handleSubmit}>
                {/* Email Field */}
                {loginMethod === "password" && !require2FA && (
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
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
                      className={inputClass(Boolean(errors.email))}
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
                      className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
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
                      className={inputClass(Boolean(errors.email))}
                      placeholder="Enter your email address"
                    />
                  </div>
                )}

                {(loginMethod === "otp" || require2FA) && (
                  <div>
                    <label className="mb-3 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Choose OTP Method
                    </label>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      {/* Mobile Option */}
                      <label
                        className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3 py-3 transition-all duration-200 sm:min-h-14 sm:p-4
        ${
          otpMethod === "mobile"
            ? "border-blue-500 bg-blue-50 text-blue-700 shadow-xs dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-200"
            : "border-gray-300 bg-white text-gray-700 hover:border-blue-300 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-200"
        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                          <input
                            type="radio"
                            name="otpMethod"
                            value="mobile"
                            checked={otpMethod === "mobile"}
                            onChange={() => {
                              (setOtpMethod("mobile"), setShowOtp(false));
                            }}
                            className="h-4 w-4 shrink-0 text-blue-600 sm:h-5 sm:w-5"
                          />
                          <span className="truncate text-sm font-semibold">
                            Mobile
                          </span>
                        </div>
                        <Phone className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-400 sm:h-5 sm:w-5" />
                      </label>

                      {/* Email Option */}
                      <label
                        className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3 py-3 transition-all duration-200 sm:min-h-14 sm:p-4
        ${
          otpMethod === "email"
            ? "border-blue-500 bg-blue-50 text-blue-700 shadow-xs dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-200"
            : "border-gray-300 bg-white text-gray-700 hover:border-blue-300 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-200"
        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                          <input
                            type="radio"
                            name="otpMethod"
                            value="email"
                            checked={otpMethod === "email"}
                            onChange={() => {
                              setOtpMethod("email");
                              setShowOtp(false);
                            }}
                            className="h-4 w-4 shrink-0 text-blue-600 sm:h-5 sm:w-5"
                          />
                          <span className="truncate text-sm font-semibold">
                            Email
                          </span>
                        </div>
                        <Mail className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-400 sm:h-5 sm:w-5" />
                      </label>
                    </div>

                    {otpMethod === "mobile" && (
                      <div className="mt-4">
                        <label
                          htmlFor="mobile"
                          className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                        >
                          Mobile Number
                        </label>
                        <div
                          className={`flex h-12 overflow-hidden rounded-2xl border bg-white dark:bg-gray-950 ${
                            errors.contactPhone
                              ? "border-red-300"
                              : "border-gray-300 dark:border-gray-600"
                          }`}
                        >
                          {/* Country Code */}
                          <CountryCodeSelect
                            value={formData?.contactCountryCode}
                            className="h-12 rounded-l-2xl"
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
                            value={formData.contactPhone}
                            onChange={handleInputChange}
                            className="h-12 min-w-0 flex-1 bg-transparent px-3 text-sm text-gray-900 outline-none dark:text-white"
                            placeholder="111234567"
                          />
                        </div>
                        {errors.contactPhone && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.contactPhone}
                          </p>
                        )}
                      </div>
                    )}

                    {otpMethod === "email" && (
                      <div className="mt-4">
                        <label
                          htmlFor="email"
                          className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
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
                            className={`${inputClass(Boolean(errors.email))} pr-11`}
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
                      className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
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
                        className={`${inputClass(Boolean(errors.password))} pr-11`}
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 transition hover:text-blue-600"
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
                      className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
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
                      className={`${inputClass(Boolean(errors.otp))} text-center text-2xl tracking-widest`}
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
                      className={primaryButtonClass}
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
                      className="flex h-12 w-full items-center justify-center rounded-2xl border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      Reset
                    </button>
                  </div>
                )}

                {/* Remember Me & Forgot Password */}
                {loginMethod === "password" && !require2FA && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="rememberMe"
                        type="checkbox"
                        checked={formData.rememberMe}
                        onChange={handleInputChange}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label
                        htmlFor="remember-me"
                        className="ml-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Remember me
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLoginMethod("forgot")}
                      className="text-left text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-300"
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
                      disabled={loading || isLoading}
                      className={primaryButtonClass}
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
                      className={primaryButtonClass}
                    >
                      {loading ? <span>Processing...</span> : "Send OTP"}
                    </button>
                  </div>
                )}
                {/* Back to Login */}
                {(require2FA || loginMethod === "forgot") && (
                  <div className="mt-5 text-center sm:mt-6">
                    <button
                      type="button"
                      onClick={handleBackToLogin}
                      className="text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-300"
                    >
                      Back to login
                    </button>
                  </div>
                )}
              </form>

              {/* Register Link */}
              {!require2FA && loginMethod !== "forgot" && (
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    New contractor or vendor?{" "}
                    <Link
                      to="/vendor-application"
                      className="font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-300"
                    >
                      Apply here
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>
          </section>
        </main>
      </div>
      {/* <PrivateFooter /> */}

      {deviceChallenge && (
        <TechnicianDeviceModal
          isOpen={Boolean(deviceChallenge)}
          onClose={async () => {
            await cancelDeviceChallenge();
          }}
          mode={deviceChallenge.type}
          initialMessage={deviceChallenge.message}
          email={deviceChallenge.email}
          token={deviceChallenge.token}
          isSetupToken={Boolean(deviceChallenge.isSetupToken)}
          userData={deviceChallenge.user}
          activeDevice={deviceChallenge.activeDevice}
          onAuthRestart={async () => {
            await cancelDeviceChallenge();
            setShowOtp(false);
            setFormData((prev) => ({ ...prev, otp: "" }));
          }}
          onRetrySetup={async () => {
            const creds = deviceChallenge?.loginCredentials;
            if (!creds) return null;
            if (creds.type === "password" && creds.email && creds.password) {
              const res = await apiService.login(creds.email, creds.password);
              return res?.data?.setupToken || null;
            }
            if (creds.type === "mobile-otp" && creds.mobile && creds.otp) {
              const res = await apiService.loginWithOtpByMobile(creds.mobile, creds.otp);
              return res?.data?.setupToken || null;
            }
            if (creds.type === "email-otp" && creds.email && creds.otp) {
              const res = await apiService.loginWithEmailOtp(creds.email, creds.otp);
              return res?.data?.setupToken || null;
            }
            return null;
          }}
          onSuccess={async (t, u) => {
            // Integration Doc: After setup, retry the same login flow from the registered device to receive the normal application JWT
            if (deviceChallenge?.loginCredentials) {
              const creds = deviceChallenge.loginCredentials;
              if (creds.type === "password" && creds.email && creds.password) {
                await cancelDeviceChallenge();
                showSuccess("Device setup complete. Signing in...");
                await login(creds.email, creds.password);
                return;
              } else if (creds.type === "mobile-otp" && creds.mobile) {
                await cancelDeviceChallenge();
                setFormData((prev) => ({ ...prev, otp: "" }));
                try {
                  const otpRes = await apiService.SendOTPonMobile({ phoneNumber: creds.mobile });
                  if (otpRes?.isSuccess) {
                    setShowOtp(true);
                    showSuccess("Device setup complete! A fresh OTP has been sent to your mobile.");
                    return;
                  }
                } catch {
                  // Fallback to manual OTP request below
                }
                setShowOtp(false);
                showSuccess("Device setup complete! Please request a fresh OTP to sign in.");
                return;
              } else if (creds.type === "email-otp" && creds.email) {
                await cancelDeviceChallenge();
                setFormData((prev) => ({ ...prev, otp: "" }));
                try {
                  const otpRes = await apiService.SendOTPonEmail(creds.email);
                  if (otpRes?.isSuccess) {
                    setShowOtp(true);
                    showSuccess("Device setup complete! A fresh OTP has been sent to your email.");
                    return;
                  }
                } catch {
                  // Fallback to manual OTP request below
                }
                setShowOtp(false);
                showSuccess("Device setup complete! Please request a fresh OTP to sign in.");
                return;
              }
            }
            await completeTechnicianDeviceLogin(t, u);
          }}
        />
      )}
    </>
  );
};

export default LoginPage;
