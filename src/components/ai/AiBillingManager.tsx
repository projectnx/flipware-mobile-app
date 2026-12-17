import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Wallet,
  Coins,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Layers,
  Activity,
  FileText,
  Plus,
  Loader2,
  ShieldCheck,
  Zap,
  ArrowRight,
  Ban,
  Check,
} from "lucide-react";
import { apiService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { showError, showSuccess } from "../../services/toast";
import type {
  AiPlan,
  AiSubscription,
  AiWallet,
  AiLedgerEntry,
  AiBillingUsageEntry,
  AiRateCard,
} from "../../types/aiBilling";

interface AiBillingManagerProps {
  isModal?: boolean;
  onClose?: () => void;
  initialTab?: "plans" | "wallet" | "usage" | "admin";
}

export const generateIdempotencyKey = (prefix: string = "ai") => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

export const AiBillingManager: React.FC<AiBillingManagerProps> = ({
  isModal = false,
  onClose,
  initialTab = "plans",
}) => {
  const { user } = useAuth();
  const isSuperAdmin = user?.userRoleName === "SuperAdmin" || user?.role === "SuperAdmin";
  const isTenantAdmin = user?.userRoleName === "TenantAdmin" || user?.role === "TenantAdmin";

  const defaultTab = isSuperAdmin && (initialTab === "wallet" || initialTab === "usage") ? "plans" : initialTab;
  const [activeTab, setActiveTab] = useState<"plans" | "wallet" | "usage" | "admin">(defaultTab);

  // Data states
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<AiPlan[]>([]);
  const [subscription, setSubscription] = useState<AiSubscription | null>(null);
  const [wallet, setWallet] = useState<AiWallet | null>(null);
  const [ledger, setLedger] = useState<AiLedgerEntry[]>([]);
  const [usage, setUsage] = useState<AiBillingUsageEntry[]>([]);

  // Action states
  const [subscribingPlanId, setSubscribingPlanId] = useState<number | null>(null);
  const [cancellingSub, setCancellingSub] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState<number>(250);
  const [toppingUp, setToppingUp] = useState(false);

  // Admin states (SuperAdmin)
  const [newPlan, setNewPlan] = useState<Partial<AiPlan>>({
    code: "PRO",
    name: "Professional AI",
    basePrice: 999,
    includedCredits: 350,
    durationDays: 30,
    monthlyRequestLimit: 2500,
    maxRequestsPerMinute: 30,
    maxInputTokens: 32000,
    maxOutputTokens: 2000,
    isPrepaidOnly: false,
    isActive: true,
  });
  const [creatingPlan, setCreatingPlan] = useState(false);

  const [newRateCard, setNewRateCard] = useState<Partial<AiRateCard>>({
    model: "gpt-4o-mini",
    currency: "ZAR",
    inputCostPerMillion: 2.5,
    outputCostPerMillion: 10.0,
    inputPricePerMillion: 3.5,
    outputPricePerMillion: 14.0,
    version: "2026-11",
    effectiveFromUtc: new Date().toISOString(),
  });
  const [creatingRateCard, setCreatingRateCard] = useState(false);

  const [reconcileData, setReconcileData] = useState({
    tenantId: "",
    usageId: "",
    reason: "Verification of unresolved usage",
    action: "Release",
  });
  const [reconciling, setReconciling] = useState(false);

  useEffect(() => {
    loadBillingData();
  }, []);

  const loadBillingData = async () => {
    setLoading(true);
    try {
      if (isSuperAdmin) {
        const plansRes = await apiService.getAiBillingPlans();
        const d = plansRes?.data || plansRes;
        setPlans(Array.isArray(d) ? d : []);
      } else {
        const [plansRes, subRes, walletRes, ledgerRes, usageRes] = await Promise.allSettled([
          apiService.getAiBillingPlans(),
          apiService.getAiSubscription(),
          apiService.getAiWallet(),
          apiService.getAiLedger(1, 50),
          apiService.getAiBillingUsage(1, 50),
        ]);

        if (plansRes.status === "fulfilled" && plansRes.value) {
          const d = plansRes.value.data || plansRes.value;
          setPlans(Array.isArray(d) ? d : []);
        }

        if (subRes.status === "fulfilled" && subRes.value) {
          const d = subRes.value.data || subRes.value;
          setSubscription(d && typeof d === "object" ? d : null);
        }

        if (walletRes.status === "fulfilled" && walletRes.value) {
          const d = walletRes.value.data || walletRes.value;
          setWallet(d && typeof d === "object" ? d : null);
        }

        if (ledgerRes.status === "fulfilled" && ledgerRes.value) {
          const d = ledgerRes.value.data || ledgerRes.value.items || ledgerRes.value;
          setLedger(Array.isArray(d) ? d : []);
        }

        if (usageRes.status === "fulfilled" && usageRes.value) {
          const d = usageRes.value.data || usageRes.value.items || usageRes.value;
          setUsage(Array.isArray(d) ? d : []);
        }
      }
    } catch (err) {
      console.warn("Failed to load billing data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribePlan = async (plan: AiPlan) => {
    setSubscribingPlanId(plan.id);
    const idempotencyKey = generateIdempotencyKey(`ai-plan-${plan.id}`);

    try {
      const res = await apiService.subscribeAiPlan({
        planId: plan.id,
        idempotencyKey,
      });

      const data = res?.data || res;
      if (data?.checkoutUrl) {
        showSuccess("Redirecting to Paystack secure checkout...");
        window.location.assign(data.checkoutUrl);
        return;
      }

      // Zero-price or already activated plan
      showSuccess(res?.message || `Subscribed to ${plan.name} successfully!`);
      loadBillingData();
    } catch (err: any) {
      showError(err?.message || "Failed to start plan subscription checkout");
    } finally {
      setSubscribingPlanId(null);
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm("Are you sure you want to cancel this AI subscription? Access will continue until the end of the current billing cycle.")) {
      return;
    }

    setCancellingSub(true);
    try {
      await apiService.cancelAiSubscription();
      showSuccess("Subscription marked to cancel at the end of the current period.");
      loadBillingData();
    } catch (err: any) {
      showError(err?.message || "Failed to cancel subscription");
    } finally {
      setCancellingSub(false);
    }
  };

  const handleTopUpWallet = async () => {
    if (!topUpAmount || topUpAmount <= 0) {
      showError("Please enter a valid top-up amount.");
      return;
    }

    setToppingUp(true);
    const idempotencyKey = generateIdempotencyKey("ai-topup");

    try {
      const res = await apiService.topUpAiWallet({
        amount: Number(topUpAmount),
        idempotencyKey,
      });

      const data = res?.data || res;
      if (data?.checkoutUrl) {
        showSuccess("Redirecting to Paystack wallet checkout...");
        window.location.assign(data.checkoutUrl);
        return;
      }

      showSuccess(res?.message || "Prepaid wallet credited successfully!");
      loadBillingData();
    } catch (err: any) {
      showError(err?.message || "Failed to initiate wallet top-up");
    } finally {
      setToppingUp(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingPlan(true);
    try {
      await apiService.createAiBillingPlan(newPlan);
      showSuccess("AI Plan created successfully!");
      loadBillingData();
    } catch (err: any) {
      showError(err?.message || "Failed to create AI plan");
    } finally {
      setCreatingPlan(false);
    }
  };

  const handleCreateRateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingRateCard(true);
    try {
      await apiService.createAiRateCard(newRateCard);
      showSuccess("Model Rate Card configured successfully!");
    } catch (err: any) {
      showError(err?.message || "Failed to create rate card");
    } finally {
      setCreatingRateCard(false);
    }
  };

  const handleReconcileUsage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reconcileData.tenantId || !reconcileData.usageId) {
      showError("Tenant ID and Usage ID are required.");
      return;
    }

    setReconciling(true);
    try {
      await apiService.reconcileAiUsage(reconcileData.tenantId, reconcileData.usageId, {
        reason: reconcileData.reason,
        action: reconcileData.action,
      });
      showSuccess("Tenant usage reconciled successfully!");
    } catch (err: any) {
      showError(err?.message || "Failed to reconcile tenant usage");
    } finally {
      setReconciling(false);
    }
  };

  const currencySymbol = wallet?.currency || subscription?.currency || "ZAR";

  return (
    <div className={`flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 ${isModal ? "h-full" : "min-h-screen"}`}>
      {/* Top Header / Nav */}
      <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                {isSuperAdmin ? "AI Platform Plans & Controls" : "AI Subscription Plans & Prepaid Wallet"}
              </h2>
              {!isSuperAdmin && (
                subscription?.status === "Active" ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3 h-3" /> Active Plan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    <Clock className="w-3 h-3" /> No Active Subscription
                  </span>
                )
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isSuperAdmin
                ? "Configure platform AI plans, model rate cards, and reconcile in-flight usage"
                : "Paystack server-verified subscriptions, token pricing wallet, and real-time ledger"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Wallet Balance Pill - only for Tenant/non-SuperAdmin */}
          {!isSuperAdmin && (
            <div className="px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center gap-2 text-xs">
              <Wallet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-gray-500 dark:text-gray-400">Available:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {currencySymbol} {(wallet?.availableBalance ?? 0).toFixed(2)}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={loadBillingData}
            disabled={loading}
            title="Refresh Billing Data"
            className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
            >
              <Plus className="w-4 h-4 rotate-45" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="px-3 sm:px-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 flex items-center gap-2 overflow-x-auto no-scrollbar whitespace-nowrap">
        <button
          type="button"
          onClick={() => setActiveTab("plans")}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition ${
            activeTab === "plans"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
          }`}
        >
          <CreditCard className="w-4 h-4" /> {isSuperAdmin ? "Platform Plans" : "Plans & Subscription"}
        </button>

        {!isSuperAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab("wallet")}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition ${
              activeTab === "wallet"
                ? "border-blue-600 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            <Wallet className="w-4 h-4" /> Wallet & Top-up
          </button>
        )}

        {!isSuperAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab("usage")}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition ${
              activeTab === "usage"
                ? "border-blue-600 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            <Activity className="w-4 h-4" /> Usage & Ledger
          </button>
        )}

        {isSuperAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab("admin")}
            className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition ${
              activeTab === "admin"
                ? "border-blue-600 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> SuperAdmin Controls
          </button>
        )}
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 space-y-5 sm:space-y-6 custom-scrollbar bg-gray-50/30 dark:bg-gray-950/30">
        {loading && (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>Updating AI billing and wallet data...</span>
          </div>
        )}

        {/* ==================== TAB 1: PLANS & SUBSCRIPTION ==================== */}
        {activeTab === "plans" && (
          <div className="space-y-6">
            {/* Active Subscription Overview Card - only for non-SuperAdmin */}
            {!isSuperAdmin && subscription && (
              <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">
                      Current Subscription
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mt-0.5">
                      {subscription.planName || subscription.planCode || "Active AI Subscription"}
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        {subscription.status}
                      </span>
                    </h3>
                  </div>

                  {subscription.status === "Active" && (
                    <button
                      type="button"
                      onClick={handleCancelSubscription}
                      disabled={cancellingSub}
                      className="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition disabled:opacity-50"
                    >
                      {cancellingSub ? "Cancelling..." : "Cancel Subscription"}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs">
                  <div>
                    <span className="text-gray-400 block">Start Date</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {subscription.startDate ? new Date(subscription.startDate).toLocaleDateString() : "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">End Date / Renewal</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {subscription.endDate ? new Date(subscription.endDate).toLocaleDateString() : "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Cancellation Policy</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {subscription.cancelAtPeriodEnd ? "Ends at period close" : "Auto-renews"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Wallet Available</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {currencySymbol} {(wallet?.availableBalance ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Plans List */}
            <div>
              <div className="mb-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Available AI Plans
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Select a plan to unlock retrieval-augmented generation and token credits.
                </p>
              </div>

              {plans.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-400 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                  No public AI plans found. Please contact your SuperAdmin to configure plans.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {plans.map((plan) => {
                    const isCurrent = subscription?.planId === plan.id;
                    const isSubscribing = subscribingPlanId === plan.id;

                    return (
                      <div
                        key={plan.id}
                        className={`rounded-2xl p-6 bg-white dark:bg-gray-900 border flex flex-col justify-between transition-all duration-200 shadow-sm ${
                          isCurrent
                            ? "border-blue-600 ring-2 ring-blue-600/20 shadow-md"
                            : "border-gray-200 dark:border-gray-800 hover:border-blue-400"
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                              {plan.code}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                                Current Plan
                              </span>
                            )}
                          </div>

                          <div>
                            <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                              {plan.name}
                            </h4>
                            <div className="flex items-baseline gap-1 mt-1">
                              <span className="text-2xl font-extrabold text-gray-900 dark:text-white">
                                {plan.currency} {plan.basePrice}
                              </span>
                              <span className="text-xs text-gray-500">
                                / {plan.durationDays} days
                              </span>
                            </div>
                          </div>

                          {/* Plan Features */}
                          <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs">
                            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <Coins className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span>
                                <strong>{plan.includedCredits} {plan.currency}</strong> included wallet credits
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <Zap className="w-4 h-4 text-blue-500 shrink-0" />
                              <span>{plan.monthlyRequestLimit.toLocaleString()} monthly requests limit</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <Clock className="w-4 h-4 text-purple-500 shrink-0" />
                              <span>{plan.maxRequestsPerMinute} req/min rate limit</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <Layers className="w-4 h-4 text-amber-500 shrink-0" />
                              <span>Max {(plan.maxInputTokens / 1000).toFixed(0)}k in / {(plan.maxOutputTokens / 1000).toFixed(1)}k out tokens</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-6">
                          {isSuperAdmin ? (
                            <div className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-center bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                              Platform Catalog Plan
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSubscribePlan(plan)}
                              disabled={isSubscribing}
                              className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition shadow-xs ${
                                isCurrent
                                  ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200"
                                  : "bg-blue-600 hover:bg-blue-700 text-white"
                              }`}
                            >
                              {isSubscribing ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                                </>
                              ) : isCurrent ? (
                                "Renew Plan"
                              ) : (
                                <>
                                  <span>Subscribe via Paystack</span>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: WALLET & TOP-UP ==================== */}
        {!isSuperAdmin && activeTab === "wallet" && (
          <div className="space-y-6">
            {/* Wallet Balance Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-1">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Available Spendable Balance
                </span>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {currencySymbol} {(wallet?.availableBalance ?? 0).toFixed(2)}
                </p>
                <p className="text-[11px] text-gray-400">Available to fund AI queries immediately</p>
              </div>

              <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-1">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Reserved (In-Flight) Balance
                </span>
                <p className="text-2xl font-black text-amber-600 dark:text-amber-400">
                  {currencySymbol} {(wallet?.reservedBalance ?? 0).toFixed(2)}
                </p>
                <p className="text-[11px] text-gray-400">Held during active streaming or processing</p>
              </div>

              <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-1">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Total Wallet Balance
                </span>
                <p className="text-2xl font-black text-gray-900 dark:text-white">
                  {currencySymbol} {(wallet?.totalBalance ?? 0).toFixed(2)}
                </p>
                <p className="text-[11px] text-gray-400">Available + Reserved total credits</p>
              </div>
            </div>

            {/* Prepaid Top-Up Card */}
            <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Top-up Prepaid AI Wallet
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Pre-purchase credits using Paystack to ensure uninterrupted AI Assistant queries.
                </p>
              </div>

              {/* Quick Pills */}
              <div className="flex flex-wrap gap-2">
                {[100, 250, 500, 1000, 2500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopUpAmount(amt)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                      topUpAmount === amt
                        ? "bg-blue-50 dark:bg-blue-900/40 border-blue-600 text-blue-600 dark:text-blue-300"
                        : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    + {currencySymbol} {amt}
                  </button>
                ))}
              </div>

              {/* Custom Input & Action */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <div className="relative flex-1 w-full">
                  <span className="absolute left-3.5 top-2.5 text-xs font-bold text-gray-400">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min={50}
                    max={50000}
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(Number(e.target.value) || 0)}
                    placeholder="Enter custom amount"
                    className="w-full pl-14 pr-4 py-2.5 text-sm rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleTopUpWallet}
                  disabled={toppingUp || !topUpAmount}
                  className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
                >
                  {toppingUp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                    </>
                  ) : (
                    <>
                      <span>Top Up with Paystack</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-300 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
                <span>
                  Payments are signed and verified directly by Paystack server-side webhooks.
                  Your wallet will be credited automatically upon bank clearance.
                </span>
              </div>
            </div>

            {/* Ledger Transactions */}
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden shadow-sm">
              <div className="px-5 py-3.5 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                  Recent Wallet Ledger Transactions
                </h4>
                <span className="text-[11px] text-gray-400">{ledger.length} entries recorded</span>
              </div>

              <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-800">
                {ledger.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-gray-400">
                    No wallet ledger transactions found.
                  </div>
                ) : (
                  ledger.map((entry) => (
                    <div key={entry.id} className="p-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            entry.type === "Credit"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                              : entry.type === "Debit"
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300"
                                : "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
                          }`}
                        >
                          {entry.type}
                        </span>
                        <span className="font-bold text-sm">
                          {entry.type === "Debit" ? "-" : "+"} {entry.currency} {entry.amount.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-gray-800 dark:text-gray-200 font-medium">
                        {entry.description || entry.reference || "AI token operation"}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-gray-500">
                        <span>{new Date(entry.createdAt).toLocaleString()}</span>
                        <span>Bal: {entry.currency} {entry.balanceAfter.toFixed(2)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Balance After</th>
                      <th className="px-4 py-3">Reference / Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {ledger.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                          No wallet ledger transactions found.
                        </td>
                      </tr>
                    ) : (
                      ledger.map((entry) => (
                        <tr key={entry.id} className="hover:bg-gray-50/60 dark:hover:bg-gray-800/40">
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                            {new Date(entry.createdAt).toLocaleString()}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                entry.type === "Credit"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                                  : entry.type === "Debit"
                                  ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300"
                                  : "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
                              }`}
                            >
                              {entry.type}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {entry.type === "Debit" ? "-" : "+"} {entry.currency} {entry.amount.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-200">
                            {entry.currency} {entry.balanceAfter.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-gray-500 truncate max-w-xs">
                            {entry.description || entry.reference || "AI token operation"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: USAGE & LEDGER ==================== */}
        {!isSuperAdmin && activeTab === "usage" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                    Detailed AI Query Token Usage
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Per-query breakdown showing model, input/output tokens, and tenant charges
                  </p>
                </div>
                <span className="text-xs text-gray-400">{usage.length} operations</span>
              </div>

              <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-800">
                {usage.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-gray-400">
                    No token usage records found. Start chatting with Flipware AI to generate usage.
                  </div>
                ) : (
                  usage.map((item) => (
                    <div key={item.id} className="p-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {item.operation || "chat.completion"}
                        </span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {currencySymbol} {(item.tenantCharge ?? 0).toFixed(4)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-gray-500">
                        <span className="font-mono">{item.model || "default"}</span>
                        <span>{(item.totalTokens ?? 0).toLocaleString()} tokens</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                          {item.status || "Settled"}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-4 py-3">Operation</th>
                      <th className="px-4 py-3">Model</th>
                      <th className="px-4 py-3">Input / Output Tokens</th>
                      <th className="px-4 py-3">Total Tokens</th>
                      <th className="px-4 py-3">Tenant Charge</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {usage.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                          No token usage records found. Start chatting with Flipware AI to generate usage.
                        </td>
                      </tr>
                    ) : (
                      usage.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/60 dark:hover:bg-gray-800/40">
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                            {new Date(item.createdAt).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                            {item.operation || "chat.completion"}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-gray-600 dark:text-gray-300">
                            {item.model || "default"}
                          </td>
                          <td className="px-4 py-3 text-gray-500">
                            {(item.inputTokens ?? 0).toLocaleString()} in / {(item.outputTokens ?? 0).toLocaleString()} out
                          </td>
                          <td className="px-4 py-3 font-semibold text-gray-800 dark:text-gray-200">
                            {(item.totalTokens ?? 0).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 font-bold text-emerald-600 dark:text-emerald-400">
                            {currencySymbol} {(item.tenantCharge ?? 0).toFixed(4)}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                              {item.status || "Settled"}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: SUPERADMIN CONTROLS ==================== */}
        {activeTab === "admin" && isSuperAdmin && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Create Plan Form */}
              <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-600" /> Create Platform AI Plan
                </h4>

                <form onSubmit={handleCreatePlan} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-500 block mb-1">Plan Code</label>
                      <input
                        type="text"
                        value={newPlan.code}
                        onChange={(e) => setNewPlan({ ...newPlan, code: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 block mb-1">Plan Name</label>
                      <input
                        type="text"
                        value={newPlan.name}
                        onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-gray-500 block mb-1">Base Price</label>
                      <input
                        type="number"
                        value={newPlan.basePrice}
                        onChange={(e) => setNewPlan({ ...newPlan, basePrice: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 block mb-1">Credits</label>
                      <input
                        type="number"
                        value={newPlan.includedCredits}
                        onChange={(e) => setNewPlan({ ...newPlan, includedCredits: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 block mb-1">Days</label>
                      <input
                        type="number"
                        value={newPlan.durationDays}
                        onChange={(e) => setNewPlan({ ...newPlan, durationDays: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-500 block mb-1">Monthly Req Limit</label>
                      <input
                        type="number"
                        value={newPlan.monthlyRequestLimit}
                        onChange={(e) => setNewPlan({ ...newPlan, monthlyRequestLimit: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 block mb-1">Max Req/Min</label>
                      <input
                        type="number"
                        value={newPlan.maxRequestsPerMinute}
                        onChange={(e) => setNewPlan({ ...newPlan, maxRequestsPerMinute: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={creatingPlan}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
                  >
                    {creatingPlan ? "Saving Plan..." : "Publish New Plan"}
                  </button>
                </form>
              </div>

              {/* Configure Rate Card Form */}
              <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" /> Configure Model Rate Card
                </h4>

                <form onSubmit={handleCreateRateCard} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-500 block mb-1">Exact Model ID</label>
                      <input
                        type="text"
                        value={newRateCard.model}
                        onChange={(e) => setNewRateCard({ ...newRateCard, model: e.target.value })}
                        placeholder="e.g. gpt-4o-mini"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 block mb-1">Currency</label>
                      <input
                        type="text"
                        value={newRateCard.currency}
                        onChange={(e) => setNewRateCard({ ...newRateCard, currency: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-500 block mb-1">Input Price / M Tokens</label>
                      <input
                        type="number"
                        step="0.01"
                        value={newRateCard.inputPricePerMillion}
                        onChange={(e) => setNewRateCard({ ...newRateCard, inputPricePerMillion: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 block mb-1">Output Price / M Tokens</label>
                      <input
                        type="number"
                        step="0.01"
                        value={newRateCard.outputPricePerMillion}
                        onChange={(e) => setNewRateCard({ ...newRateCard, outputPricePerMillion: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={creatingRateCard}
                    className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition"
                  >
                    {creatingRateCard ? "Saving Rate Card..." : "Save Rate Card"}
                  </button>
                </form>
              </div>
            </div>

            {/* Reconcile Form */}
            <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-600" /> Reconcile In-Flight Tenant Usage
              </h4>

              <form onSubmit={handleReconcileUsage} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end">
                <div>
                  <label className="text-gray-500 block mb-1">Tenant ID</label>
                  <input
                    type="number"
                    value={reconcileData.tenantId}
                    onChange={(e) => setReconcileData({ ...reconcileData, tenantId: e.target.value })}
                    placeholder="e.g. 104"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                    required
                  />
                </div>
                <div>
                  <label className="text-gray-500 block mb-1">Usage ID</label>
                  <input
                    type="number"
                    value={reconcileData.usageId}
                    onChange={(e) => setReconcileData({ ...reconcileData, usageId: e.target.value })}
                    placeholder="e.g. 1904"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                    required
                  />
                </div>
                <div>
                  <label className="text-gray-500 block mb-1">Reason</label>
                  <input
                    type="text"
                    value={reconcileData.reason}
                    onChange={(e) => setReconcileData({ ...reconcileData, reason: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                    required
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={reconciling}
                    className="w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition"
                  >
                    {reconciling ? "Reconciling..." : "Reconcile Usage"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiBillingManager;

