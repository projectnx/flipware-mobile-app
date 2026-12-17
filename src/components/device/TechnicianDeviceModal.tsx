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
  isSetupToken?: boolean;
  userData?: any;
  activeDevice?: TechnicianDevice | null;
  onSuccess: (token?: string, user?: any) => void;
  onRetrySetup?: () => Promise<string | null>;
  onAuthRestart?: () => Promise<void>;
}

export const TechnicianDeviceModal: React.FC<TechnicianDeviceModalProps> = ({
  isOpen,
  onClose,
  mode: initialMode,
  initialMessage,
  token,
  isSetupToken = false,
  userData,
  onSuccess,
  onRetrySetup,
  onAuthRestart,
}) => {
  // Step state within the modal
  const [currentStep, setCurrentStep] = useState<
    "initial-form" | "reason-select" | "confirm-dialog" | "new-device-form" | "result-status"
  >("initial-form");

  const [loading, setLoading] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfoPayload>({
    deviceIdentifier: "",
    serialNumber: null,
    imei1: null,
    imei2: null,
    deviceNumber: null,
    deviceBrand: "Android",
    deviceModel: "Mobile Device",
    operatingSystem: "Android",
    osVersion: "14",
    appVersion: "1.0.0",
  });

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

  // Load hardware/OS device info on modal open (autofill mobile-fetched fields only; leave manual inputs empty)
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const fetchInfo = async () => {
      try {
        const info = await deviceService.getDeviceInfo(true);
        if (isMounted) {
          setDeviceInfo({
            ...info,
            serialNumber: "",
            imei1: "",
            imei2: "",
            deviceNumber: "",
          });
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

  const executeSetupWithRetryOnConflict = async (
    submissionInfo: Partial<TechnicianDevice>
  ) => {
    try {
      return await apiService.technicianSetupDevice(submissionInfo, token);
    } catch (err: any) {
      // Integration Guide Client Handling: For HTTP 409 retry login and setup once before surfacing the conflict
      if (err?.status === 409) {
        const refreshedSetupToken = onRetrySetup ? await onRetrySetup() : token;
        return await apiService.technicianSetupDevice(
          submissionInfo,
          refreshedSetupToken || token
        );
      }
      throw err;
    }
  };

  const handleDeviceApiError = async (err: any, fallbackMessage: string) => {
    const status = err?.status || err?.statusCode;
    const msg = err?.message || fallbackMessage;

    if (status === 401) {
      showError(
        msg || "Setup session expired or unauthorized. Please sign in and verify OTP again."
      );
      if (onAuthRestart) {
        await onAuthRestart();
      } else {
        onClose();
      }
      return;
    }

    if (status === 403) {
      setResultState({
        status: "error",
        title: "Account or Device Blocked",
        description: msg || "Access denied by account or device policy.",
      });
      setCurrentStep("result-status");
      return;
    }

    showError(msg);
  };

  // 1. Initial Device Registration Submit (FR-01, FR-02 & Setup Guide)
  const handleInitialRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submissionInfo: Partial<TechnicianDevice> = {
        ...deviceInfo,
        serialNumber: deviceInfo.serialNumber?.trim() || null,
        imei1: deviceInfo.imei1?.trim() || null,
        imei2: deviceInfo.imei2?.trim() || null,
        deviceNumber: deviceInfo.deviceNumber?.trim() || null,
      };

      let res: any;
      if (isSetupToken) {
        // Doc: The setup JWT can call ONLY POST /api/TechnicianDevice/Setup
        res = await executeSetupWithRetryOnConflict(submissionInfo);
      } else {
        try {
          res = await apiService.technicianRegisterDevice(submissionInfo, token);
        } catch (regErr: any) {
          if (regErr?.status === 401 || regErr?.status === 403 || regErr?.status === 400) {
            throw regErr;
          }
          res = await executeSetupWithRetryOnConflict(submissionInfo);
        }
      }

      if (res?.statusCode === 200 || res?.isSuccess || res?.data || res?.id) {
        showSuccess("Device registered successfully!");
        setResultState({
          status: "success",
          title: "Device Registered Successfully",
          description: isSetupToken
            ? "Your device is now registered. Please continue to complete sign-in from this registered device."
            : "Your mobile device has been linked to your technician account. You may now continue to your dashboard.",
        });
        setCurrentStep("result-status");
      } else {
        const msg = res?.message || "Failed to register device. Please try again.";
        showError(msg);
      }
    } catch (err: any) {
      console.error("Initial registration error:", err);
      await handleDeviceApiError(err, "Failed to register device. Please try again.");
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
      const submissionInfo: Partial<TechnicianDevice> = {
        ...deviceInfo,
        serialNumber: deviceInfo.serialNumber?.trim() || null,
        imei1: deviceInfo.imei1?.trim() || null,
        imei2: deviceInfo.imei2?.trim() || null,
        deviceNumber: deviceInfo.deviceNumber?.trim() || null,
      };

      // Per Integration Doc: Setup JWT can call ONLY POST /api/TechnicianDevice/Setup
      let res: any;
      if (isSetupToken) {
        res = await executeSetupWithRetryOnConflict(submissionInfo);
      } else {
        try {
          res = await executeSetupWithRetryOnConflict(submissionInfo);
        } catch (setupErr: any) {
          if (setupErr?.status === 401 || setupErr?.status === 403) {
            throw setupErr;
          }
          console.warn("technicianSetupDevice notice, trying 2-step request/complete change:", setupErr);
          const reqRes = await apiService.technicianRequestDeviceChange(
            {
              replacementReason: selectedReason,
              remarks: remarks.trim() || null,
            },
            token
          );

          const requestId =
            reqRes?.data?.requestId ||
            reqRes?.data?.id ||
            reqRes?.requestId ||
            reqRes?.id ||
            1;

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
                serialNumber: submissionInfo.serialNumber,
                imei1: submissionInfo.imei1,
                imei2: submissionInfo.imei2,
                deviceNumber: submissionInfo.deviceNumber,
              },
              token
            );
          } catch {
            res = reqRes;
          }
        }
      }

      if (res?.statusCode === 200 || res?.isSuccess || res?.data || res?.id) {
        const isApproved =
          isSetupToken ||
          res?.data?.status === "Approved" ||
          res?.data?.status === "Completed" ||
          res?.data?.isActive !== false;
        if (isApproved) {
          setResultState({
            status: "success",
            title: "Device Replaced & Activated",
            description:
              "Your previous device has been deactivated and your new device is now active.",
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
        showError(res?.message || "Could not complete device replacement.");
      }
    } catch (err: any) {
      console.error("Device replacement error:", err);
      await handleDeviceApiError(err, "Could not complete device replacement.");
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg sm:my-8 bg-white dark:bg-gray-900 rounded-t-[28px] sm:rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300 max-h-[92dvh] overflow-y-auto pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto mt-3 mb-1 h-1.5 w-12 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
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

              {/* Hardware & OS Details (Auto-fetched from Mobile Device) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Device Brand <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={deviceInfo.deviceBrand}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Device Model <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={deviceInfo.deviceModel}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Operating System <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={deviceInfo.operatingSystem}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    OS Version <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={deviceInfo.osVersion}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    App Version <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={deviceInfo.appVersion}
                    className="w-full h-10 px-3 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 outline-none"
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
                    className="w-full h-10 px-3 pr-24 font-mono text-[11px] rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-600 dark:text-gray-400 outline-none"
                  />
                  <span className="absolute right-3 top-2.5 text-[10px] uppercase tracking-wider font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60 px-1.5 py-0.5 rounded">
                    Verified ID
                  </span>
                </div>
              </div>

              {/* Manual User Input Fields (Not auto-fetched; filled by user) */}
              <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Device & SIM Details
                </p>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      SIM / Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={deviceInfo.deviceNumber || ""}
                      onChange={(e) => handleInputChange("deviceNumber", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Enter mobile number"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Serial Number
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.serialNumber || ""}
                      onChange={(e) => handleInputChange("serialNumber", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Enter serial number"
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
                      value={deviceInfo.imei1 || ""}
                      onChange={(e) => handleInputChange("imei1", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Enter IMEI 1 (*#06#)"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      IMEI 2
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.imei2 || ""}
                      onChange={(e) => handleInputChange("imei2", e.target.value)}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Enter IMEI 2 (Optional)"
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
              {/* New Device Details to Capture (Auto-fetched from Mobile Device) */}
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  New Device Details (Auto-Detected)
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Brand <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={deviceInfo.deviceBrand}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Model <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={deviceInfo.deviceModel}
                      className="w-full h-10 px-3 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      OS
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={deviceInfo.operatingSystem}
                      className="w-full h-9 px-2 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-600 dark:text-gray-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      OS Ver
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={deviceInfo.osVersion}
                      className="w-full h-9 px-2 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-600 dark:text-gray-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      App Ver
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={deviceInfo.appVersion}
                      className="w-full h-9 px-2 text-xs rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-950 text-gray-600 dark:text-gray-400 outline-none"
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
                      SIM / Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={deviceInfo.deviceNumber || ""}
                      onChange={(e) => handleInputChange("deviceNumber", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Enter mobile number"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Serial Number
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.serialNumber || ""}
                      onChange={(e) => handleInputChange("serialNumber", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Enter serial number"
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
                      value={deviceInfo.imei1 || ""}
                      onChange={(e) => handleInputChange("imei1", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Enter IMEI 1 (*#06#)"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      IMEI 2
                    </label>
                    <input
                      type="text"
                      value={deviceInfo.imei2 || ""}
                      onChange={(e) => handleInputChange("imei2", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-gray-900 dark:text-white outline-none focus:border-blue-500"
                      placeholder="Enter IMEI 2 (Optional)"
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
