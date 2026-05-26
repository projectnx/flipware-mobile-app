import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Menu, X } from "lucide-react"; // ✅ FIXED (added Menu, X)
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import Logo from "../components/PublicLogo";
import ThemeToggle from "../components/ThemeToggle";
import PrivateFooter from "../components/Privatefooter";
import JoinUsButton from "../services/joinsUsbutton";
import { apiService } from "../services/api";
import { showSuccess } from "../services/toast";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // ✅ FIXED

  const [formData, setFormData] = useState({
    email: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPass1, setShowPass1] = useState(false);
  const [showPass2, setShowPass2] = useState(false);

  const [errors, setErrors] = useState<any>({});
  const [successMessage, setSuccessMessage] = useState("");
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: any = {};

    if (!formData.email) newErrors.email = "Email is required";

    if (!formData.newPassword || formData.newPassword.length < 6)
      newErrors.newPassword = "Password must be at least 6 characters";

    if (formData.newPassword !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({}); // clear previous errors

    try {
      const data = {
        email: formData.email,
        newPassword: formData.newPassword,
        token,
      };

      const response = await apiService?.ResetPassword(data);

      if (response?.isSuccess) {
        showSuccess("Password reset successfully. Please login.");
        setTimeout(() => navigate("/login"), 1200);
      } else {
        setErrors({
          general: response?.message || "Failed to reset password. Try again.",
        });
      }
    } catch (error: any) {
      console.error("Reset password error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo */}
              <div className="flex items-center">
                <Link to="/">
                  <Logo />
                </Link>
              </div>

              {/* Desktop Nav */}
              <nav className="hidden lg:flex space-x-6">
                <Link
                  to="/service-request"
                  className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
                >
                  Raise a Complaint
                </Link>
                <a
                  href="/#services"
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  Services
                </a>
                <a
                  href="/#features"
                  className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                >
                  Features
                </a>
                <a
                  href="/#testimonials"
                  className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                >
                  Testimonials
                </a>
                <Link
                  to="/pricing"
                  className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                >
                  Pricing
                </Link>
                <Link
                  to="/support"
                  className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                >
                  Contact
                </Link>
              </nav>

              {/* Desktop Buttons */}
              <div className="hidden lg:flex items-center space-x-4">
                <ThemeToggle />
                <Link
                  to="/"
                  className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                >
                  Home
                </Link>
                <JoinUsButton />
              </div>

              {/* Mobile menu toggle */}
              <div className="lg:hidden">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="text-gray-700 dark:text-gray-300 custom:text-custom-text"
                >
                  {mobileMenuOpen ? (
                    <X className="w-6 h-6" />
                  ) : (
                    <Menu className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-gray-800 custom:bg-custom-surface border-t border-gray-200 dark:border-gray-700 custom:border-gray-300 px-4 pt-4 pb-6 space-y-4 shadow-lg">
            <div className="flex justify-center mb-4">
              <ThemeToggle />
            </div>
            <Link
              to="/service-request"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Raise a Complaint
            </Link>
            <a
              href="/#services"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Services
            </a>
            <a
              href="/#features"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Features
            </a>
            <a
              href="/#testimonials"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Testimonials
            </a>
            <Link
              to="/pricing"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
            >
              Pricing
            </Link>
            <Link
              to="/support"
              className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
            >
              Contact
            </Link>
            <hr className="border-gray-200 dark:border-gray-700 custom:border-gray-300" />
            <Link
              to="/"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Home
            </Link>
            <JoinUsButton />
          </div>
        )}
        {/* Main */}
        <div className="flex justify-center items-center py-10 px-4">
          <div className="max-w-md w-full">
            <h2 className="text-3xl font-bold text-center text-gray-900  mb-4 dark:text-white">
              Reset Your Password
            </h2>
            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mb-8">
              Enter your email and set your new password
            </p>

            {/* Card */}
            <div className="bg-white dark:bg-gray-800 p-8 dark:text-gray-700 shadow-lg rounded-xl border border-gray-200 dark:border-gray-700">
              {successMessage && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
                  {successMessage}
                </div>
              )}

              {errors.general && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  {errors.general}
                </div>
              )}

              <form className="space-y-6" onSubmit={handleSubmit}>
                {/* Email */}
                <div>
                  <label className="block text-sm mb-2 dark:text-white">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={` w-full px-4 py-3 border rounded-lg  transition-all duration-200 ${
                      errors.email
                        ? "border-red-300 dark:border-red-400"
                        : "border-gray-300 dark:border-gray-700"
                    } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400`}
                    placeholder="Enter your registered email"
                  />
                  {errors.email && (
                    <p className="text-sm text-red-600 mt-1">{errors.email}</p>
                  )}
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm mb-2 dark:text-white">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPass1 ? "text" : "password"}
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      className={` w-full px-4 py-3 border rounded-lg  transition-all duration-200 ${
                        errors.newPassword
                          ? "border-red-300 dark:border-red-400"
                          : "border-gray-300 dark:border-gray-700"
                      } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400`}
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass1(!showPass1)}
                      className="absolute right-3 top-3"
                    >
                      {showPass1 ? (
                        <EyeOff className="w-5 h-5 text-gray-400" />
                      ) : (
                        <Eye className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.newPassword && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.newPassword}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm mb-2 dark:text-white">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPass2 ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={` w-full px-4 py-3 border rounded-lg  transition-all duration-200 ${
                        errors.confirmPassword
                          ? "border-red-300 dark:border-red-400"
                          : "border-gray-300 dark:border-gray-700"
                      } bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400`}
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass2(!showPass2)}
                      className="absolute right-3 top-3"
                    >
                      {showPass2 ? (
                        <EyeOff className="w-5 h-5 text-gray-400" />
                      ) : (
                        <Eye className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`
    w-full flex items-center justify-center gap-2
    rounded-lg py-3 text-sm font-semibold
    transition-all duration-200
    bg-blue-600 text-white
    hover:bg-blue-700
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    disabled:bg-blue-400 disabled:cursor-not-allowed
  `}
                >
                  <span>{isLoading ? "Resetting..." : "Reset Password"}</span>
                </button>

                <div className="text-center mt-4">
                  <Link
                    to="/login"
                    className="text-sm text-blue-600 hover:text-blue-500"
                  >
                    ← Back to Login
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* <PrivateFooter /> */}
    </>
  );
};

export default ResetPasswordPage;
