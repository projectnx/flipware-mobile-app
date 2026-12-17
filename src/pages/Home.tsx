import React from "react";
import { Link } from "react-router-dom";
import {
  Wrench,
  ShieldCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
  Building2,
  Briefcase,
  CreditCard,
  Headphones,
  BookOpen,
  HelpCircle,
  Info,
  Sun,
  Moon,
  Sparkles,
  LogIn,
} from "lucide-react";
import Logo from "../components/PublicLogo";
import { useTheme } from "../contexts/ThemeContext";

const quickActions = [
  {
    to: "/service-request",
    title: "Service Request",
    subtitle: "Log fault or job",
    icon: Wrench,
    accent: "bg-blue-500/12 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300",
  },
  {
    to: "/customer-application",
    title: "Customer Apply",
    subtitle: "Enterprise onboarding",
    icon: Building2,
    accent: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  {
    to: "/vendor-application",
    title: "Vendor Partner",
    subtitle: "Join field network",
    icon: Briefcase,
    accent: "bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300",
  },
  {
    to: "/pricing",
    title: "Plans & Pricing",
    subtitle: "Cloud & Enterprise",
    icon: CreditCard,
    accent: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300",
  },
];

const highlights = [
  {
    icon: Wrench,
    title: "Instant Ticket Dispatch",
    desc: "Raise service requests with GPS pinning and priority tagging in seconds.",
    badge: "Dispatch",
  },
  {
    icon: ShieldCheck,
    title: "Verified Vendors",
    desc: "Work with vetted, rated contractors and track every compliance check.",
    badge: "Trusted",
  },
  {
    icon: Clock,
    title: "SLA & Turnaround",
    desc: "Automated SLA timers, escalation rules, and live response visibility.",
    badge: "SLA Live",
  },
  {
    icon: CheckCircle2,
    title: "Proof & Closure",
    desc: "Capture before/after photos, digital sign-offs, and completion PDFs.",
    badge: "Verified",
  },
];

const workflowSteps = [
  { step: "01", title: "Raise Ticket", desc: "Submit issue & location" },
  { step: "02", title: "Auto Assign", desc: "Verified vendor matched" },
  { step: "03", title: "Track Live", desc: "Real-time field updates" },
  { step: "04", title: "Sign & Close", desc: "Photo proof & invoice" },
];

const infoLinks = [
  { to: "/support", label: "Support", icon: Headphones },
  { to: "/corporate-faq", label: "FAQs", icon: HelpCircle },
  { to: "/user-menual", label: "Manual", icon: BookOpen },
  { to: "/about", label: "About", icon: Info },
];

const PublicHome = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="min-h-[100dvh] bg-[#f4f7fc] pb-[max(2rem,env(safe-area-inset-bottom))] text-slate-900 dark:bg-[#020617] dark:text-white">
      {/* ================= NATIVE APP TOP BAR ================= */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 px-4 py-2.5 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
          <Logo className="h-10 w-32 object-contain" />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle theme"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/login"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-4 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition active:scale-95"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-lg space-y-6 px-4 pt-4">
        {/* ================= MOBILE HERO CARD ================= */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-blue-600 via-indigo-600 to-slate-900 p-5 text-white shadow-[0_18px_40px_rgba(37,99,235,0.28)]">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-cyan-400/20 blur-2xl" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-blue-50 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Flipware Ops Mobile
            </span>

            <h1 className="mt-3 text-[24px] font-extrabold leading-[1.2] tracking-tight">
              Control All Field & Service Operations
            </h1>

            <p className="mt-2 text-xs leading-relaxed text-blue-100/90">
              Raise service tickets, assign vetted vendors, monitor SLAs, and approve work — right from your phone.
            </p>

            {/* Primary Mobile CTA Pair */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-white px-3 text-xs font-bold text-blue-700 shadow-sm transition active:scale-[0.98]"
              >
                Workspace Login
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/service-request"
                className="flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-white/30 bg-white/10 px-3 text-xs font-semibold text-white backdrop-blur transition active:scale-[0.98]"
              >
                New Request
              </Link>
            </div>

            {/* Compact Capability Pills */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Live GPS", "SLA Alerts", "Digital Sign-Off"].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-black/20 px-2.5 py-1 text-[10px] font-medium text-blue-50"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 2x2 QUICK ACTION LAUNCHER ================= */}
        <section>
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Quick Actions
            </h2>

          </div>

          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex flex-col justify-between rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.04)] transition active:scale-[0.97] dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${item.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                  </div>
                  <div className="mt-3.5">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {item.subtitle}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ================= SWIPEABLE HIGHLIGHTS CAROUSEL ================= */}
        <section>
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Platform Capabilities
            </h2>

          </div>

          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
            {highlights.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="w-[74%] max-w-[260px] shrink-0 snap-start rounded-[24px] border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= COMPACT 4-STEP WORKFLOW GRID ================= */}
        <section className="rounded-[24px] border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            How Ops Flows
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {workflowSteps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-950/80"
              >
                <span className="inline-block rounded-lg bg-blue-600/10 px-2 py-0.5 text-[10px] font-extrabold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                  STEP {s.step}
                </span>
                <p className="mt-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  {s.title}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ================= GOVERNANCE TRUST SUMMARY ================= */}
        <section className="rounded-[24px] border border-indigo-200/70 bg-gradient-to-br from-indigo-50/80 to-blue-50/70 p-4 dark:border-indigo-900/50 dark:from-slate-900 dark:to-indigo-950/40">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Built for Governance & Audit Control
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                FinTech-ready operational oversight for municipalities, utilities, insurers & enterprises with full audit trails.
              </p>
            </div>
          </div>
        </section>

        {/* ================= SUPPORT & RESOURCES DOCK ================= */}
        <section>
          <h2 className="mb-2.5 px-0.5 text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            Help & Information
          </h2>
          <div className="grid grid-cols-4 gap-2">
            {infoLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white py-3 text-center transition active:scale-95 dark:border-slate-800 dark:bg-slate-900"
                >
                  <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ================= COMPACT NATIVE FOOTER STRIP ================= */}
        <footer className="flex flex-col items-center gap-1 pt-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
          <div className="flex items-center gap-3">
            <Link to="/privacy-policy" className="hover:text-blue-600 dark:hover:text-blue-400">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link to="/terms-conditions" className="hover:text-blue-600 dark:hover:text-blue-400">
              Terms of Use
            </Link>
          </div>
          <p>© 2026 Flipware Ops • Augsta Infosystems</p>
        </footer>
      </div>
    </div>
  );
};

export default PublicHome;
