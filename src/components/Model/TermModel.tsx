import React from "react";

const TermsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      
      {/* MODAL BOX */}
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl">
        <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-gray-300 sm:hidden" />

        {/* HEADER */}
        <div className="flex items-center justify-between border-b bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-white sm:px-6 sm:py-4">
          <h2 className="text-lg font-semibold">
            📄 Terms & Conditions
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

          <section>
            <h3 className="font-semibold text-gray-900">1. Introduction</h3>
            <p>
              Welcome to <b>Flipware Operations Management Platform</b> (“Flipware”), a SaaS-based service management platform.
              By using <b>https://flipware.org/</b>, you agree to these Terms.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">2. Definitions</h3>
            <ul className="list-disc ml-5">
              <li><b>Platform:</b> Flipware Ops Management System</li>
              <li><b>Company:</b> Flipware Technologies Pvt. Ltd.</li>
              <li><b>User:</b> Individual accessing platform</li>
              <li><b>Tenant:</b> Organization environment</li>
              <li><b>Services:</b> Job, Vendor, Asset, Reporting modules</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">3. Eligibility</h3>
            <ul className="list-disc ml-5">
              <li>Must be 18+</li>
              <li>Authorized to represent organization</li>
              <li>Provide valid information</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">4. Account & Tenant Access</h3>
            <p>
              Flipware follows multi-tenant architecture. Users must select correct tenant and maintain credentials securely.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">5. Roles & Responsibilities</h3>
            <p>Supported roles include:</p>
            <ul className="list-disc ml-5">
              <li>Super Admin</li>
              <li>Vendor</li>
              <li>Branch Manager</li>
              <li>Field Technician</li>
              <li>Customer</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">6. Acceptable Use</h3>
            <ul className="list-disc ml-5">
              <li>No illegal activities</li>
              <li>No malicious uploads</li>
              <li>No unauthorized access</li>
              <li>No misuse of platform features</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">7. Service Scope</h3>
            <p>
              Includes Job Management, Vendor onboarding, Asset tracking, Scheduling, Reporting, etc.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">8. Data Ownership</h3>
            <p>
              Tenant owns data. Flipware acts as data processor.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">9. Intellectual Property</h3>
            <p>
              All software, UI, APIs belong to Flipware Technologies Pvt. Ltd.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">10. Subscription</h3>
            <p>
              Services may be subscription-based. Non-payment may suspend access.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">11. Availability</h3>
            <p>
              Service uptime is not guaranteed due to maintenance or dependencies.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">12. Third-Party</h3>
            <p>
              Flipware may integrate with external services. We are not liable for failures.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">13. Liability</h3>
            <p>
              Liability limited to subscription fees. No indirect damages covered.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">14. Termination</h3>
            <p>
              Accounts may be suspended for violations. Users can terminate anytime.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">15. Governing Law</h3>
            <p>
              Governed by laws of India.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">16. Updates</h3>
            <p>
              Terms may change anytime. Continued use means acceptance.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-900">17. Contact</h3>
            <p>
              📧 support@flipware.org <br />
              🌐 https://flipware.org/
            </p>
          </section>

        </div>

        {/* FOOTER */}
        <div className="flex gap-3 border-t bg-gray-50 p-4 sm:justify-end">
          <button
            onClick={onClose}
            className="h-12 flex-1 rounded-2xl border px-4 font-semibold text-gray-700 hover:bg-gray-100 sm:flex-none"
          >
            Cancel
          </button>

          <button
            onClick={onClose}
            className="h-12 flex-1 rounded-2xl bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 sm:flex-none"
          >
            I Agree
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
