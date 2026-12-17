import { Users, User, Building2, Briefcase, Package } from "lucide-react";
import { useLocation, Link } from "react-router-dom";

export default function GlobalSummaryDetail() {
    const { state } = useLocation();
    const d = state?.list || {};

    const summarySections = [

        {
            title: "Customers Summary",
            icon: Users,
            data: d?.customerSummary,
            link: "/admin/customers",
        },
        {
            title: "Vendors Summary",
            icon: User,
            data: d?.vendorSummary,
            link: "/admin/vendors",
        },
        {
            title: "Jobs Summary",
            icon: Briefcase,
            data: d?.jobsSummary,
            link: "/admin/jobs",
        },
        {
            title: "Users Summary",
            icon: Users,
            data: d?.usersSummary,
            link: "/admin/users",
        },
        {
            title: "Products Summary",
            icon: Package,
            data: d?.productsSummary,
            link: "/admin/products",
        },
        {
            title: "Clients Summary",
            icon: Building2,
            data: d?.clientSummary,
            link: "/admin/client",
        }
    ];

const getStatusFromKey = (key) => {
    switch (key) {

        // ⭐ Customers Summary
        case "totalCustomers": return "all";
        case "pendingCustomers": return "1";
        case "approvedCustomers": return "2";
        case "rejectedCustomers": return "3";

        // ⭐ Vendors Summary
        case "totalVendors": return "all";
        case "pendingVendors": return "1";
        case "approvedVendors": return "2";
        case "suspendedVendors": return "3";
        case "rejectedVendors": return "4";

        // ⭐ Jobs Summary
        case "totalJobs": return "all";
        case "pendingJobs": return "1";
        case "inProgressJobs": return "5";
        case "completedJobs": return "6";
        case "rejectedJobs": return "7";

        // ⭐ Users Summary
        case "totalUsers": return "all";
        case "activeUsers": return "1";
        case "inactiveUsers": return "2";
        case "suspendedUsers": return "3";

        // ⭐ Products Summary
        case "totalProducts": return "all";
        case "inStockCounts": return "1";
        case "outStockCounts": return "2";

        // ⭐ Clients Summary
        case "totalClients": return "all";

        // Default
        default:
            return "all";
    }
};



    return (
        <div className="">
            {/* Header */}
            <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Global Search</h1>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    Showing complete search details.
                </p>
            </div>

            {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-5 sm:mt-8 auto-rows-fr">
    {summarySections.map((section, idx) => {

        const Icon = section.icon;

        // 🟦 Hide section if all values inside data are 0
        const allZero =
            section.data &&
            Object.values(section.data).every(v => Number(v) === 0);

        if (allZero) return null;

        return (
            <div
                key={idx}
                className="p-4 sm:p-6 border border-gray-200 dark:border-gray-700 rounded-2xl bg-white dark:bg-gray-800 h-full shadow-sm 
                hover:shadow-lg hover:border-blue-500 transition-all duration-300 flex flex-col"
            >
                {/* Section Title */}
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
                        <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {section.title}
                    </h2>
                </div>

                {/* Detail Summary */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-2 sm:mt-4">
                    {section.data &&
                        Object.entries(section.data).map(([key, value]) => {
                            const status = getStatusFromKey(key);

                            return (
                                <Link
                                    to={section.link}
                                    key={key}
                                    state={{ query: state?.query, status }}
                                    className="p-3.5 sm:p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 shadow-sm 
                                        hover:shadow-md transition-all
                                        min-h-[84px] flex flex-col justify-between gap-2"
                                >
                                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium break-words">
                                        {key
                                            .replace(/([A-Z])/g, " $1")
                                            .replace(/^\w/, c => c.toUpperCase())}
                                    </span>

                                    <span className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-none">
                                        {value}
                                    </span>
                                </Link>
                            );
                        })}
                </div>

                {/* More Link */}
                <div className="flex justify-end mt-4">
                    <Link
                        to={section.link}
                        state={{ query: state?.query }}
                        className="text-blue-600 text-sm font-medium hover:underline"
                    >
                        More →
                    </Link>
                </div>
            </div>
        );
    })}
</div>


        </div>
    );
}
