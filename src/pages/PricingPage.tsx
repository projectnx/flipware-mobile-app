import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import PublicMobileHeader from "../components/PublicMobileHeader";
import Footer from "../components/Footer";

export default function Pricing() {
  return (
     <div className="min-h-screen bg-white dark:bg-slate-950">
      <PublicMobileHeader title="Pricing & Plans" />
      {/* HERO SECTION */}
      <section
        id="pricing-hero"
        className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-950 py-8 sm:py-16"
      >
        <div className="container-responsive text-center">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-3">
            Flexible Pricing for Every Business
            <span className="block text-blue-600 dark:text-blue-400">
              Flipware Ops Management
            </span>
          </h1>
          <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto px-2">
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

              <div className="mt-auto pt-6 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                <button className="btn-primary flex-1 py-2.5 sm:py-3 text-base sm:text-lg">
                  Start Free Trial
                </button>
                <button className="btn-secondary flex-1 py-2.5 sm:py-3 text-base sm:text-lg">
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

              <div className="mt-auto pt-6 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                <button className="btn-primary flex-1 py-2.5 sm:py-3 text-base sm:text-lg">
                  Request Quote
                </button>
                <button className="btn-secondary flex-1 py-2.5 sm:py-3 text-base sm:text-lg">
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

              <div className="mt-auto pt-6 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                <button className="btn-primary flex-1 py-2.5 sm:py-3 text-base sm:text-lg">
                  Contact Sales
                </button>
                <button className="btn-secondary flex-1 py-2.5 sm:py-3 text-base sm:text-lg">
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
<section className="py-10 sm:py-16 bg-white dark:bg-gray-950">
  <div className="container-responsive">
    {/* Header */}
    <div className="text-center mb-8 sm:mb-16">
      <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white">
        Compare All Plans
      </h2>
      <p className="text-gray-500 dark:text-gray-400 mt-2 sm:mt-3 text-sm sm:text-lg">
        Choose the deployment model that fits your scale, compliance, and performance needs.
      </p>
    </div>

    {/* Mobile Cards View */}
    <div className="grid grid-cols-1 gap-3 md:hidden">
      {[
        { label: "Tenancy", standard: "Multi-tenant", dedicated: "Single-tenant", onprem: "Your infra" },
        { label: "Support", standard: "Business hours", dedicated: "Priority 24×5", onprem: "Optional SLA" },
        { label: "Backups", standard: "Monthly", dedicated: "Daily", onprem: "Customer-managed" },
        { label: "Data Residency", standard: "Flipware Cloud", dedicated: "Regional Cloud", onprem: "On-site" },
        { label: "Customisation", standard: "Limited", dedicated: "High", onprem: "Full" },
        { label: "Integrations", standard: "5", dedicated: "25+", onprem: "Unlimited" },
      ].map((row) => (
        <div
          key={row.label}
          className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900 p-4 space-y-2.5"
        >
          <p className="text-sm font-bold text-gray-900 dark:text-white">{row.label}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl bg-white dark:bg-gray-800 p-2 border border-gray-100 dark:border-gray-700">
              <span className="block text-[10px] text-gray-500 dark:text-gray-400">Standard</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">{row.standard}</span>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-900/30 p-2 border border-blue-200 dark:border-blue-700">
              <span className="block text-[10px] text-blue-600 dark:text-blue-300">Dedicated</span>
              <span className="font-bold text-blue-700 dark:text-blue-200">{row.dedicated}</span>
            </div>
            <div className="rounded-xl bg-white dark:bg-gray-800 p-2 border border-gray-100 dark:border-gray-700">
              <span className="block text-[10px] text-gray-500 dark:text-gray-400">On-Prem</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">{row.onprem}</span>
            </div>
          </div>
        </div>
      ))}
    </div>

    {/* Desktop Table Wrapper */}
    <div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-200 dark:border-gray-700 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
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
      <section className="py-8 sm:py-16 bg-blue-600">
        <div className="container-responsive text-center">
          <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3">
            Want to Discuss Enterprise Pricing?
          </h2>
          <p className="text-sm sm:text-lg text-blue-100 mb-6 max-w-2xl mx-auto">
            Our experts will help you choose the right deployment and customize pricing.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/support" className="bg-white text-blue-600 px-6 py-3.5 rounded-2xl text-sm sm:text-base font-semibold hover:bg-gray-100">
              Contact Support
            </Link>
            <Link to="/login" className="border-2 border-white text-white px-6 py-3.5 rounded-2xl text-sm sm:text-base font-semibold hover:bg-blue-800">
              Start Now
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
