import { Check, ArrowRight, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import JoinUsButton from "../services/joinsUsbutton";
import ThemeToggle from "../components/ThemeToggle";
import Logo from "../components/PublicLogo";
import { useState } from "react";

export default function Pricing() {
      const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    
  return (
     <div className="min-h-screen bg-white">
     <header className="bg-white dark:bg-gray-800 custom:bg-custom-surface shadow-professional border-b border-gray-200 dark:border-gray-700 custom:border-gray-300 sticky top-0 z-50">
        <div className="container-responsive">
          <div className="flex justify-between items-center h-16">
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
          <div className="lg:hidden bg-white dark:bg-gray-800 custom:bg-custom-surface border-t border-gray-200 dark:border-gray-700 custom:border-gray-300 px-4 pt-4 pb-6 space-y-4 shadow-professional">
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
              href="#services"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Services
            </a>
            <a
              href="#features"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Features
            </a>
            <a
              href="#testimonials"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Testimonials
            </a>
             <Link
              to="/pricing"
              className=" block text-gray-700  dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
            >
              Pricing
            </Link>
            <Link
              to="/support"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Contact
            </Link>

           
            <hr className="border-gray-200 dark:border-gray-700 custom:border-gray-300" />
            <Link
              to="/login"
              className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
            >
              Sign In
            </Link>
            <JoinUsButton />
          </div>
        )}
      </header>
      {/* HERO SECTION — same style as homepage */}
      <section
        id="pricing-hero"
        className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-900 py-20"
      >
        <div className="container-responsive text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-4">
            Flexible Pricing for Every Business
            <span className="block text-blue-600 dark:text-blue-400">
              Flipware Ops Management
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto px-4">
            Choose a deployment model that matches your security, compliance,
            and performance needs.
          </p>
        </div>
      </section>

      {/* PRICING CARDS */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="container-responsive">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Standard */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 flex flex-col">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Standard
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Shared SaaS Cloud • Quick Start
              </p>

              <div className="mt-6">
                <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                  ZAR 2,200
                </span>
                <span className="text-gray-500 text-sm"> /mo*</span>
              </div>

              <ul className="mt-6 space-y-3 text-gray-700 dark:text-gray-300">
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" /> Multi-tenant cloud
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" /> Core Ops modules
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" /> Monthly backups
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" /> Business hours support
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" /> Up to 5 integrations
                </li>
              </ul>

              <div className="mt-auto pt-6 flex gap-3">
                <button className="btn-primary flex-1 py-3 text-lg">
                  Start Free Trial
                </button>
                <button className="btn-secondary flex-1 py-3 text-lg">
                  Compare
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-3">*Billed annually</p>
            </div>

            {/* Dedicated */}
            <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl border-2 border-blue-600 p-8 flex flex-col">
              <span className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                Popular
              </span>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Dedicated
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Private Cloud • Enhanced SLA
              </p>

              <div className="mt-6">
                <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                  ZAR 11,000
                </span>
                <span className="text-gray-500 text-sm"> /mo</span>
              </div>

              <ul className="mt-6 space-y-3 text-gray-700 dark:text-gray-300">
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Single-tenant infra</li>
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Advanced modules</li>
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Daily backups</li>
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Priority 24×5 support</li>
                <li className="flex items-center gap-2"><Check className="text-green-500"/> 25+ integrations</li>
              </ul>

              <div className="mt-auto pt-6 flex gap-3">
                <button className="btn-primary flex-1 py-3 text-lg">
                  Request Quote
                </button>
                <button className="btn-secondary flex-1 py-3 text-lg">
                  Architecture
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-3">
                Custom SLAs available
              </p>
            </div>

            {/* On-Premise */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 flex flex-col">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                On-Premise
              </h3>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Deploy Behind Your Firewall
              </p>

              <div className="mt-6">
                <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                  Custom
                </span>
                <span className="text-gray-500 text-sm"> / perpetual</span>
              </div>

              <ul className="mt-6 space-y-3 text-gray-700 dark:text-gray-300">
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Full data ownership</li>
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Offline deployment</li>
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Integration toolkit</li>
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Enterprise connectors</li>
                <li className="flex items-center gap-2"><Check className="text-green-500"/> Optional support</li>
              </ul>

              <div className="mt-auto pt-6 flex gap-3">
                <button className="btn-primary flex-1 py-3 text-lg">
                  Contact Sales
                </button>
                <button className="btn-secondary flex-1 py-3 text-lg">
                  Download Spec
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-3">One-time license + AMC</p>
            </div>
          </div>
        </div>
      </section>
{/* Feature Comparison */}
{/* Enhanced Feature Comparison */}
<section className=" bg-white dark:bg-gray-950">
  <div className="container-responsive">
    {/* Header */}
    <div className="text-center mb-16">
      <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
        Compare All Plans
      </h2>
      <p className="text-gray-500 dark:text-gray-400 mt-3 text-lg">
        Choose the deployment model that fits your scale, compliance, and performance needs.
      </p>
    </div>

    {/* Table Wrapper */}
    <div className="overflow-x-auto rounded-3xl border border-gray-200 dark:border-gray-700 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
      <table className="w-full border-collapse text-left">
        {/* Header Row */}
        <thead>
          <tr className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 text-gray-700 dark:text-gray-300">
            <th className="p-5 text-lg font-semibold">Feature</th>

            <th className="p-5 text-center text-lg font-semibold">
              Standard
            </th>

            {/* Highlighted column */}
            <th className="p-5 text-center text-lg font-semibold bg-blue-50 dark:bg-blue-900/30">
              <div className="flex items-center justify-center gap-2">
                <span>Dedicated</span>
                <span className="px-3 py-1 text-xs font-bold bg-blue-600 text-white rounded-full">
                  Popular
                </span>
              </div>
            </th>

            <th className="p-5 text-center text-lg font-semibold">
              On-Premise
            </th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-gray-900 dark:text-gray-200">

          {/* Tenancy */}
          <tr className="hover:bg-gray-50 dark:hover:bg-gray-900/30 transition">
            <td className="p-5 font-medium">Tenancy</td>
            <td className="p-5 text-center">Multi-tenant</td>
            <td className="p-5 text-center font-semibold text-blue-600 dark:text-blue-400">Single-tenant</td>
            <td className="p-5 text-center">Your infra</td>
          </tr>

          {/* Support */}
          <tr className="hover:bg-gray-50 dark:hover:bg-gray-900/30 transition">
            <td className="p-5 font-medium">Support</td>
            <td className="p-5 text-center">Business hours</td>
            <td className="p-5 text-center font-semibold text-blue-600 dark:text-blue-400">Priority 24×5</td>
            <td className="p-5 text-center">Optional SLA</td>
          </tr>

          {/* Backups */}
          <tr className="hover:bg-gray-50 dark:hover:bg-gray-900/30 transition">
            <td className="p-5 font-medium">Backups</td>
            <td className="p-5 text-center">Monthly</td>
            <td className="p-5 text-center font-semibold text-blue-600 dark:text-blue-400">Daily</td>
            <td className="p-5 text-center">Customer-managed</td>
          </tr>

          {/* Data residency */}
          <tr className="hover:bg-gray-50 dark:hover:bg-gray-900/30 transition">
            <td className="p-5 font-medium">Data Residency</td>
            <td className="p-5 text-center">Flipware Cloud</td>
            <td className="p-5 text-center">Regional Cloud</td>
            <td className="p-5 text-center">On-site</td>
          </tr>

          {/* Customisation */}
          <tr className="hover:bg-gray-50 dark:hover:bg-gray-900/30 transition">
            <td className="p-5 font-medium">Customisation</td>
            <td className="p-5 text-center">Limited</td>
            <td className="p-5 text-center font-semibold text-blue-600 dark:text-blue-400">High</td>
            <td className="p-5 text-center">Full</td>
          </tr>

          {/* Integrations */}
          <tr className="hover:bg-gray-50 dark:hover:bg-gray-900/30 transition">
            <td className="p-5 font-medium">Integrations</td>
            <td className="p-5 text-center">5</td>
            <td className="p-5 text-center font-semibold text-blue-600 dark:text-blue-400">25+</td>
            <td className="p-5 text-center">Unlimited</td>
          </tr>

        </tbody>
      </table>
    </div>
  </div>
</section>


      {/* CTA — Same as homepage */}
      <section className="py-20 bg-blue-600">
        <div className="container-responsive text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Want to Discuss Enterprise Pricing?
          </h2>
          <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
            Our experts will help you choose the right deployment and customize pricing.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/support" className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-medium hover:bg-gray-100">
              Contact Support
            </Link>
            <Link to="/login" className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg hover:bg-blue-800">
              Start Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
