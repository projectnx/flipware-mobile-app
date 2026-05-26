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
    <div className="min-h-screen bg-[#f5f7fb] pb-6 text-gray-900 dark:bg-[#020617] dark:text-white">
      {/* ================= HEADER ================= */}
      <div className="sticky top-0 z-20 bg-gradient-to-b from-blue-50/95 to-[#f5f7fb]/90 px-4 pb-3 pt-3 backdrop-blur dark:from-slate-950 dark:to-[#020617]">
          <div className="mx-auto flex min-h-[62px] max-w-lg items-center justify-between rounded-[22px] border border-white bg-white px-3.5 shadow-[0_10px_30px_rgba(37,99,235,0.12)] dark:border-slate-800 dark:bg-slate-950">
            <Logo className="h-12 w-36 object-contain" />

            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition active:scale-[0.98]"
            >
              Login
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

      {/* ================= HERO ================= */}
      <section className="mx-auto max-w-lg px-5 pt-5">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
          <ShieldCheck className="h-4 w-4" />
          Smart service management
        </div>
        <h2 className="text-[30px] font-bold leading-[1.15] tracking-tight text-gray-950 dark:text-white">
          One Platform to Manage
          <span className="mt-1 block text-indigo-600">
            All Service Operations
          </span>
        </h2>

        <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-gray-400">
          Raise service requests, assign verified vendors, track work status and
          manage operations seamlessly — all from one powerful platform.
        </p>

        <Link
          to="/service-request"
          className="mt-7 inline-flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 font-semibold text-white shadow-lg shadow-blue-500/20 transition active:scale-[0.98]"
        >
          Get Started
          <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </section>

      {/* ================= SERVICES ================= */}
      <section className="mx-auto mt-10 max-w-lg px-5">
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-gray-500">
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
      <section className="mx-auto mt-12 max-w-lg px-5">
        <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-gray-500">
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
<section className="mx-auto mt-14 max-w-lg px-5">
  <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-gray-500">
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
      <section className="mx-auto mt-12 max-w-lg px-5 pb-10">
        <div
          className=" 
  bg-gradient-to-r from-blue-600 to-indigo-600
  hover:from-blue-700 hover:to-indigo-700
   font-semibold
   shadow-blue-500/20
  transition-all duration-300
  active:scale-[0.98]
  disabled:opacity-50 rounded-[28px] p-6 text-white shadow-xl"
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
              className="flex h-12 items-center justify-center rounded-2xl bg-white px-4 text-center font-semibold text-indigo-700"
            >
              Register as Customer
            </Link>

            <Link
              to="/vendor-application"
              className="flex h-12 items-center justify-center rounded-2xl border border-white/40 px-4 text-center font-semibold"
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
  <div className="flex gap-4 rounded-[22px] border border-white bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.05)] dark:border-gray-800 dark:bg-gray-900">

    {/* Icon Box */}
    <div
      className="w-12 h-12 rounded-2xl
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
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white shadow-md shadow-indigo-600/20 z-10">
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
