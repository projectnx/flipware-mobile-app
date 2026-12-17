import {
  Layers,
  Zap,
  Activity,
  History,
  Plus,
  Package,
  Sparkles,
  CheckCircle2,
  X,
  Search,
  Briefcase,
  Users,
  Building,
  FolderKanban,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { apiService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import PaymentWithOTT from "../Model/PaymentWithOTT";
import { showError, showSuccess } from "../../services/toast";
import {
  SubscriptionPlanModule,
  SettingModuleType,
  getModuleTypeInfo,
  ModuleUsageSummary,
  SubscriptionModuleUsage,
} from "../../types/subscriptionAddon";
import { isSubscriptionBypassType } from "../../types/tenantSettings";

export default function UpgradePlan() {
  const { user, logout } = useAuth();
  const tenantId = (user as any)?.tenantId;
  const isSubscriptionBypass = isSubscriptionBypassType((user as any)?.tenantType);

  // Navigation / Tabs
  const [activeTab, setActiveTab] = useState<"plans" | "addons" | "features">("plans");

  // Base Plans state
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [currentPlan, setCurrentPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Add-On Modules state
  const [modules, setModules] = useState<SubscriptionPlanModule[]>([]);
  const [settingModuleTypes, setSettingModuleTypes] = useState<SettingModuleType[]>([]);
  const [loadingModules, setLoadingModules] = useState(false);
  const [activeAddons, setActiveAddons] = useState<any[]>([]);
  const [usageSummaries, setUsageSummaries] = useState<Record<number, ModuleUsageSummary>>({});

  // Plan Features & Phrases state
  const [selectedPlanForFeatures, setSelectedPlanForFeatures] = useState<number | string>("");
  const [planPhrases, setPlanPhrases] = useState<any[]>([]);
  const [phraseModalOpen, setPhraseModalOpen] = useState(false);
  const [savingPhrase, setSavingPhrase] = useState(false);
  const [phraseForm, setPhraseForm] = useState({
    subscriptionPlanId: "" as number | string,
    description: "",
    parentId: 0,
    displayOrder: 1,
    icon: "Check",
    isHighlight: false,
  });

  // Consume Modal State
  const [consumeModalOpen, setConsumeModalOpen] = useState(false);
  const [selectedAddonForConsume, setSelectedAddonForConsume] = useState<any>(null);
  const [consumeQty, setConsumeQty] = useState(1);
  const [consumeNotes, setConsumeNotes] = useState("");
  const [consuming, setConsuming] = useState(false);

  // Usage History Modal State
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyList, setHistoryList] = useState<SubscriptionModuleUsage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState("");

  // Buy Addon Modal State
  const [buyAddonModalOpen, setBuyAddonModalOpen] = useState(false);
  const [selectedAddonToBuy, setSelectedAddonToBuy] = useState<SubscriptionPlanModule | any>(null);
  const [purchasingAddon, setPurchasingAddon] = useState(false);

  const planOrder = [
    "BasicFreePlan",
    "LitePlan",
    "SMEPlan",
    "Enterprise_MunicipalPlan",
  ];

  const formatPlanName = (name = "") => {
    return name
      .replace(/(SME)(Plan)/g, "$1 $2")
      .replace(/_/g, " / ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const getPlans = async () => {
    try {
      setIsLoading(true);
      const res = await apiService.getSubscription();
      const list = res?.data || [];
      setSubscriptions(list);
      if (list.length > 0 && !selectedPlanForFeatures) {
        setSelectedPlanForFeatures(list[0].id);
        fetchPhrasesForPlan(list[0].id);
      }
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentPlan = async () => {
    try {
      const res = await apiService.getCurrentSubscription(tenantId);
      setCurrentPlan(res?.data || null);

      // Fetch customer enrolled add-on subscriptions
      try {
        const addonRes = await apiService.getCustomerAddonSubscriptions(tenantId, 6);
        const enrolled = Array.isArray(addonRes?.data) ? addonRes.data : [];

        const combined =
          res?.data && res?.data?.length > 0
            ? res.data
            : res?.data && res?.data?.length > 0
              ? res.data
              : enrolled;
        setActiveAddons(combined);
        combined.forEach((addon: any) => {
          if (addon?.id) fetchAddonUsageSummary(addon.id);
        });
      } catch (err) {
        if (res?.data?.addons || res?.data?.customerAddons) {
          setActiveAddons(res?.data?.addons || res?.data?.customerAddons || []);
        }
      }
    } catch (error) {
      console.error("Error fetching current plan:", error);
    }
  };

  const getModulesList = async () => {
    try {
      setLoadingModules(true);
      const res = await apiService.getActiveSubscriptionPlanModules();
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.items)
          ? res.data.items
          : Array.isArray(res)
            ? res
            : [];
      setModules(list);
    } catch (error) {
      console.error("Error fetching subscription modules:", error);
    } finally {
      setLoadingModules(false);
    }
  };

  const handleOpenBuyAddonModal = (mod: SubscriptionPlanModule) => {
    setSelectedAddonToBuy(mod);
    setBuyAddonModalOpen(true);
  };

  const handleConfirmPurchaseAddon = async (paymentRef?: string) => {
    if (!selectedAddonToBuy) return;
    try {
      setPurchasingAddon(true);
      const payload = {
        customerId: Number(tenantId || 2),
        userType: 6,
        subscriptionPlanModuleId: Number(selectedAddonToBuy.id),
        paymentReference: paymentRef || "PAY-20260928-000001",
      };
      const res = await apiService.purchaseCustomerAddonSubscription(payload);
      if (res?.isSuccess || res?.statusCode === 200 || res?.data) {
        showSuccess(res?.message || `Successfully enrolled in ${selectedAddonToBuy.name}!`);
        setBuyAddonModalOpen(false);
        setSelectedAddonToBuy(null);
        await getCurrentPlan();
      } else {
        showError(res?.message || "Could not activate add-on pack. Please try again.");
      }
    } catch (err: any) {
      showError(err?.message || "An error occurred during add-on purchase.");
    } finally {
      setPurchasingAddon(false);
    }
  };

  const fetchAddonUsageSummary = async (addonSubId: number) => {
    try {
      const res = await apiService.getSubscriptionModuleUsageSummary(addonSubId);
      if (res?.data) {
        setUsageSummaries((prev) => ({
          ...prev,
          [addonSubId]: res.data,
        }));
      }
    } catch (err) {
      console.error("Failed to load usage summary for addon", addonSubId, err);
    }
  };

  const fetchPhrasesForPlan = async (planId: number | string) => {
    if (!planId) {
      setPlanPhrases([]);
      return;
    }
    try {
      const res = await apiService.getSubscriptionPlanPhraseTree(planId);
      const list = res?.data || (Array.isArray(res) ? res : []);
      setPlanPhrases(list);
    } catch (err) {
      console.error("Failed to load plan phrases tree, trying regular list:", err);
      try {
        const fallbackRes = await apiService.getSubscriptionPlanPhrases(planId);
        setPlanPhrases(fallbackRes?.data || (Array.isArray(fallbackRes) ? fallbackRes : []));
      } catch (e) {
        setPlanPhrases([]);
      }
    }
  };

  const getSettingModuleTypesList = async () => {
    try {
      const res = await apiService.getSettingModuleTypes();
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      if (list && list.length > 0) {
        setSettingModuleTypes(list);
      }
    } catch (error) {
      console.error("Failed to load setting module types:", error);
    }
  };

  useEffect(() => {
    if (isSubscriptionBypass) return;
    getPlans();
    getCurrentPlan();
    getModulesList();
    getSettingModuleTypesList();
  }, [isSubscriptionBypass]);

  const handleUpgrade = async () => {
    try {
      setLoading(true);
      const res = await apiService.Renewsubscribe(
        tenantId,
        selectedPlan?.id,
        6
      );
      showSuccess(`${res?.message} Please login again to get changes as per latest plan`);
      logout();
      getCurrentPlan();
    } catch (error) {
      console.error(error);
    } finally {
      setShowPayment(false);
      setLoading(false);
    }
  };


  // Save Feature Phrase
  const handleSavePhrase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phraseForm.subscriptionPlanId) {
      showError("Please choose a plan to manage features");
      return;
    }
    if (!phraseForm.description.trim()) {
      showError("Feature description is required");
      return;
    }
    try {
      setSavingPhrase(true);
      const payload = [
        {
          subscriptionPlanId: Number(phraseForm.subscriptionPlanId),
          description: phraseForm.description.trim(),
          parentId: Number(phraseForm.parentId) || 0,
          displayOrder: Number(phraseForm.displayOrder) || 1,
          icon: phraseForm.icon.trim() || "Check",
          isHighlight: Boolean(phraseForm.isHighlight),
        },
      ];
      await apiService.createSubscriptionPlanPhrase(payload);
      showSuccess("Feature phrase added successfully!");
      setPhraseModalOpen(false);
      fetchPhrasesForPlan(phraseForm.subscriptionPlanId);
      if (selectedPlanForFeatures !== phraseForm.subscriptionPlanId) {
        setSelectedPlanForFeatures(phraseForm.subscriptionPlanId);
      }
    } catch (err: any) {
      showError(err?.message || "Failed to save feature phrase");
    } finally {
      setSavingPhrase(false);
    }
  };



  // Open Consume Modal
  const handleOpenConsumeModal = (addon: any) => {
    setSelectedAddonForConsume(addon);
    setConsumeQty(1);
    setConsumeNotes("");
    setConsumeModalOpen(true);
  };

  // Submit Usage Consumption
  const handleConfirmConsume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAddonForConsume?.id) return;
    try {
      setConsuming(true);
      const res = await apiService.consumeSubscriptionModuleUsage({
        customerAddonSubscriptionId: Number(selectedAddonForConsume.id),
        quantity: Number(consumeQty),
        notes: consumeNotes.trim() || undefined,
      });
      if (res?.isSuccess || res?.statusCode === 200 || !res?.message?.includes("Invalid")) {
        showSuccess(`Successfully consumed ${consumeQty} quota units!`);
        setConsumeModalOpen(false);
        fetchAddonUsageSummary(selectedAddonForConsume.id);
      } else {
        showError(res?.message || "Failed to consume quota");
      }
    } catch (err: any) {
      showError(err?.message || "Failed to record module usage");
    } finally {
      setConsuming(false);
    }
  };

  // Open History Modal
  const handleOpenHistoryModal = async (addon: any) => {
    setHistoryModalOpen(true);
    setLoadingHistory(true);
    try {
      const res = await apiService.searchSubscriptionModuleUsage({
        customerAddonSubscriptionId: addon.id,
        pageSize: 50,
      });
      const items = res?.data?.items || (Array.isArray(res?.data) ? res.data : []);
      setHistoryList(items);
    } catch (err) {
      console.error("Failed to load usage history", err);
      setHistoryList([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  if (isSubscriptionBypass) {
    return null;
  }

  return (
    <div className="container-responsive py-4 sm:py-8">
      {/* HEADER & TABS */}
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Subscription & Add-On Management
        </h1>
        <p className="text-gray-500 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
          Manage your core SaaS plans, plan feature phrases, high-capacity add-on modules, and monitor realtime usage quotas.
        </p>

        {/* Tab Switcher */}
        <div className="inline-flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl mt-6 border border-gray-200 dark:border-gray-700 flex-wrap justify-center gap-1">
          <button
            onClick={() => setActiveTab("plans")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition ${activeTab === "plans"
              ? "bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
              }`}
          >
            <Layers className="w-4 h-4" />
            Base Plans & Pricing
          </button>

          <button
            onClick={() => setActiveTab("addons")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition ${activeTab === "addons"
              ? "bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
              }`}
          >
            <Zap className="w-4 h-4" />
            Add-On Modules & Usage
            {modules.length > 0 && (
              <span className="ml-1 px-2 py-0.5 text-xs bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 rounded-full font-bold">
                {modules.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: BASE PLANS ==================== */}
      {activeTab === "plans" && (
        <div>
          {isLoading ? (
            <SubscriptionSkeleton />
          ) : (
            <div className="grid gap-5 sm:gap-8 lg:grid-cols-4 md:grid-cols-2">
              {subscriptions
                ?.filter((plan) =>
                  planOrder.includes(plan.subscriptionPlanTypeName)
                )
                ?.sort(
                  (a, b) =>
                    planOrder.indexOf(a.subscriptionPlanTypeName) -
                    planOrder.indexOf(b.subscriptionPlanTypeName)
                )
                ?.map((plan) => {
                  const isCurrent = currentPlan?.plan?.id === plan.id;
                  const isPopular = plan.subscriptionPlanTypeName === "SMEPlan";

                  return (
                    <div
                      key={plan.id}
                      className={`relative rounded-2xl border p-5 sm:p-8 flex flex-col
                    transition-all duration-300 sm:hover:-translate-y-2 hover:shadow-2xl
                    ${isPopular
                          ? "border-indigo-500 shadow-lg sm:scale-105"
                          : "border-gray-200 dark:border-gray-700"
                        }
                    bg-blue-900 dark:bg-gray-900`}
                    >
                      {/* POPULAR BADGE */}
                      {isPopular && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                          <span className="bg-indigo-600 text-white text-xs px-4 py-1 rounded-full font-semibold shadow">
                            Most Popular
                          </span>
                        </div>
                      )}

                      {/* CURRENT PLAN */}
                      {isCurrent && (
                        <div className="absolute top-4 right-4">
                          <span className="text-xs bg-green-500 text-white px-3 py-1 rounded-full font-medium">
                            Current
                          </span>
                        </div>
                      )}

                      {/* PLAN NAME */}
                      <h3 className="text-xl font-semibold text-center text-white">
                        {formatPlanName(plan.subscriptionPlanTypeName)}
                      </h3>

                      {/* PRICE */}
                      <div className="text-center mt-6">
                        <p className="text-sm text-gray-300">ZAR</p>
                        <p className="text-5xl font-bold mt-1 text-white">
                          {plan.price}
                        </p>
                        <p className="text-sm text-gray-300 mt-2">
                          {plan.subscriptionTypeName}
                        </p>
                      </div>

                      {/* PLAN FEATURES */}
                      <div className="max-h-[350px] overflow-y-auto pr-2 mt-6">
                        <div
                          className="prose prose-sm max-w-none text-gray-200"
                          dangerouslySetInnerHTML={{
                            __html: plan?.description || "<p>No content</p>",
                          }}
                        />
                      </div>

                      {/* CTA BUTTON */}
                      <button
                        disabled={isCurrent || loading}
                        onClick={() => {
                          setSelectedPlan({
                            ...plan,
                            email: user?.email || "",
                          });
                          setShowPayment(true);
                        }}
                        className={`mt-auto pt-4 w-full rounded-lg py-3 font-semibold transition ${isCurrent
                          ? "bg-gray-500 cursor-not-allowed text-white opacity-80"
                          : isPopular
                            ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md"
                            : "bg-gray-800 hover:bg-black text-white"
                          }`}
                      >
                        {isCurrent ? "Current Plan" : "Upgrade Plan"}
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}



      {/* ==================== TAB 3: ADD-ON MODULES & USAGE ==================== */}
      {activeTab === "addons" && (
        <div className="space-y-10">
          {/* Current Base Subscription Live Quotas */}
          {currentPlan && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-4 mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-indigo-600" />
                      Current Plan Quotas ({currentPlan.plan?.name || "Active Plan"})
                    </h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                      Active
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Live operational resource tracking for your base organization subscription
                  </p>
                </div>
                <button
                  onClick={() => getCurrentPlan()}
                  className="px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg hover:bg-indigo-100 transition self-start sm:self-auto"
                >
                  Refresh Plan Quotas
                </button>
              </div>

              {/* Base Quotas Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  {
                    label: "Jobs Limit",
                    remaining: currentPlan.remainingJobs ?? 0,
                    limit: currentPlan.plan?.jobLimit || currentPlan.jobLimit || 500,
                    icon: Briefcase,
                    color: "text-indigo-600",
                    bgColor: "bg-indigo-500",
                  },
                  {
                    label: "Staff Members",
                    remaining: currentPlan.remainingStaff ?? 0,
                    limit: currentPlan.plan?.staffLimit || currentPlan.staffLimit || 100,
                    icon: Users,
                    color: "text-emerald-600",
                    bgColor: "bg-emerald-500",
                  },
                  {
                    label: "Clients",
                    remaining: currentPlan.remainingClients ?? 0,
                    limit: currentPlan.plan?.clientLimit || currentPlan.clientLimit || 500,
                    icon: Building,
                    color: "text-blue-600",
                    bgColor: "bg-blue-500",
                  },
                  {
                    label: "Projects",
                    remaining: currentPlan.remainingProjects ?? 0,
                    limit: currentPlan.plan?.projectLimit || currentPlan.projectLimit || 100,
                    icon: FolderKanban,
                    color: "text-purple-600",
                    bgColor: "bg-purple-500",
                  },
                  {
                    label: "Vendors",
                    remaining: currentPlan.remainingVendors ?? 0,
                    limit: currentPlan.plan?.vendorLimit || currentPlan.vendorLimit || 200,
                    icon: Package,
                    color: "text-amber-600",
                    bgColor: "bg-amber-500",
                  },
                  {
                    label: "Assets",
                    remaining: currentPlan.remainingAssets ?? 0,
                    limit: currentPlan.plan?.assetLimit || currentPlan.assetLimit || 500,
                    icon: ShieldCheck,
                    color: "text-rose-600",
                    bgColor: "bg-rose-500",
                  },
                ].map((item, idx) => {
                  const used = Math.max(0, item.limit - item.remaining);
                  const pct = Math.min(100, Math.round((used / (item.limit || 1)) * 100));
                  const Icon = item.icon;

                  return (
                    <div
                      key={idx}
                      className="border border-gray-100 dark:border-gray-700/80 rounded-xl p-4 bg-gray-50/50 dark:bg-gray-900/40 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className={`w-4 h-4 ${item.color}`} />
                        <span className="text-[11px] font-semibold text-gray-500">
                          {pct}% used
                        </span>
                      </div>
                      <div>
                        <div className="text-xl font-extrabold text-gray-900 dark:text-white">
                          {item.remaining.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500 font-medium">
                          {item.label} (of {item.limit})
                        </div>
                      </div>
                      {/* Bar */}
                      <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${pct > 90 ? "bg-red-500" : pct > 75 ? "bg-amber-500" : item.bgColor
                            }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Add-Ons Usage Section */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  Active Add-On Quota Meters
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Real-time quota tracking against your current subscription add-ons
                </p>
              </div>
              <button
                onClick={() => {
                  getCurrentPlan();
                  getModulesList();
                }}
                className="px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg hover:bg-indigo-100 transition self-start sm:self-auto"
              >
                Refresh Meters
              </button>
            </div>

            {/* Display Active Addons or Empty State */}
            {activeAddons.length === 0 ? (
              <div className="p-8 text-center bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                <Package className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200">
                  No Active Add-Ons Enrolled Yet
                </h3>
                <p className="text-xs text-gray-500 max-w-md mx-auto mt-1 mb-4">
                  Browse the Available Add-On Marketplace below to supercharge your subscription with Extra SLA Tracking, Jobs Quota, or Geofencing.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeAddons.map((addon) => {
                  const addonMeta = getModuleTypeInfo(
                    addon.moduleType ??
                    addon.subscriptionPlanModule?.moduleType ??
                    addon.module?.moduleType ??
                    addon.settingModuleTypeId,
                    settingModuleTypes
                  );
                  const moduleTypeName =
                    addon.moduleTypeName ||
                    addon.subscriptionPlanModule?.moduleTypeName ||
                    addonMeta?.name;
                  const code =
                    addon.moduleCode ||
                    addon.code ||
                    addon.subscriptionPlanModule?.code;

                  const summary = usageSummaries[addon.id] || {
                    totalAllowedLimit: addon.allowedLimit || 100,
                    totalConsumedQuantity: addon.consumedQuantity || 0,
                    remainingQuantity: (addon.allowedLimit || 100) - (addon.consumedQuantity || 0),
                    percentageUsed: Math.min(
                      100,
                      Math.round(((addon.consumedQuantity || 0) / (addon.allowedLimit || 100)) * 100)
                    ),
                  };
                  const pct = summary.percentageUsed || 0;

                  return (
                    <div
                      key={addon.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-xl p-5 bg-gray-50/50 dark:bg-gray-900/50 space-y-4 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-xs font-mono px-2 py-0.5 bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300 rounded font-semibold">
                            {code ? `${code} ` : ""}
                            {moduleTypeName ? `(${moduleTypeName})` : ""}
                          </span>
                          <h4 className="font-semibold text-gray-900 dark:text-white mt-1">
                            {addon.moduleName}
                          </h4>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      </div>

                      {/* Quota Progress Bar */}
                      <div>
                        <div className="flex justify-between text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                          <span>
                            Usage: {summary.totalConsumedQuantity} / {summary.totalAllowedLimit} {addonMeta.defaultUnit}
                          </span>
                          <span className={pct > 80 ? "text-red-600 font-bold" : "text-gray-500"}>
                            {pct}% Used
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${pct > 90 ? "bg-red-500" : pct > 70 ? "bg-amber-500" : "bg-indigo-600"
                              }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-gray-500 mt-1 flex justify-between">
                          <span>{summary.remainingQuantity} {addonMeta.defaultUnit} remaining</span>
                          {addon.durationDays && <span>Validity: {addon.durationDays} days</span>}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => handleOpenHistoryModal(addon)}
                          className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-3 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg border border-gray-300 dark:border-gray-600 transition"
                        >
                          <History className="w-3.5 h-3.5" /> History
                        </button>
                        <button
                          onClick={() => handleOpenConsumeModal(addon)}
                          className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-medium py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition shadow-sm"
                        >
                          <Zap className="w-3.5 h-3.5" /> Consume
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Available Add-Ons Marketplace */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-amber-500" />
                  Available Add-On Marketplace
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  Expand your plan capacity on-demand with no long-term commitment.
                </p>
              </div>
            </div>

            {loadingModules ? (
              <div className="grid md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse bg-gray-100 dark:bg-gray-800 rounded-2xl h-56 p-6 border" />
                ))}
              </div>
            ) : modules.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-10 text-center border border-gray-200 dark:border-gray-700">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400 font-medium">
                  No active add-on modules published yet.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {modules.map((mod) => {
                  const meta = getModuleTypeInfo(mod.moduleType, settingModuleTypes);

                  return (
                    <div
                      key={mod.id}
                      className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 flex flex-col justify-between hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                    >
                      <div>
                        <div className="flex items-start justify-between">
                          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            {mod.code || `MOD-${mod.id}`}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${mod.isFree
                              ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                              }`}
                          >
                            {mod.isFree ? "Free Addon" : "Paid Pack"}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-3">
                          {mod.name}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {mod.description || meta.description}
                        </p>

                        {/* Specs */}
                        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700/60 grid grid-cols-2 gap-3 text-xs">
                          <div className="bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-lg">
                            <span className="text-gray-400 block text-[11px]">Quota Limit</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {mod.allowedLimit.toLocaleString()} {meta.defaultUnit}
                            </span>
                          </div>
                          <div className="bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-lg">
                            <span className="text-gray-400 block text-[11px]">Duration</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {mod.durationDays} Days
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Pricing & CTA */}
                      <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between">
                        <div>
                          <span className="text-xs text-gray-400 block">Price</span>
                          <span className="text-2xl font-extrabold text-gray-900 dark:text-white">
                            {mod.isFree ? "₹0" : `₹${mod.price.toLocaleString()}`}
                          </span>
                        </div>
                        <button
                          onClick={() => handleOpenBuyAddonModal(mod)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          {mod.isFree ? "Activate Free" : "Buy Add-on"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== CREATE FEATURE PHRASE MODAL ==================== */}
      {phraseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-md w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Add Plan Feature Phrase
                </h3>
              </div>
              <button
                onClick={() => setPhraseModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePhrase} className="mt-4 space-y-4">
              {/* Choose Plan to Manage Features Dropdown in Create Modal */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Choose Plan to Manage Features *
                </label>
                <select
                  value={phraseForm.subscriptionPlanId}
                  onChange={(e) => setPhraseForm({ ...phraseForm, subscriptionPlanId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                >
                  <option value="">-- Choose Plan to Manage Features --</option>
                  {subscriptions.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {formatPlanName(plan.subscriptionPlanTypeName)} (ZAR {plan.price})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Select which subscription plan this feature belongs to.
                </p>
              </div>

              {/* Feature Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Feature Description / Bullet Point *
                </label>
                <input
                  type="text"
                  value={phraseForm.description}
                  onChange={(e) => setPhraseForm({ ...phraseForm, description: e.target.value })}
                  placeholder="e.g., Unlimited Staff Users, Realtime SLA Tracking"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>

              {/* Parent Feature (Tree Hierarchy) */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Parent Feature (Hierarchy)
                </label>
                <select
                  value={phraseForm.parentId}
                  onChange={(e) => setPhraseForm({ ...phraseForm, parentId: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value={0}>None (Main / Root Feature)</option>
                  {planPhrases
                    .filter((p: any) => !p.parentId)
                    .map((p: any) => (
                      <option key={p.id} value={p.id}>
                        Child of: {p.description}
                      </option>
                    ))}
                </select>
              </div>

              {/* Display Order & Icon */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={phraseForm.displayOrder}
                    onChange={(e) => setPhraseForm({ ...phraseForm, displayOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Icon Name
                  </label>
                  <input
                    type="text"
                    value={phraseForm.icon}
                    onChange={(e) => setPhraseForm({ ...phraseForm, icon: e.target.value })}
                    placeholder="Check, Star, Shield"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Highlight Toggle */}
              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={phraseForm.isHighlight}
                    onChange={(e) => setPhraseForm({ ...phraseForm, isHighlight: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    ⭐ Highlight this feature on Pricing Card
                  </span>
                </label>
              </div>

              {/* Actions */}
              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setPhraseModalOpen(false)}
                  className="flex-1 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPhrase}
                  className="flex-1 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition disabled:opacity-50"
                >
                  {savingPhrase ? "Saving..." : "Save Feature"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== CONSUME USAGE MODAL ==================== */}
      {consumeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-md w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Consume Module Quota
                </h3>
              </div>
              <button
                onClick={() => setConsumeModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmConsume} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Add-on Pack
                </label>
                <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg text-sm font-semibold text-gray-800 dark:text-gray-200">
                  {selectedAddonForConsume?.name || `AddOn Subscription #${selectedAddonForConsume?.id}`}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Units to Consume *
                </label>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={consumeQty}
                  onChange={(e) => setConsumeQty(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Usage Notes / Reason
                </label>
                <textarea
                  rows={3}
                  value={consumeNotes}
                  onChange={(e) => setConsumeNotes(e.target.value)}
                  placeholder="e.g., Job #123 dispatched, SMS batch sent"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setConsumeModalOpen(false)}
                  className="flex-1 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={consuming}
                  className="flex-1 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition disabled:opacity-50"
                >
                  {consuming ? "Consuming..." : "Confirm Consume"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== USAGE HISTORY MODAL ==================== */}
      {historyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[90dvh] sm:max-h-[85vh] flex flex-col pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1.5 w-12 shrink-0 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700 shrink-0">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Usage History Log
                </h3>
              </div>
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-3 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter by notes / reference..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="overflow-y-auto flex-1 pr-1">
              {loadingHistory ? (
                <div className="py-12 text-center text-gray-500 text-sm">
                  Loading usage records...
                </div>
              ) : historyList.length === 0 ? (
                <div className="py-12 text-center text-gray-500 text-sm">
                  No consumption records logged for this subscription yet.
                </div>
              ) : (
                <>
                  <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-700">
                    {historyList
                      .filter((h) =>
                        historySearch
                          ? String(h.notes || "").toLowerCase().includes(historySearch.toLowerCase())
                          : true
                      )
                      .map((item) => (
                        <div key={item.id} className="p-3 space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-gray-500 dark:text-gray-400">
                              {item.createdAt ? new Date(item.createdAt).toLocaleString() : "-"}
                            </span>
                            <span className="font-bold text-indigo-600 dark:text-indigo-400">
                              -{item.quantity}
                            </span>
                          </div>
                          <div className="text-gray-800 dark:text-gray-200 font-medium">
                            {item.notes || "Standard consumption"}
                          </div>
                          <div className="text-gray-500">By: {item.createdBy || "System"}</div>
                        </div>
                      ))}
                  </div>
                  <div className="hidden md:block">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 dark:bg-gray-900/60 text-gray-500 uppercase sticky top-0">
                      <tr>
                        <th className="py-2.5 px-3">Date & Time</th>
                        <th className="py-2.5 px-3">Units</th>
                        <th className="py-2.5 px-3">Notes</th>
                        <th className="py-2.5 px-3">Logged By</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {historyList
                        .filter((h) =>
                          historySearch
                            ? String(h.notes || "").toLowerCase().includes(historySearch.toLowerCase())
                            : true
                        )
                        .map((item) => (
                          <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50">
                            <td className="py-2.5 px-3 font-mono text-gray-600 dark:text-gray-300 whitespace-nowrap">
                              {item.createdAt ? new Date(item.createdAt).toLocaleString() : "-"}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-indigo-600 dark:text-indigo-400">
                              -{item.quantity}
                            </td>
                            <td className="py-2.5 px-3 text-gray-700 dark:text-gray-300 max-w-xs truncate">
                              {item.notes || "Standard consumption"}
                            </td>
                            <td className="py-2.5 px-3 text-gray-500">
                              {item.createdBy || "System"}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  </div>
                </>
              )}
            </div>

            <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-end shrink-0">
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="px-4 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BUY / ENROLL ADD-ON MODAL ==================== */}
      {buyAddonModalOpen && selectedAddonToBuy && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4">
          <div className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl max-w-lg w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Enroll in Add-On Booster Pack
                </h3>
              </div>
              <button
                onClick={() => setBuyAddonModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* Pack Details */}
              <div className="p-4 bg-indigo-50/70 dark:bg-indigo-950/40 rounded-xl border border-indigo-100 dark:border-indigo-900/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300">
                    {selectedAddonToBuy.code || `MOD-${selectedAddonToBuy.id}`}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${selectedAddonToBuy.isFree
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                      }`}
                  >
                    {selectedAddonToBuy.isFree ? "Free Addon" : "Paid Booster"}
                  </span>
                </div>
                <h4 className="text-base font-bold text-gray-900 dark:text-white mt-2">
                  {selectedAddonToBuy.name}
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                  {selectedAddonToBuy.description || "Expand your workspace operational capacity on demand."}
                </p>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700/60">
                  <span className="text-[11px] text-gray-400 block font-medium">Extra Quota</span>
                  <span className="text-base font-bold text-gray-900 dark:text-white">
                    +{selectedAddonToBuy.allowedLimit} {getModuleTypeInfo(selectedAddonToBuy.moduleType, settingModuleTypes).defaultUnit}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700/60">
                  <span className="text-[11px] text-gray-400 block font-medium">Validity</span>
                  <span className="text-base font-bold text-gray-900 dark:text-white">
                    {selectedAddonToBuy.durationDays} Days
                  </span>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700/60">
                  <span className="text-[11px] text-gray-400 block font-medium">Price</span>
                  <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                    {selectedAddonToBuy.isFree ? "₹0" : `₹${selectedAddonToBuy.price}`}
                  </span>
                </div>
              </div>

              {/* Benefit Note */}
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-100 dark:border-emerald-900/40 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  This quota will be credited directly to your tenant organization and will immediately reflect in your <strong>Active Add-On Quota Meters</strong>.
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setBuyAddonModalOpen(false)}
                  className="flex-1 py-2.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={purchasingAddon}
                  onClick={() => handleConfirmPurchaseAddon()}
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  <Zap className="w-4 h-4" />
                  {purchasingAddon
                    ? "Activating..."
                    : selectedAddonToBuy.isFree
                      ? "Activate Free Now"
                      : `Confirm & Activate (₹${selectedAddonToBuy.price})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT MODAL */}
      {showPayment && (
        <PaymentWithOTT
          selectedPlan={selectedPlan}
          amount={selectedPlan?.price}
          PlanName={
            selectedPlan?.isAddon
              ? selectedPlan.subscriptionPlanTypeName
              : formatPlanName(selectedPlan?.subscriptionPlanTypeName)
          }
          onSuccess={() => {
            if (selectedPlan?.isAddon) {
              handleConfirmPurchaseAddon();
              setShowPayment(false);
            } else {
              handleUpgrade();
            }
          }}
          onClose={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}

const SubscriptionSkeleton = () => {
  return (
    <div className="grid gap-8 lg:grid-cols-4 md:grid-cols-2">
      {[1, 2, 3, 4].map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-gray-200 dark:border-gray-700 p-8 bg-blue-900 dark:bg-gray-900"
        >
          {/* Title */}
          <div className="h-5 w-32 mx-auto bg-gray-400/30 rounded mb-6"></div>

          {/* Price */}
          <div className="text-center space-y-3">
            <div className="h-4 w-16 mx-auto bg-gray-400/30 rounded"></div>
            <div className="h-10 w-24 mx-auto bg-gray-400/40 rounded"></div>
            <div className="h-3 w-20 mx-auto bg-gray-400/30 rounded"></div>
          </div>

          {/* Description lines */}
          <div className="mt-6 space-y-2">
            {[1, 2, 3, 4, 5, 6].map((line) => (
              <div key={line} className="h-3 bg-gray-400/30 rounded w-full"></div>
            ))}
          </div>

          {/* Button */}
          <div className="mt-8 h-10 w-full bg-gray-400/40 rounded-lg"></div>
        </div>
      ))}
    </div>
  );
};