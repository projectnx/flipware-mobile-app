import React from "react";
import { Link } from "react-router-dom";
import {
  Wrench,
  ShieldCheck,
  Clock,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import Logo from "../components/PublicLogo";

const PublicHome = () => {
  return (
    <div className="lg:hidden min-h-screen bg-[#f8fafc] dark:bg-[#020617]">
      {/* ================= HEADER ================= */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-5 py-2 flex items-center justify-between">
        {/* Left */}
        <div>
          <Logo />
        </div>

        {/* Right */}
        <Link
          to="/login"
          className="flex items-center gap-1 px-4 py-1.5 rounded-full
   
  bg-gradient-to-r from-blue-600 to-indigo-600
  hover:from-blue-700 hover:to-indigo-700
  text-white font-semibold
  shadow-lg shadow-blue-500/20
  transition-all duration-300
  active:scale-[0.98]
  disabled:opacity-50"
        >
          Login
          <span className="text-base">→</span>
        </Link>
      </div>

      {/* ================= HERO ================= */}
      <section className="px-5 pt-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white leading-snug">
          One Platform to Manage
          <span className="block text-indigo-600 mt-1">
            All Service Operations
          </span>
        </h2>

        <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
          Raise service requests, assign verified vendors, track work status and
          manage operations seamlessly — all from one powerful platform.
        </p>

        <Link
          to="/service-request"
          className="mt-6 inline-flex items-center justify-center w-full bg-gradient-to-r from-blue-600 to-indigo-600
  hover:from-blue-700 hover:to-indigo-700
  text-white 
   shadow-blue-500/20
   py-4 rounded-xl font-semibold shadow hover:bg-indigo-700 transition"
        >
          Get Started
          <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </section>

      {/* ================= SERVICES ================= */}
      <section className="px-5 mt-10">
        <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">
          What You Can Do
        </h3>

        <div className="space-y-4">
          <Feature
            icon={<Wrench />}
            title="Raise Service Requests"
            desc="Create service tickets in seconds for maintenance, repair or operations."
          />
          <Feature
            icon={<ShieldCheck />}
            title="Verified Vendors"
            desc="Get access to background-verified and rated service partners."
          />
          <Feature
            icon={<Clock />}
            title="Fast Turnaround"
            desc="Quick assignment, SLA tracking and faster resolution."
          />
          <Feature
            icon={<CheckCircle />}
            title="Real-Time Tracking"
            desc="Track request status, updates and completion live."
          />
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="px-5 mt-12">
        <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">
          How It Works
        </h3>

  <div className="mt-6 space-y-1">
  <StepTimeline
    step="1"
    title="Create Service Request"
    desc="Submit your requirement with details."
  />

  <StepTimeline
    step="2"
    title="Vendor Assignment"
    desc="Verified vendor is assigned automatically."
  />

  <StepTimeline
    step="3"
    title="Track Progress"
    desc="Monitor job updates in real time."
  />

  <StepTimeline
    step="4"
    title="Job Completion"
    desc="Request closed after successful service."
    last 
  />
</div>

      </section>

{/* ================= MODERN ABOUT ================= */}
<section className="px-5 mt-14">
  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-4">
          About Flipware
        </h3>
  <div className="rounded-3xl p-[1px] bg-gradient-to-r from-blue-600/40 to-indigo-600/40">
    <div className="bg-white dark:bg-[#020617] rounded-3xl p-5">

      {/* Badge */}
      {/* <div className="inline-flex items-center px-3 py-1 rounded-full
        bg-indigo-50 dark:bg-indigo-900/30
        text-indigo-600 dark:text-indigo-400
        text-[11px] font-semibold mb-3">
        About Flipware
      </div> */}

      {/* Heading */}
      <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
        Built for Governance  
        <span className="block text-indigo-600">
          Designed for Control
        </span>
      </h3>

      {/* Description */}
      <p className="text-[13px] text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">
        Flipware is a South Africa–based, FinTech-enabled governance platform that
        brings transparency, accountability, and structure to operational and
        financial workflows.
      </p>

      {/* Feature highlights */}
      <div className="mt-5 space-y-4">

        <div className="flex gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/10
            flex items-center justify-center text-indigo-600 font-bold">
            ✓
          </div>
          <p className="text-[13px] text-gray-600 dark:text-gray-400 leading-snug">
            Digitises the full work lifecycle — from fault reporting to approval
            and payment readiness.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/10
            flex items-center justify-center text-indigo-600 font-bold">
            ✓
          </div>
          <p className="text-[13px] text-gray-600 dark:text-gray-400 leading-snug">
            Acts as an upstream governance and authorisation layer with complete
            audit visibility.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/10
            flex items-center justify-center text-indigo-600 font-bold">
            ✓
          </div>
          <p className="text-[13px] text-gray-600 dark:text-gray-400 leading-snug">
            Integrates with licensed payment processors without holding or
            settling funds.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/10
            flex items-center justify-center text-indigo-600 font-bold">
            ✓
          </div>
          <p className="text-[13px] text-gray-600 dark:text-gray-400 leading-snug">
            Ideal for municipalities, insurers, utilities, and enterprises.
          </p>
        </div>

      </div>
    </div>
  </div>
</section>



      {/* ================= CTA ================= */}
      <section className="px-5 mt-12 pb-10">
        <div
          className=" 
  bg-gradient-to-r from-blue-600 to-indigo-600
  hover:from-blue-700 hover:to-indigo-700
   font-semibold
   shadow-blue-500/20
  transition-all duration-300
  active:scale-[0.98]
  disabled:opacity-50 rounded-3xl p-6 text-white shadow-xl"
        >
          <h3 className="text-lg font-semibold">
            Ready to simplify your operations?
          </h3>

          <p className="text-sm text-indigo-100 mt-2">
            Join businesses using our platform to manage service operations
            smarter and faster.
          </p>

          <div className="mt-5 space-y-3">
            <Link
              to="/customer-application"
              className="block text-center bg-white text-indigo-700 py-3 rounded-xl font-semibold"
            >
              Register as Customer
            </Link>

            <Link
              to="/vendor-application"
              className="block text-center border border-white/40 py-3 rounded-xl font-semibold"
            >
              Register as Vendor
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ================= COMPONENTS ================= */

const Feature = ({ icon, title, desc }) => (
  <div className="flex gap-4 bg-white dark:bg-gray-900 p-4 rounded-2xl
  border border-gray-100 dark:border-gray-800 shadow-sm">

    {/* Icon Box */}
    <div
      className="w-11 h-11 rounded-xl
      bg-gradient-to-br from-blue-600 to-indigo-600
      flex items-center justify-center
      shrink-0"
    >
      {React.cloneElement(icon, {
        className: "w-5 h-5 text-white",
      })}
    </div>

    {/* Content */}
    <div>
      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
        {title}
      </h4>
      <p className="text-xs text-gray-500 mt-1">
        {desc}
      </p>
    </div>

  </div>
);


const StepTimeline = ({ step, title, desc, last }) => (
  <div className="flex gap-4 relative">

    {/* Left timeline */}
    <div className="flex flex-col items-center">
      <div className="w-9 h-9 rounded-full bg-indigo-600 text-white
        flex items-center justify-center text-sm font-bold z-10">
        {step}
      </div>

      {!last && (
        <div className="w-[2px] flex-1 bg-indigo-200 mt-1" />
      )}
    </div>

    {/* Content */}
    <div className="pb-6">
      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
        {title}
      </h4>
      <p className="text-xs text-gray-500 mt-1 max-w-xs">
        {desc}
      </p>
    </div>

  </div>
);



export default PublicHome;
