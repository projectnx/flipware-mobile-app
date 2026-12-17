import React, { useState } from "react";
import {
  ShieldAlert,
  GitBranch,
  CalendarDays,
  Activity,
} from "lucide-react";
import SLAPolicyMaster from "./SLAPolicyMaster";
import SLAEscalationMaster from "./SLAEscalationMaster";
import SLABusinessCalendarMaster from "./SLABusinessCalendarMaster";
import SLAInstanceMonitor from "./SLAInstanceMonitor";
import { apiService } from "../../../services/api";
import { SLAPolicy } from "../../../types/sla";

const SLAManagement = () => {
  const [activeTab, setActiveTab] = useState<string>("calendars");
  const [selectedPolicyForEscalation, setSelectedPolicyForEscalation] = useState<number | null>(null);

  const tabs = [
    { id: "calendars", name: "Business Calendars", icon: CalendarDays },
    { id: "policies", name: "SLA Policies", icon: ShieldAlert },
    { id: "escalations", name: "SLA Escalation", icon: GitBranch },
    { id: "instances", name: "SLA Instances", icon: Activity },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);

    // Explicitly trigger corresponding tab API immediately on tab click
    if (tabId === "calendars") {
      apiService.getSLABusinessCalendars({ PageSize: 10 });
    } else if (tabId === "policies") {
      apiService.getSLAPolicies({ PageSize: 10 });
    } else if (tabId === "escalations") {
      // Direct SLA Escalation APIs
      apiService.getEscalationActions();
      const policyIdToQuery = selectedPolicyForEscalation || 1;
      apiService.getSLAEscalationLevelsByPolicy(policyIdToQuery);
    } else if (tabId === "instances") {
      // Direct SLA Instances APIs
      apiService.getSLAInstances({ PageNumber: 1, PageSize: 10 });
      apiService.getSLAStatusList();
    }
  };

  const handleManageEscalation = (policy: SLAPolicy) => {
    setSelectedPolicyForEscalation(policy.id);
    handleTabClick("escalations");
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "calendars":
        return <SLABusinessCalendarMaster key="calendars" />;
      case "policies":
        return <SLAPolicyMaster key="policies" onManageEscalation={handleManageEscalation} />;
      case "escalations":
        return (
          <SLAEscalationMaster
            key={`escalations-${selectedPolicyForEscalation || "all"}`}
            initialPolicyId={selectedPolicyForEscalation}
          />
        );
      case "instances":
        return <SLAInstanceMonitor key="instances" />;
      default:
        return null;
    }
  };

  return (
    <div className="">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            SLA Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Configure business calendars, SLA policies, escalation rules, and live tracking
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mt-4">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-5 sm:space-x-8 px-3 sm:px-6 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`py-4 px-1 border-b-2 text-sm flex items-center whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400 font-medium"
                      : "border-transparent text-gray-900 dark:text-gray-300 hover:text-gray-700 dark:hover:text-white hover:border-gray-300"
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-3 sm:p-6">{renderTabContent()}</div>
      </div>
    </div>
  );
};

export default SLAManagement;