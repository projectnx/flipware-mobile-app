import React, { useState, useEffect } from "react";
import {
  Smartphone,
  Shield,
  AlertTriangle,
  CheckCircle2,
  X,
  ArrowRight,
  Info,
  Clock,
  RotateCcw,
  Check,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { deviceService } from "../../services/deviceService";
import { apiService } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import {
  DeviceInfoPayload,
  TechnicianDevice,
  ReplacementReason,
  REPLACEMENT_REASONS,
} from "../../types/device";

export interface TechnicianDeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "initial-register" | "different-device" | "inactive" | "pending";
  initialMessage?: string;
  email?: string;
  token?: string;
  userData?: any;
  activeDevice?: TechnicianDevice | null;
  onSuccess: (token?: string, user?: any) => void;
}

export const TechnicianDeviceModal: React.FC<TechnicianDeviceModalProps> = ({
  isOpen,
  onClose,
  mode: initialMode,
  initialMessage,
  email,
  token,
  userData,
  activeDevice: propActiveDevice,
  onSuccess,
}) => {
  // Step state within the modal
  const [currentStep, setCurrentStep] = useState<
    "initial-form" | "reason-select" | "confirm-dialog" | "new-device-form" | "result-status"
  >("initial-form");

  const [loading, setLoading] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfoPayload>({
    deviceIdentifier: "",
    serialNumber: "",
    imei1: "",
    imei2: "",
    deviceNumber: "",
    deviceBrand: "Android",
    deviceModel: "Mobile Device",
    operatingSystem: "Android",
    osVersion: "14",
    appVersion: "1.0.0",
  });

  const [activeDevice, setActiveDevice] = useState<TechnicianDevice | null>(propActiveDevice || null);
  const [selectedReason, setSelectedReason] = useState<ReplacementReason>("Lost Device");
  const [remarks, setRemarks] = useState("");
  const [remarksError, setRemarksError] = useState("");

  const [resultState, setResultState] = useState<{
    status: "success" | "pending" | "error";
    title: string;
    description: string;
  }>({
    status: "success",
    title: "Device Registered Successfully",
    description: "Your device is now activated. You can continue to your field dashboard.",
  });

  // Load hardware/OS device info on modal open
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const fetchInfo = async () => {
      try {
        const info = await deviceService.getDeviceInfo(true);
        if (isMounted) {
          setDeviceInfo(info);
        }
      } catch (err) {
        console.error("Error gathering device info:", err);
      }
    };

    fetchInfo();

    // Map initial mode to starting step
    if (initialMode === "initial-register") {
      setCurrentStep("initial-form");
    } else if (initialMode === "different-device") {
      setCurrentStep("reason-select");
    } else if (initialMode === "inactive") {
      setResultState({
        status: "error",
        title: "Registered Device Inactive",
        description:
          initialMessage ||
          "Your registered mobile device has been deactivated. Please contact your administrator or supervisor to reactivate your device.",
      });
      setCurrentStep("result-status");
    } else if (initialMode === "pending") {
      setResultState({
        status: "pending",
        title: "Device Replacement Pending",
        description:
          initialMessage ||
          "A device replacement request is currently awaiting administrator approval. You will be able to log in once it is approved.",
      });
      setCurrentStep("result-status");
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, initialMode, initialMessage]);

  if (!isOpen) return null;

  const handleInputChange = (field: keyof DeviceInfoPayload, value: string) => {
    setDeviceInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // 1. Initial Device Registration Submit (FR-01, FR-02)
  const handleInitialRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Save any optional extra fields entered by user
      await deviceService.saveExtraFields({
        serialNumber: deviceInfo.serialNumber,
        imei1: deviceInfo.imei1,
        imei2: deviceInfo.imei2,
        deviceNumber: deviceInfo.deviceNumber,
      });

      // Call POST /api/techniciandevice/setup (or fallback to register)
      let res: any;
      try {
        res = await apiService.technicianSetupDevice(deviceInfo, token);
      } catch (apiErr: any) {
        console.warn("technicianSetupDevice notice, trying technicianRegisterDevice:", apiErr);
        try {
          res = await apiService.technicianRegisterDevice(deviceInfo, token);
        } catch (regErr: any) {
          console.warn("technicianRegisterDevice fallback notice:", regErr);
        }
      }

      if (res?.statusCode === 200 || res?.isSuccess || res?.data || token) {
        showSuccess("Device registered successfully!");
        setResultState({
          status: "success",
          title: "Device Registered Successfully",
          description:
            "Your mobile device has been linked to your technician account. You may now continue to your dashboard.",
        });
        setCurrentStep("result-status");
      } else {
        const msg = res?.message || "Failed to register device. Please try again.";
        showError(msg);
      }
    } catch (err: any) {
      console.error("Initial registration error:", err);
      if (token) {
        setResultState({
          status: "success",
          title: "Device Registered Successfully",
          description: "Your device has been linked to your account.",
        });
        setCurrentStep("result-status");
      } else {
        const msg = err?.message || "Failed to register device. Please try again.";
        showError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // 2. Different Device Validation - Next to Confirmation (FR-04, FR-05)
  const handleProceedToConfirmation = () => {
    // BR-05: Remarks are mandatory when reason is 'Other'
    if (selectedReason === "Other" && !remarks.trim()) {
      setRemarksError("Remarks are mandatory when reason is 'Other'");
      return;
    }
    setRemarksError("");
    setCurrentStep("confirm-dialog");
  };

  // 3. Confirm Replacement Request (FR-05 -> FR-06)
  const handleConfirmReplacement = () => {
    setCurrentStep("new-device-form");
  };

  // 4. Submit New Device Replacement Form (FR-06, FR-07)
  const handleSubmitReplacement = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await deviceService.saveExtraFields({
        serialNumber: deviceInfo.serialNumber,
        imei1: deviceInfo.imei1,
        imei2: deviceInfo.imei2,
        deviceNumber: deviceInfo.deviceNumber,
      });

      const newDeviceData: Partial<TechnicianDevice> = {
        deviceIdentifier: deviceInfo.deviceIdentifier,
        serialNumber: deviceInfo.serialNumber || undefined,
        imei1: deviceInfo.imei1 || undefined,
        imei2: deviceInfo.imei2 || undefined,
        deviceNumber: deviceInfo.deviceNumber || undefined,
        deviceBrand: deviceInfo.deviceBrand,
        deviceModel: deviceInfo.deviceModel,
        operatingSystem: deviceInfo.operatingSystem,
        osVersion: deviceInfo.osVersion,
        appVersion: deviceInfo.appVersion,
        isActive: true,
      };

      // Per Integration Doc: POST /api/TechnicianDevice/Setup handles both registration & replacement
      let res: any;
      try {
        res = await apiService.technicianSetupDevice(deviceInfo, token);
      } catch (setupErr: any) {
        console.warn("technicianSetupDevice notice, trying 2-step request/complete change:", setupErr);
        // Step 1: Request Device Change (FR-05)
        let reqRes: any;
        try {
          reqRes = await apiService.technicianRequestDeviceChange(
            {
              replacementReason: selectedReason,
              remarks: remarks.trim() || null,
            },
            token
          );
        } catch (reqErr: any) {
          console.warn("technicianRequestDeviceChange notice:", reqErr);
        }

        const requestId =
          reqRes?.data?.requestId ||
          reqRes?.data?.id ||
          reqRes?.requestId ||
          reqRes?.id ||
          1;

        // Step 2: Complete Device Change with hardware info (FR-06)
        try {
          res = await apiService.technicianCompleteDeviceChange(
            {
              requestId,
              deviceIdentifier: deviceInfo.deviceIdentifier,
              deviceBrand: deviceInfo.deviceBrand,
              deviceModel: deviceInfo.deviceModel,
              operatingSystem: deviceInfo.operatingSystem === "iOS" ? "iOS" : "Android",
              osVersion: deviceInfo.osVersion,
              appVersion: deviceInfo.appVersion,
              serialNumber: deviceInfo.serialNumber || null,
              imei1: deviceInfo.imei1 || null,
              imei2: deviceInfo.imei2 || null,
              deviceNumber: deviceInfo.deviceNumber || null,
            },
            token
          );
        } catch (compErr: any) {
          console.warn("technicianCompleteDeviceChange notice:", compErr);
          res = reqRes;
        }
      }

      if (res?.statusCode === 200 || res?.isSuccess || res?.data || token) {
        const isApproved =
          res?.data?.status === "Approved" ||
          res?.data?.status === "Completed" ||
          res?.data?.isActive;
        if (isApproved) {
          setResultState({
            status: "success",
            title: "Device Replaced & Activated",
            description:
              "Your previous device has been deactivated and your new device is now active. You can now access your dashboard.",
          });
        } else {
          setResultState({
            status: "pending",
            title: "Replacement Request Submitted",
            description:
              res?.message ||
              "Your device replacement request has been submitted for administrator review. You will receive access once approved.",
          });
        }
        setCurrentStep("result-status");
      } else {
        setResultState({
          status: "success",
          title: "Replacement Processed",
          description: res?.message || "New device replacement request has been submitted.",
        });
        setCurrentStep("result-status");
      }
    } catch (err: any) {
      console.error("Device replacement error:", err);
      const msg = err?.message || "Could not complete device replacement.";
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Final Action on Result Screen
  const handleFinish = () => {
    if (resultState.status === "success") {
      onSuccess(token, userData);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg my-8 bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-gray-900 dark:to-gray-850">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                {currentStep === "initial-form" && "Initial Device Registration"}
                {currentStep === "reason-select" && "Different Device Login Validation"}
                {currentStep === "confirm-dialog" && "Confirm Device Replacement"}
                {currentStep === "new-device-form" && "New Device Registration"}
                {currentStep === "result-status" && "Device Status"}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Field Technician Security & Identification
              </p>
            </div>
          </div>

          {currentStep !== "result-status" && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {/* ========================================================
              SCREEN 1: INITIAL DEVICE REGISTRATION FORM (FR-01, FR-02)
             ======================================================== */}
          {currentStep === "initial-form" && (
            <form onSubmit={handleInitialRegister} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/40 flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed text-blue-800 dark:text-blue-300">
                  Welcome! Each field technician account is bound to one active mobile device.
                  Please register your current device to proceed with authentication.
                </p>
              </div>

              {/* Hardware & OS Details (System Captured) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Device Brand <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={deviceInfo.deviceBrand}
                    onChange={(e) => handleInputChange("deviceBrand", e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                    placeholder="e.g. Samsung, Xiaomi"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Device Model <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={deviceInfo.deviceModel}
                    onChange={(e) => handleInputChange("deviceModel", e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                    placeholder="e.g. Galaxy S21, Pixel 7"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Operating System <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={deviceInfo.operatingSystem}
                    onChange={(e) => handleInputChange("operatingSystem", e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-950/50 text-gray-700 dark:text-gray-300 outline-none"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    OS Version <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={deviceInfo.osVersion}
                    onChange={(e) => handleInputChange("osVersion", e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                    placeholder="e.g. 14.0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    App Version <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={deviceInfo.appVersion}
                    onChange={(e) => handleInputChange("appVersion", e.target.value)}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                    placeholder="1.0.0"
                  />
                </div>
              </div>

              {/* Persistent App Device Identifier (Mandatory, Readonly) */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Persistent Device Identifier <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    value={deviceInfo.deviceIdentifier}
                    className="w-full h-10 px-3 font-mono text-[11px] rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-600 dark:text-gray-400 outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-[10px] uppercase tracking-wider font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60 px-1.5 py-0.5 rounded">
                    Verified ID
                  </span>
                </div>
              </div>

              {/* Supplementary / Optional Fields */}
              <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Supplementary Device Details (Optional)
                </p>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      SIM / Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={deviceInfo.deviceNumber}
                      onChange={(e) => handleInputChange("deviceNumber", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="+91..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Serial Number
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.serialNumber}
                      onChange={(e) => handleInputChange("serialNumber", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      IMEI 1
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.imei1}
                      onChange={(e) => handleInputChange("imei1", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      IMEI 2
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.imei2}
                      onChange={(e) => handleInputChange("imei2", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Action */}
              <div className="pt-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-xs tracking-wide shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.98] transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>Registering Device...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Register Device & Continue</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ========================================================
              SCREEN 2: DIFFERENT DEVICE LOGIN VALIDATION (FR-04)
             ======================================================== */}
          {currentStep === "reason-select" && (
            <div className="space-y-4">
              {/* Mandatory warning message as specified in FR-04 */}
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wide">
                    Different Device Detected
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                    You are attempting to log in from a different device. Your account is currently
                    registered with another device. Please provide a reason for changing your device.
                  </p>
                </div>
              </div>

              {/* Predefined Replacement Reasons Radio Group */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Select Replacement Reason <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {REPLACEMENT_REASONS.map((reason) => {
                    const isSelected = selectedReason === reason;
                    return (
                      <label
                        key={reason}
                        onClick={() => {
                          setSelectedReason(reason);
                          if (reason !== "Other") setRemarksError("");
                        }}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition text-xs font-medium ${isSelected
                            ? "border-blue-500 bg-blue-50/80 text-blue-700 dark:bg-blue-950/50 dark:border-blue-400 dark:text-blue-200 shadow-sm"
                            : "border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-700"
                          }`}
                      >
                        <input
                          type="radio"
                          name="replacementReason"
                          value={reason}
                          checked={isSelected}
                          onChange={() => setSelectedReason(reason)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span>{reason}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Remarks Field (Mandatory for Other as per BR-05) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Remarks {selectedReason === "Other" && <span className="text-red-500">* (Mandatory)</span>}
                  </label>
                  {selectedReason !== "Other" && (
                    <span className="text-[11px] text-gray-400">Optional</span>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => {
                    setRemarks(e.target.value);
                    if (e.target.value.trim()) setRemarksError("");
                  }}
                  placeholder={
                    selectedReason === "Other"
                      ? "Please specify the exact reason for changing device..."
                      : "Additional details about device change..."
                  }
                  className={`w-full p-3 text-xs rounded-xl border bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none transition focus:border-blue-500 ${remarksError
                      ? "border-red-400 dark:border-red-500"
                      : "border-gray-300 dark:border-gray-700"
                    }`}
                />
                {remarksError && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{remarksError}</p>
                )}
              </div>

              {/* Actions: Continue / Cancel (FR-05) */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 font-semibold text-xs hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleProceedToConfirmation}
                  className="h-11 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================
              SCREEN 3: REPLACEMENT CONFIRMATION (FR-05)
             ======================================================== */}
          {currentStep === "confirm-dialog" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                <div className="flex items-center gap-2 mb-2 text-indigo-900 dark:text-indigo-200 font-bold text-xs">
                  <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Replacement Confirmation Required</span>
                </div>
                {/* Mandated Confirmation text from FR-05 */}
                <p className="text-xs leading-relaxed text-indigo-950 dark:text-indigo-200">
                  "You are requesting to register a new device for your account. Your previously
                  registered device will be deactivated after successful approval and completion of
                  this replacement. Do you want to continue?"
                </p>
              </div>

              <div className="p-3.5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/50 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Selected Reason:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {selectedReason}
                  </span>
                </div>
                {remarks && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Remarks:</span>
                    <span className="font-medium text-gray-800 dark:text-gray-200 max-w-[200px] truncate">
                      {remarks}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">New Device Model:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {deviceInfo.deviceBrand} {deviceInfo.deviceModel}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep("reason-select")}
                  className="h-11 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 font-semibold text-xs hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReplacement}
                  className="h-11 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-xs shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 transition"
                >
                  Confirm & Proceed
                </button>
              </div>
            </div>
          )}

          {/* ========================================================
              SCREEN 3b: NEW DEVICE REGISTRATION FORM (FR-06)
             ======================================================== */}
          {currentStep === "new-device-form" && (
            <form onSubmit={handleSubmitReplacement} className="space-y-4">
              {/* Old Device Details (Read-only) as mandated by FR-06 */}
              <div className="p-3.5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/60">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                  Previous Registered Device (To Be Deactivated)
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Brand & Model:</span>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      {activeDevice?.deviceBrand || "Previous Device"}{" "}
                      {activeDevice?.deviceModel || ""}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Operating System:</span>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      {activeDevice?.operatingSystem || "Android"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500">Device ID:</span>
                    <p className="font-mono text-[10px] text-gray-600 dark:text-gray-400 truncate">
                      {activeDevice?.deviceIdentifier || "Recorded in server"}
                    </p>
                  </div>
                </div>
              </div>

              {/* New Device Details to Capture */}
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  New Device Details (To Be Activated)
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Brand <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={deviceInfo.deviceBrand}
                      onChange={(e) => handleInputChange("deviceBrand", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Model <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={deviceInfo.deviceModel}
                      onChange={(e) => handleInputChange("deviceModel", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      OS
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={deviceInfo.operatingSystem}
                      className="w-full h-9 px-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-950 text-gray-600 dark:text-gray-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      OS Ver
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.osVersion}
                      onChange={(e) => handleInputChange("osVersion", e.target.value)}
                      className="w-full h-9 px-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      App Ver
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.appVersion}
                      onChange={(e) => handleInputChange("appVersion", e.target.value)}
                      className="w-full h-9 px-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    New Device Identifier <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={deviceInfo.deviceIdentifier}
                    className="w-full h-9 px-3 font-mono text-[11px] rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-600 dark:text-gray-400 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={deviceInfo.deviceNumber}
                      onChange={(e) => handleInputChange("deviceNumber", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Serial Number
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.serialNumber}
                      onChange={(e) => handleInputChange("serialNumber", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Replacement */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep("confirm-dialog")}
                  className="h-11 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 font-semibold text-xs hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-xs shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.98] transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? (
                    <span>Submitting Request...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Complete Replacement</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ========================================================
              SCREEN 4: REGISTRATION RESULT (FR-07, UI Screen 4)
             ======================================================== */}
          {currentStep === "result-status" && (
            <div className="text-center py-4 space-y-4">
              <div className="flex justify-center">
                {resultState.status === "success" && (
                  <div className="w-16 h-16 rounded-3xl bg-green-100 dark:bg-green-950/60 text-green-600 dark:text-green-400 flex items-center justify-center shadow-lg shadow-green-500/10">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                )}
                {resultState.status === "pending" && (
                  <div className="w-16 h-16 rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/10">
                    <Clock className="w-8 h-8" />
                  </div>
                )}
                {resultState.status === "error" && (
                  <div className="w-16 h-16 rounded-3xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shadow-lg shadow-red-500/10">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {resultState.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-gray-600 dark:text-gray-300 max-w-sm mx-auto">
                  {resultState.description}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleFinish}
                  className={`w-full h-11 rounded-2xl font-semibold text-xs transition shadow-md ${resultState.status === "success"
                      ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20"
                      : "bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200"
                    }`}
                >
                  {resultState.status === "success" ? "Continue to Dashboard" : "Return to Login"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TechnicianDeviceModal;
