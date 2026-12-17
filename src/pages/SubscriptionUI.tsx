import { Check, Star } from "lucide-react";

export default function SubscriptionUI() {
    const plans = [
        {
            name: "Basic",
            price: "₹199",
            duration: "per month",
            features: [
                "Access to standard features",
                "Email support",
                "5GB cloud storage",
            ],
            popular: false,
        },
        {
            name: "Pro",
            price: "₹399",
            duration: "per month",
            features: [
                "Everything in Basic",
                "Unlimited cloud storage",
                "Priority support",
                "Advanced analytics",
            ],
            popular: true,
        },
        {
            name: "Enterprise",
            price: "₹799",
            duration: "per month",
            features: [
                "Everything in Pro",
                "Team access",
                "24/7 premium support",
                "Custom integrations",
            ],
            popular: false,
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 py-6 sm:py-12 px-3 sm:px-4">
            {/* Title */}
            <div className="text-center mb-8 sm:mb-12">
                <h1 className="text-2xl sm:text-4xl font-bold text-gray-800 dark:text-white">
                    Subscription Plans
                </h1>
                <p className="text-sm sm:text-base text-gray-600 mt-2">
                    Choose the perfect plan for your needs
                </p>
            </div>

            {/* Cards */}
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
                {plans.map((plan, index) => (
                    <div
                        key={index}
                        className={`relative bg-white rounded-2xl p-5 sm:p-8 shadow-xl border
              sm:hover:scale-105 transition-transform
              ${plan.popular ? "border-blue-600 shadow-blue-200" : "border-gray-200"}
            `}
                    >
                        {plan.popular && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                <span className="flex items-center gap-1 bg-blue-600 text-white text-sm px-4 py-1 rounded-full shadow">
                                    <Star size={14} /> Most Popular
                                </span>
                            </div>
                        )}

                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{plan.name}</h2>
                        <p className="mt-4">
                            <span className="text-4xl font-bold text-gray-900">
                                {plan.price}
                            </span>
                            <span className="text-gray-500 ml-1">{plan.duration}</span>
                        </p>

                        <div className="mt-6">
                            <ul className="space-y-3">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3">
                                        <Check className="text-green-600 w-5 h-5" />
                                        <span className="text-gray-700">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button
                            className={`w-full mt-8 py-3 rounded-xl font-semibold transition-all 
                ${plan.popular
                                    ? "bg-blue-600 text-white hover:bg-blue-700"
                                    : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                                }
              `}
                        >
                            Choose Plan
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
