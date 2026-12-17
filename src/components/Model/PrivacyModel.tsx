import React from "react";

const PrivacyPolicyModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      
      {/* MODAL */}
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl">
        <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-gray-300 sm:hidden" />

        {/* HEADER */}
        <div className="flex items-center justify-between border-b bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3 text-white sm:px-6 sm:py-4">
          <h2 className="text-lg font-semibold">
            🔐 Privacy Policy
          </h2>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-white hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        {/* CONTENT */}
        <div className="space-y-4 overflow-y-auto p-4 text-sm leading-relaxed text-gray-700 sm:p-6">

          <p className="text-xs text-gray-500">
            Effective Date: <b>[Insert Date]</b>
          </p>

          <section>
            <h3 className="font-semibold text-gray-900">1. Overview</h3>
            <p>
              Flipware Technologies Pvt. Ltd. is committed to protecting your privacy and ensuring transparency in how your data is collected, used, and secured.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">2. Information We Collect</h3>

            <p className="font-medium">a. Personal Information</p>
            <ul className="list-disc ml-5">
              <li>Name, email, phone number</li>
              <li>Organization details</li>
              <li>Login credentials</li>
            </ul>

            <p className="font-medium mt-2">b. Operational Data</p>
            <ul className="list-disc ml-5">
              <li>Job details</li>
              <li>Vendor/customer records</li>
              <li>Asset & product data</li>
              <li>Reports & analytics</li>
            </ul>

            <p className="font-medium mt-2">c. Technical Data</p>
            <ul className="list-disc ml-5">
              <li>IP address</li>
              <li>Device/browser info</li>
              <li>Usage logs</li>
            </ul>

            <p className="font-medium mt-2">d. Location Data</p>
            <ul className="list-disc ml-5">
              <li>Live tracking for field technicians</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">3. How We Use Data</h3>
            <ul className="list-disc ml-5">
              <li>Provide and manage services</li>
              <li>Enable workflow automation</li>
              <li>Improve system performance</li>
              <li>Ensure security & compliance</li>
              <li>Provide customer support</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">4. Data Sharing</h3>
            <p>We DO NOT sell your data.</p>
            <ul className="list-disc ml-5">
              <li>Authorized tenant users</li>
              <li>Cloud hosting providers</li>
              <li>Payment processors</li>
              <li>Legal authorities (if required)</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">5. Data Security</h3>
            <ul className="list-disc ml-5">
              <li>Encryption (in transit & at rest)</li>
              <li>Role-based access control</li>
              <li>Identity & access management</li>
              <li>Secure APIs & authentication</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">6. Data Isolation</h3>
            <p>
              Each tenant’s data is logically separated and securely isolated, accessible only to authorized users.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">7. Data Retention</h3>
            <ul className="list-disc ml-5">
              <li>Retained while account is active</li>
              <li>As required by legal obligations</li>
              <li>Users may request deletion</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">8. User Rights</h3>
            <ul className="list-disc ml-5">
              <li>Access your data</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion</li>
              <li>Withdraw consent</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">9. Cookies & Tracking</h3>
            <p>
              Used to improve experience, analyze usage, and maintain sessions. Can be controlled via browser settings.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">10. Third-Party Services</h3>
            <p>
              Third-party services (cloud, analytics, payments) may apply their own policies.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">11. Children’s Privacy</h3>
            <p>Not intended for users under 18.</p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">12. Policy Updates</h3>
            <p>
              Updates will be posted on the platform. Continued use implies acceptance.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">13. Contact</h3>
            <p>
              📧 support@flipware.org <br />
              🌐 https://flipware.org/
            </p>
          </section>

          {/* APP CONTEXT */}
          <section className="bg-blue-50 border rounded-lg p-3">
            <h3 className="font-semibold text-blue-700">
              Ops Management System App
            </h3>
            <p className="text-xs text-gray-600">
              Comprehensive Fault Reporting & Dispatch Platform designed to manage service operations, field tracking, and workflow automation.
            </p>
          </section>

        </div>

        {/* FOOTER */}
        <div className="flex gap-3 border-t bg-gray-50 p-4 sm:justify-end">
          <button
            onClick={onClose}
            className="h-12 flex-1 rounded-2xl border px-4 font-semibold text-gray-700 hover:bg-gray-100 sm:flex-none"
          >
            Close
          </button>

          <button
            onClick={onClose}
            className="h-12 flex-1 rounded-2xl bg-indigo-600 px-4 font-semibold text-white hover:bg-indigo-700 sm:flex-none"
          >
            Accept Policy
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyModal;
