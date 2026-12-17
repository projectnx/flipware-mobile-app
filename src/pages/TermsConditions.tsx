// pages/TermsConditions.jsx
import React from "react";
import {
    FileText,
    Shield,
    Users,
    CreditCard,
    Gavel,
    Cookie,
} from "lucide-react";
import Footer from "../components/Footer";
import PublicMobileHeader from "../components/PublicMobileHeader";

const TermsConditions = () => {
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
        <div className="bg-gray-50 min-h-screen dark:bg-slate-950">
            <PublicMobileHeader title="Terms & Conditions" />
            <div className="bg-gradient-to-br from-slate-50 to-indigo-50 min-h-screen dark:from-slate-950 dark:to-slate-900">

                {/* HEADER */}
                <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-7 sm:py-12 px-4 sm:px-6 shadow-lg">
                    <div className="max-w-6xl mx-auto">
                        <h1 className="text-2xl sm:text-4xl font-bold">Terms & Conditions</h1>
                        <p className="text-indigo-100 mt-2 text-sm">
                            Flipware Operations Management Platform
                        </p>
                    </div>
                </div>

                {/* MAIN */}
                <div className="max-w-6xl mx-auto px-4 py-6 sm:py-10 grid md:grid-cols-4 gap-5 sm:gap-6">
                    {/* Mobile Section Jump */}
                    <div className="md:hidden">
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                            Jump to Section
                        </label>
                        <select
                            defaultValue=""
                            onChange={(e) => {
                                if (e.target.value) handleScrollTo(e.target.value);
                            }}
                            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 shadow-xs"
                        >
                            <option value="">Select section...</option>
                            {sections.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.title}
                                </option>
                            ))}
                        </select>
                    </div>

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