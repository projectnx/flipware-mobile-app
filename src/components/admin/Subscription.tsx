import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { apiService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import PaymentWithOTT from "../Model/PaymentWithOTT";
import { showSuccess } from "../../services/toast";

export default function UpgradePlan() {
  const { user ,logout } = useAuth();

  const [subscriptions, setSubscriptions] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [billingType, setBillingType] = useState("monthly");
  const [isLoading, setIsLoading] = useState(false)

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
      setSubscriptions(res?.data || []);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentPlan = async () => {
    try {
      const res = await apiService.getCurrentSubscription(user?.tenantId);
      setCurrentPlan(res?.data || null);
    } catch (error) {
      console.error("Error fetching current plan:", error);
    }
  };

  useEffect(() => {
    getPlans();
    getCurrentPlan();
  }, []);

  const handleUpgrade = async () => {
    try {
      setLoading(true);

      const res = await apiService.Renewsubscribe(
        user?.tenantId,
        selectedPlan?.id,
        6
      );

      showSuccess(`${res?.message} Please login again to get changes as per latest plan`)
      logout()
      getCurrentPlan();
    } catch (error) {
      console.error(error);
    } finally {
      setShowPayment(false);
      setLoading(false);
    }
  };

  return (
    <div className="container-responsive py-10">

      {/* HEADER */}
      <div className="text-center mb-14">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Flexible Pricing Plans
        </h1>

        <p className="text-gray-500 mt-3">
          Choose a plan that fits your business needs
        </p>
      </div>


      {isLoading ? (
        <SubscriptionSkeleton />
      ) : (
        <div className="grid gap-8 lg:grid-cols-4 md:grid-cols-2">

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
                  className={`relative rounded-2xl border p-8 flex flex-col
                transition-all  duration-300 hover:-translate-y-2 hover:shadow-2xl
                ${isPopular
                      ? "border-indigo-500 shadow-lg scale-105"
                      : "border-gray-200 dark:border-gray-700"
                    }
                bg-blue-900 dark:bg-gray-900`}
                >

                  {/* POPULAR BADGE */}
                  {isPopular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">

                      <span className="bg-indigo-600 text-white text-xs px-4 py-1 rounded-full">
                        Most Popular
                      </span>

                    </div>
                  )}

                  {/* CURRENT PLAN */}
                  {isCurrent && (
                    <div className="absolute top-4 right-4">

                      <span className="text-xs bg-green-500 text-white px-3 py-1 rounded-full">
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

                    <p className="text-5xl font-bold mt-1 text-white dark:text-white">
                      {plan.price}
                    </p>

                    <p className="text-sm text-gray-300 mt-2">
                      {plan.subscriptionTypeName}
                    </p>

                  </div>

                  <div className="max-h-[550px] overflow-y-auto pr-2">
                    <div
                      className="prose prose-sm max-w-none text-gray-700"
                      dangerouslySetInnerHTML={{
                        __html: plan?.description || "<p>No content</p>",
                      }}
                    />
                  </div>

                  {/* CTA BUTTON */}
                  <button
                    disabled={isCurrent || loading}
                    onClick={() => {
                      setSelectedPlan(prev => ({
                        ...prev,
                        ...plan,
                        email: user?.email || ""
                      })); setShowPayment(true);
                    }}
                    className={`mt-8 w-full rounded-lg py-3 font-semibold transition
                  ${isCurrent
                        ? "bg-gray-400 cursor-not-allowed text-white"
                        : isPopular
                          ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                          : "bg-gray-900 hover:bg-black text-white"
                      }`}
                  >

                    {isCurrent ? "Current Plan" : "Upgrade Plan"}

                  </button>

                </div>
              );
            })}

        </div>)}

      {/* PAYMENT MODAL */}
      {showPayment && (
        <PaymentWithOTT
          selectedPlan={selectedPlan}
          amount={selectedPlan?.price}
          PlanName={formatPlanName(
            selectedPlan?.subscriptionPlanTypeName
          )}
          onSuccess={handleUpgrade}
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
              <div
                key={line}
                className="h-3 bg-gray-400/30 rounded w-full"
              ></div>
            ))}
          </div>

          {/* Button */}
          <div className="mt-8 h-10 w-full bg-gray-400/40 rounded-lg"></div>
        </div>
      ))}
    </div>
  );
};