// pages/TermsConditions.jsx
import React, { useState } from "react";
import {
    FileText,
    Shield,
    Users,
    CreditCard,
    Gavel,
    Cookie,
    X,
    Menu,
} from "lucide-react";
import { Link } from "react-router-dom";
import JoinUsButton from "../services/joinsUsbutton";
import ThemeToggle from "../components/ThemeToggle";
import Logo from "../components/PublicLogo";
import Footer from "../components/Footer";

const TermsConditions = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const handleScrollTo = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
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
            <div className="bg-gradient-to-br from-slate-50 to-indigo-50 min-h-screen">

                {/* HEADER */}
                <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-12 px-6 shadow-lg">
                    <div className="max-w-6xl mx-auto">
                        <h1 className="text-4xl font-bold">Terms & Conditions</h1>
                        <p className="text-indigo-100 mt-2 text-sm">
                            Flipware Operations Management Platform
                        </p>
                    </div>
                </div>

                {/* MAIN */}
                <div className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-4 gap-6">

                    {/* SIDEBAR */}
                    <div className="hidden md:block sticky top-20 h-fit">
                        <div className="bg-white p-4 rounded-2xl shadow border">
                            <h3 className="font-semibold mb-3 text-sm">Sections</h3>

                            <ul className="space-y-2 text-sm text-gray-600">
                                {sections.map((s) => (
                                    <li key={s.id}>
                                        <button
                                            onClick={() => handleScrollTo(s.id)}
                                            className="w-full text-left hover:text-indigo-600 transition"
                                        >
                                            {s.title}
                                        </button>
                                    </li>
                                ))}

                                
                            </ul>
                        </div>
                    </div>

                    {/* CONTENT */}
                    <div className="md:col-span-3 space-y-6">

                        {sections.map((section) => (
                            <CardSection key={section.id} {...section} />
                        ))}

                       

                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

/* SECTION CARD */
const CardSection = ({ id, title, icon: Icon, content }) => (
    <div
        id={id}
        className={`p-6 rounded-2xl border transition ${id === "contact"
            ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg"
            : "bg-white shadow hover:shadow-lg"
            }`}
    >
        <div className="flex items-center gap-2 mb-3">
            {Icon && (
                <Icon
                    size={20}
                    className={id === "contact" ? "text-white" : "text-indigo-600"}
                />
            )}
            <h2 className="text-lg font-semibold">{title}</h2>
        </div>

        <div
            className={`text-sm leading-relaxed space-y-2 ${id === "contact" ? "text-indigo-100" : "text-gray-600"
                }`}
        >
            {content}
        </div>
    </div>
);

/* FULL CONTENT */
const sections = [
    {
        id: "intro",
        title: "1. Introduction",
        icon: FileText,
        content:
            "Welcome to Flipware Operations Management Platform (Flipware), a SaaS-based service platform.",
    },
    {
        id: "definitions",
        title: "2. Definitions",
        icon: FileText,
        content: (
            <ul className="list-disc ml-6">
                <li>Platform: Flipware Ops Management System</li>
                <li>Company: Flipware Technologies Pvt. Ltd.</li>
                <li>User: Individual or entity using the platform</li>
                <li>Tenant: Organization using Flipware</li>
                <li>Services: Job, Vendor, Asset, Reporting modules</li>
            </ul>
        ),
    },
    {
        id: "eligibility",
        title: "3. Eligibility",
        icon: Users,
        content: (
            <ul className="list-disc ml-6">
                <li>Must be 18+</li>
                <li>Provide accurate information</li>
                <li>Authority to represent organization</li>
            </ul>
        ),
    },
    {
        id: "account",
        title: "4. Account & Tenant Access",
        icon: Shield,
        content: (
            <ul className="list-disc ml-6">
                <li>Multi-tenant architecture</li>
                <li>Maintain credential security</li>
                <li>Responsible for account activity</li>
            </ul>
        ),
    },
    {
        id: "roles",
        title: "5. User Roles",
        icon: Users,
        content:
            "Includes Admin, Vendor, Technician, Customer roles with permissions.",
    },
    {
        id: "usage",
        title: "6. Acceptable Use",
        icon: Shield,
        content: (
            <ul className="list-disc ml-6">
                <li>No illegal activity</li>
                <li>No hacking or misuse</li>
                <li>No unauthorized access</li>
            </ul>
        ),
    },
    {
        id: "services",
        title: "7. Service Scope",
        icon: FileText,
        content:
            "Includes job management, assets, vendor onboarding, reporting, etc.",
    },
    {
        id: "ownership",
        title: "8. Data Ownership",
        icon: Shield,
        content: "Tenant owns data; Flipware acts as processor.",
    },
    {
        id: "ip",
        title: "9. Intellectual Property",
        icon: FileText,
        content:
            "All software, UI, APIs, and documentation belong to Flipware.",
    },
    {
        id: "payment",
        title: "10. Subscription & Payments",
        icon: CreditCard,
        content:
            "Subscription-based pricing. Non-payment may suspend access.",
    },
    {
        id: "availability",
        title: "11. Service Availability",
        icon: Shield,
        content: "No guarantee of uninterrupted service.",
    },
    {
        id: "thirdparty",
        title: "12. Third-party Integrations",
        icon: Shield,
        content: "Not responsible for third-party failures.",
    },
    {
        id: "liability",
        title: "13. Liability",
        icon: Gavel,
        content: "Liability limited to subscription fee.",
    },
    {
        id: "termination",
        title: "14. Termination",
        icon: Shield,
        content: "Accounts may be suspended for violations.",
    },
    {
        id: "law",
        title: "15. Governing Law",
        icon: Gavel,
        content: "Governed by Indian law.",
    },
    {
        id: "changes",
        title: "16. Changes",
        icon: FileText,
        content: "Terms may be updated anytime.",
    },
    {
  id: "Cookie Policy",
  title: "17. Cookie Policy",
  icon: Cookie,
  content: (
    <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
      <p>
        This Cookie Policy explains how Flipware uses cookies on{" "}
        <a
          href="http://flipware.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline"
        >
          http://flipware.org/
        </a>{" "}
        and associated applications.
      </p>

      <h3 className="font-semibold text-gray-800">Types of Cookies</h3>
      <ul className="list-disc ml-6 space-y-1">
        <li>Essential (authentication, login, tenant identification)</li>
        <li>Analytics (usage insights)</li>
        <li>Functional (preferences)</li>
        <li>Security (fraud prevention)</li>
        <li>Location tracking (field services)</li>
        <li>Third-party cookies (payments, cloud)</li>
      </ul>

      <h3 className="font-semibold text-gray-800">Usage</h3>
      <p>
        Cookies help maintain sessions, enable RBAC, improve performance, and
        ensure secure login.
      </p>

      <h3 className="font-semibold text-gray-800">Managing Cookies</h3>
      <p>
        You can disable cookies in browser settings. Disabling essential cookies
        may affect platform functionality.
      </p>
    </div>
  ),
},
    {
        id: "contact",
        title: "18. Contact",
        icon: FileText,
        content: (
            <div>
                <p>For any queries:</p>
                <p>
                    📧{" "}
                    <a href="mailto:contact@flipware.org" className="underline">
                        contact@flipware.org
                    </a>
                </p>
                <p>
                    🌐{" "}
                    <a href="http://flipware.org/" target="_blank" className="underline">
                        flipware.org
                    </a>
                </p>
            </div>
        ),
    },
];

export default TermsConditions;