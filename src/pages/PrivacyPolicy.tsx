// pages/PrivacyPolicy.jsx
import React from "react";
import { ShieldCheck, Database, Lock, Cookie } from "lucide-react";
import Footer from "../components/Footer";
import PublicMobileHeader from "../components/PublicMobileHeader";

const PrivacyPolicy = () => {
  const handleScrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -80; // adjust if you have fixed header
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;

      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };
  return (
    <div className="bg-gray-50 min-h-screen dark:bg-slate-950">
      <PublicMobileHeader title="Privacy Policy" />
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen dark:from-slate-950 dark:to-slate-900">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-7 sm:py-12 px-4 sm:px-6 shadow-lg">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl sm:text-4xl font-bold mb-1.5 sm:mb-2">Privacy Policy</h1>
            <p className="text-blue-100 text-sm">
              Effective Date: 25 March 2026
            </p>
          </div>
        </div>

        {/* Main Layout */}
        <div className="max-w-6xl mx-auto px-4 py-6 sm:py-10 grid grid-cols-1 md:grid-cols-4 gap-5 sm:gap-6">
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
              {sections?.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>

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
