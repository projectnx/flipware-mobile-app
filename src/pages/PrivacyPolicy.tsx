// pages/PrivacyPolicy.jsx
import React, { useState } from "react";
import { ShieldCheck, Database, Lock, Cookie, Menu, X } from "lucide-react";
import JoinUsButton from "../services/joinsUsbutton";
import ThemeToggle from "../components/ThemeToggle";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Logo from "../components/PublicLogo";

const PrivacyPolicy = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const handleScrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -80; // adjust if you have fixed header
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;

      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* MAIN HEADER */}
      <header className="bg-white dark:bg-gray-800 custom:bg-custom-surface shadow-professional border-b border-gray-200 dark:border-gray-700 custom:border-gray-300 sticky top-0 z-50">
        <div className="container-responsive">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div
              className="flex items-center cursor-pointer"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth", // enables smooth scrolling
                });
              }}
            >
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
                href="#services"
                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
              >
                Services
              </a>
              <a
                href="#features"
                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
              >
                Features
              </a>
              <a
                href="#testimonials"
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
              <a
                href="/#about"
                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
              >
                About Us
              </a>
            </nav>

            {/* Desktop Buttons */}
            <div className="hidden lg:flex items-center space-x-4">
              <ThemeToggle />
              <Link
                to="/login"
                className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
              >
                Sign In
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

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-gray-800 custom:bg-custom-surface border-t border-gray-200 dark:border-gray-700 custom:border-gray-300 px-4 py-5 space-y-2 shadow-professional">
            {/* Theme */}
            <div className="flex justify-center pb-3">
              <ThemeToggle />
            </div>

            {/* Links */}
            <nav className="flex flex-col divide-y divide-gray-100 dark:divide-gray-700">
              <Link
                to="/service-request"
                className="py-3 text-gray-700 dark:text-gray-300"
              >
                Raise a Complaint
              </Link>

              <a
                href="#services"
                className="py-3 text-gray-700 dark:text-gray-300"
              >
                Services
              </a>

              <a
                href="#features"
                className="py-3 text-gray-700 dark:text-gray-300"
              >
                Features
              </a>

              <a
                href="#testimonials"
                className="py-3 text-gray-700 dark:text-gray-300"
              >
                Testimonials
              </a>

              <Link
                to="/pricing"
                className="py-3 text-gray-700 dark:text-gray-300"
              >
                Pricing
              </Link>

              <Link
                to="/support"
                className="py-3 text-gray-700 dark:text-gray-300"
              >
                Contact
              </Link>

              <a
                href="/#about"
                className="py-3 text-gray-700 dark:text-gray-300"
              >
                About Us
              </a>
            </nav>

            {/* Auth */}
            <div className="pt-4 space-y-3">
              <Link
                to="/login"
                className="block py-3 text-gray-700 dark:text-gray-300"
              >
                Sign In
              </Link>

              <JoinUsButton />
            </div>
          </div>
        )}
      </header>
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-12 px-6 shadow-lg">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-4xl font-bold mb-2">Privacy Policy</h1>
            <p className="text-blue-100 text-sm">
              Effective Date: 25 March 2026
            </p>
          </div>
        </div>

        {/* Main Layout */}
        <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="hidden md:block sticky top-20 h-fit">
            <div className="bg-white rounded-2xl shadow-md border p-4">
              <h3 className="text-sm font-semibold mb-3 text-gray-800">
                Sections
              </h3>

              <ul className="space-y-2 text-sm text-gray-600">
                {sections?.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => handleScrollTo(item.id)}
                      className="hover:text-blue-600 transition text-left w-full"
                    >
                      {item.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Content */}
          <div className="md:col-span-3 space-y-6">
            {sections?.map((section) => (
              <CardSection key={section.id} {...section} />
            ))}

            {/* Cookie Policy */}
            <div
              id="cookies"
              className="bg-white rounded-2xl p-6 shadow-md border"
            >
              <div className="flex items-center gap-2 mb-4">
                <Cookie className="text-orange-500" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Cookie Policy
                </h2>
              </div>

              <p className="text-gray-600 text-sm mb-4">
                Cookies are small files stored on your device to enhance your
                experience.
              </p>

              <ul className="list-disc ml-6 text-sm text-gray-600 space-y-2">
                <li>Essential (authentication, security)</li>
                <li>Analytics (usage insights)</li>
                <li>Functional (preferences)</li>
                <li>Security (fraud detection)</li>
                <li>Location tracking (field services)</li>
              </ul>
            </div>

            {/* Contact */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-6 shadow-lg">
              <h2 className="text-lg font-semibold mb-2">Contact Us</h2>
              <p className="text-sm text-blue-100">
                📧 contact@flipware.org <br />
                🌐 www.flipware.org
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

const CardSection = ({ id, title, content, icon: Icon }) => (
  <div
    id={id}
    className="bg-white rounded-2xl p-6 shadow-md border hover:shadow-lg transition"
  >
    <div className="flex items-center gap-2 mb-3">
      {Icon && <Icon className="text-blue-600" size={20} />}
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
    </div>

    <div className="text-sm text-gray-600 leading-relaxed">
      {typeof content === "string" ? <p>{content}</p> : content}
    </div>
  </div>
);

const sections = [
  {
    id: "overview",
    title: "Overview",
    icon: ShieldCheck,
    content:
      "Flipware Technologies Pvt. Ltd. is committed to protecting your privacy and ensuring transparency in how your data is handled.",
  },
  {
    id: "data",
    title: "Information We Collect",
    icon: Database,
    content: (
      <ul className="list-disc ml-6 space-y-2">
        <li>
          <b>Personal:</b> Name, email, phone
        </li>
        <li>
          <b>Operational:</b> Jobs, vendors, assets
        </li>
        <li>
          <b>Technical:</b> IP, logs
        </li>
        <li>
          <b>Location:</b> Technician tracking
        </li>
      </ul>
    ),
  },
  {
    id: "usage",
    title: "How We Use Data",
    icon: Database,
    content:
      "We use your data to provide services, automate workflows, improve performance, and ensure security.",
  },
  {
    id: "sharing",
    title: "Data Sharing",
    icon: Lock,
    content:
      "We do NOT sell your data. Data is only shared with authorized users, cloud providers, or legal authorities.",
  },
  {
    id: "security",
    title: "Data Security",
    icon: Lock,
    content:
      "We implement encryption, RBAC, IAM policies, and secure APIs for protection.",
  },
  {
    id: "retention",
    title: "Data Retention",
    icon: Database,
    content:
      "Data is retained only as long as necessary for operational or legal purposes.",
  },
  {
    id: "rights",
    title: "User Rights",
    icon: ShieldCheck,
    content:
      "Users can access, update, delete their data or withdraw consent anytime.",
  },
];

export default PrivacyPolicy;
