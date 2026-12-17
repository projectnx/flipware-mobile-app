import React, { useState, useEffect } from "react";
import {
  Smartphone,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  RefreshCw,
  Calendar,
  Layers,
  Info,
  ArrowRight,
  Plus,
  QrCode,
  X,
} from "lucide-react";
import { apiService } from "../../services/api";
import { deviceService } from "../../services/deviceService";
import { TechnicianDevice, TechnicianDeviceChangeRequest } from "../../types/device";
import { TechnicianDeviceModal } from "./TechnicianDeviceModal";
import { useAuth } from "../../contexts/AuthContext";
import { format } from "date-fns";

export const TechnicianDeviceHistory: React.FC = () => {
  const { user } = useAuth();
  const [currentDevice, setCurrentDevice] = useState<TechnicianDevice | null>(null);
  const [localDevice, setLocalDevice] = useState<TechnicianDevice | null>(null);
  const [history, setHistory] = useState<TechnicianDeviceChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"initial-register" | "different-device">("different-device");
  const [showQrModal, setShowQrModal] = useState(false);

  const loadDeviceData = async () => {
    setLoading(true);
    try {
      // 1. Always fetch THIS physical phone's live hardware info first
      const localInfo = await deviceService.getDeviceInfo(true);
      const liveLocalDevice: TechnicianDevice = {
        deviceIdentifier: localInfo.deviceIdentifier,
        deviceBrand: localInfo.deviceBrand,
        deviceModel: localInfo.deviceModel,
        operatingSystem: localInfo.operatingSystem,
        osVersion: localInfo.osVersion,
        appVersion: localInfo.appVersion,
        serialNumber: localInfo.serialNumber,
        deviceNumber: localInfo.deviceNumber,
        isActive: true,
        status: "Active",
        registrationDate: new Date().toISOString(),
      };
      setLocalDevice(liveLocalDevice);

      // 2. Fetch server-registered device for comparison
      let serverDevice: TechnicianDevice | null = null;
      try {
        const currentRes = await apiService.technicianGetCurrentDevice();
        if (currentRes?.data) {
          serverDevice = currentRes.data;
        }
      } catch (err) {
        console.warn("Could not fetch current device from server:", err);
      }

      setCurrentDevice(serverDevice);

      // 3. Fetch device replacement and registration history
      try {
        const historyRes = await apiService.technicianGetDeviceHistory(user?.id);
        if (Array.isArray(historyRes?.data)) {
          setHistory(historyRes.data);
        } else if (Array.isArray(historyRes)) {
          setHistory(historyRes);
        }
      } catch (err) {
        console.warn("Could not fetch device history from server:", err);
      }
    } catch (err) {
      console.error("Error loading device information:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeviceData();
  }, [user?.id]);

  const handleRequestChange = () => {
    setModalMode("different-device");
    setIsModalOpen(true);
  };

  const getStatusBadge = (status?: string, isActive?: boolean) => {
    if (isActive || status === "Active" || status === "Approved" || status === "Completed") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {status || "Active"}
        </span>
      );
    }
    if (status === "Pending") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          <Clock className="w-3.5 h-3.5" />
          Pending Approval
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
        {status || "Inactive"}
      </span>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6 max-w-5xl mx-auto pb-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 sm:p-6 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white shadow-lg shadow-blue-500/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold mb-2 backdrop-blur-sm">
            <Shield className="w-3.5 h-3.5" />
            <span>Field Technician Device Security</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Device Registration & History</h1>
          <p className="mt-1 text-xs text-blue-100 max-w-xl">
            Each technician account is uniquely bound to one active registered device. Login attempts
            from other devices require a replacement request with an audit reason.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={loadDeviceData}
            disabled={loading}
            className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 transition text-white border border-white/20 flex-shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleRequestChange}
            className="flex-1 sm:flex-none h-11 px-4 rounded-2xl bg-white text-blue-700 font-semibold text-xs shadow-md shadow-black/10 hover:bg-blue-50 active:scale-95 transition flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Request Device Change</span>
          </button>
        </div>
      </div>

      {/* Current Phone Mismatch Alert */}
      {localDevice &&
        currentDevice &&
        localDevice.deviceIdentifier !== currentDevice.deviceIdentifier && (
          <div className="rounded-3xl border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Different Physical Device Detected
                </h3>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                  This phone is <span className="font-semibold">{localDevice.deviceBrand} {localDevice.deviceModel}</span>{" "}
                  ({localDevice.operatingSystem} {localDevice.osVersion}) with ID{" "}
                  <code className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">
                    {localDevice.deviceIdentifier}
                  </code>
                  , while your account is registered to{" "}
                  <span className="font-semibold">{currentDevice.deviceBrand} {currentDevice.deviceModel}</span>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRequestChange}
              className="h-10 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs whitespace-nowrap transition flex-shrink-0"
            >
              Switch To This Device
            </button>
          </div>
        )}

      {/* Current Physical Device Card (Always reflects THIS phone's live hardware) */}
      {(() => {
        const isMatched =
          Boolean(localDevice?.deviceIdentifier) &&
          Boolean(currentDevice?.deviceIdentifier) &&
          localDevice?.deviceIdentifier === currentDevice?.deviceIdentifier;
        const displayDevice: TechnicianDevice | null = localDevice
          ? {
              ...localDevice,
              ...(isMatched && currentDevice
                ? {
                    registrationDate: currentDevice.registrationDate,
                    deviceNumber: currentDevice.deviceNumber,
                    serialNumber: currentDevice.serialNumber,
                    status: currentDevice.status,
                    isActive: currentDevice.isActive,
                  }
                : { status: currentDevice ? "Pending" : "Active" }),
            }
          : currentDevice;

        return (
          <div className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-100 dark:border-gray-800 gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                      {displayDevice?.deviceBrand || "Current Device"} {displayDevice?.deviceModel || ""}
                    </h2>
                    {getStatusBadge(displayDevice?.status, displayDevice?.isActive)}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Current Physical Mobile Device
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-950/60 border border-gray-100 dark:border-gray-800">
                <span className="text-gray-500 dark:text-gray-400">Operating System</span>
                <p className="font-semibold text-gray-900 dark:text-white mt-1">
                  {displayDevice?.operatingSystem || "Android"} (v{displayDevice?.osVersion || "14"})
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-950/60 border border-gray-100 dark:border-gray-800">
                <span className="text-gray-500 dark:text-gray-400">App Version</span>
                <p className="font-semibold text-gray-900 dark:text-white mt-1">
                  v{displayDevice?.appVersion || "1.0.0"}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-950/60 border border-gray-100 dark:border-gray-800">
                <span className="text-gray-500 dark:text-gray-400">Registered On</span>
                <p className="font-semibold text-gray-900 dark:text-white mt-1">
                  {displayDevice?.registrationDate
                    ? format(new Date(displayDevice.registrationDate), "dd MMM yyyy")
                    : "Active"}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-950/60 border border-gray-100 dark:border-gray-800">
                <span className="text-gray-500 dark:text-gray-400">SIM / Phone</span>
                <p className="font-semibold text-gray-900 dark:text-white mt-1">
                  {displayDevice?.deviceNumber || "Not Specified"}
                </p>
              </div>
            </div>

            {/* Device ID and Serial info */}
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-gray-500 dark:text-gray-400 font-medium">Device Identifier:</span>
                <code className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-mono text-[11px]">
                  {displayDevice?.deviceIdentifier || "Verified Application ID"}
                </code>
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 font-semibold text-[11px] transition ml-1"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>View QR</span>
                </button>
              </div>
              {displayDevice?.serialNumber && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Serial No:</span>
                  <span className="font-mono text-gray-800 dark:text-gray-200">
                    {displayDevice.serialNumber}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Screen 5: Device Replacement & Registration History Audit Table */}
      <div className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Device Replacement & Audit History
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Complete historical record of registered and replaced devices (FR-08)
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
            {history.length} Record{history.length === 1 ? "" : "s"}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-10 px-4 rounded-2xl bg-gray-50 dark:bg-gray-950/50 border border-dashed border-gray-200 dark:border-gray-800">
            <Smartphone className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
              No previous replacement records found.
            </p>
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
              Your currently registered device is your initial verified mobile unit.
            </p>
          </div>
        ) : (
          <>
            <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-800">
              {history.map((item, idx) => (
                <div key={item.id || idx} className="p-4 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {item.replacementReason}
                      </div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400">
                        {item.requestDate
                          ? format(new Date(item.requestDate), "dd MMM yyyy, HH:mm")
                          : "—"}
                      </div>
                    </div>
                    <div className="shrink-0">{getStatusBadge(item.status)}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-950/60 p-2.5 rounded-xl">
                    <div>
                      <span className="text-gray-400 block">Old Device</span>
                      <span className="font-medium">
                        {item.oldDevice
                          ? `${item.oldDevice.deviceBrand} ${item.oldDevice.deviceModel}`
                          : `Device #${item.oldDeviceId || "Previous"}`}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">New Device</span>
                      <span className="font-medium">
                        {item.newDevice
                          ? `${item.newDevice.deviceBrand} ${item.newDevice.deviceModel}`
                          : `Device #${item.newDeviceId || "New"}`}
                      </span>
                    </div>
                  </div>
                  {item.remarks && (
                    <div className="text-gray-500 text-[11px]">Remarks: {item.remarks}</div>
                  )}
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-950/60 text-gray-500 dark:text-gray-400 font-semibold border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className="py-3 px-4">Request Date</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Old Device</th>
                  <th className="py-3 px-4">New Device</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {history.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/50 transition">
                    <td className="py-3.5 px-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                      {item.requestDate
                        ? format(new Date(item.requestDate), "dd MMM yyyy, HH:mm")
                        : "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {item.replacementReason}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 dark:text-gray-400">
                      {item.oldDevice
                        ? `${item.oldDevice.deviceBrand} ${item.oldDevice.deviceModel}`
                        : `Device #${item.oldDeviceId || "Previous"}`}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 dark:text-gray-400">
                      {item.newDevice
                        ? `${item.newDevice.deviceBrand} ${item.newDevice.deviceModel}`
                        : `Device #${item.newDeviceId || "New"}`}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="py-3.5 px-4 text-gray-500 max-w-xs truncate">
                      {item.remarks || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Modal for Device Change from Dashboard */}
      {isModalOpen && (
        <TechnicianDeviceModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          mode={modalMode}
          activeDevice={currentDevice}
          onSuccess={() => {
            setIsModalOpen(false);
            loadDeviceData();
          }}
        />
      )}

      {/* QR Code Modal for Device Verification */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-sm bg-white dark:bg-gray-900 rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto shadow-2xl border border-gray-100 dark:border-gray-800 text-center pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 mb-3">
              <QrCode className="w-6 h-6" />
            </div>

            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Device Identifier QR Code
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-4">
              Scan this QR code during supervisor audit or device verification
            </p>

            <div className="inline-block p-4 bg-white rounded-2xl shadow-inner border border-gray-200 mx-auto">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                  localDevice?.deviceIdentifier || currentDevice?.deviceIdentifier || "Flipware-Device"
                )}`}
                alt="Device QR Code"
                className="w-48 h-48 object-contain"
              />
            </div>

            <div className="mt-4 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-mono text-[11px] break-all">
              {localDevice?.deviceIdentifier || currentDevice?.deviceIdentifier}
            </div>

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="mt-4 w-full h-10 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold text-xs transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TechnicianDeviceHistory;
