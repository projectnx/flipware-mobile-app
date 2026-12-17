import React, { useState, useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import {
  X,
  FileDown,
  Camera,
  MapPin,
  CheckCircle2,
  Calendar,
  User,
  Clock,
  Briefcase,
  AlertCircle,
  FileText,
  Upload,
  Trash2,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Sparkles,
  Save,
  Image as ImageIcon,
} from "lucide-react";
import {
  apiService,
  triggerDownloadBlob,
  previewBlobInNewTab,
} from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import { processPhotoFile, MAX_PHOTO_BYTES } from "../../services/jobCompletionUtils";
import type {
  JobCompletionReportPayload,
  JobReportLogoPayload,
  LogoPosition,
} from "../../types/jobCompletionReport";

interface JobCompletionReportModalProps {
  open: boolean;
  onClose: () => void;
  job: any;
}

interface PhotoState {
  rawBase64: string;
  dataUrl: string;
  fileName: string;
  fileSizeBytes: number;
  caption: string;
  capturedAt: string;
  latitude: string;
  longitude: string;
}

const initialPhotoState = (): PhotoState => ({
  rawBase64: "",
  dataUrl: "",
  fileName: "",
  fileSizeBytes: 0,
  caption: "",
  capturedAt: new Date().toISOString().slice(0, 16),
  latitude: "",
  longitude: "",
});

interface LogoState {
  rawBase64: string;
  dataUrl: string;
  fileName: string;
  fileSizeBytes: number;
  position: LogoPosition;
}

const initialLogoState = (defaultPosition: LogoPosition = "left"): LogoState => ({
  rawBase64: "",
  dataUrl: "",
  fileName: "",
  fileSizeBytes: 0,
  position: defaultPosition,
});

export const positionOptions: { label: string; value: LogoPosition }[] = [
  { label: "Left", value: "left" },
  { label: "Center", value: "center" },
  { label: "Middle", value: "middle" },
  { label: "Right", value: "right" },
];

const LOGO_POSITION_OPTIONS = positionOptions;

export const JobCompletionReportModal: React.FC<JobCompletionReportModalProps> = ({
  open,
  onClose,
  job,
}) => {
  const [activeTab, setActiveTab] = useState<"quick" | "custom">("quick");
  const [downloadingQuick, setDownloadingQuick] = useState(false);
  const [downloadingCustom, setDownloadingCustom] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [loadingCustomData, setLoadingCustomData] = useState(false);
  const [savingCustomData, setSavingCustomData] = useState(false);
  const [customDataLoaded, setCustomDataLoaded] = useState(false);

  // Custom Report Form State
  const [workOrderNumber, setWorkOrderNumber] = useState("");
  const [assetName, setAssetName] = useState("");
  const [assetTag, setAssetTag] = useState("");
  const [rootCause, setRootCause] = useState("");
  const [workPerformed, setWorkPerformed] = useState("");
  const [materialsUsed, setMaterialsUsed] = useState("");
  const [remarks, setRemarks] = useState("");
  const [supervisorName, setSupervisorName] = useState("");
  const [customerAcceptanceName, setCustomerAcceptanceName] = useState("");
  const [gpsAccuracyMetres, setGpsAccuracyMetres] = useState<number | "">(10);
  const [locationCapturedAt, setLocationCapturedAt] = useState(
    new Date().toISOString().slice(0, 16)
  );

  // Photos state
  const [beforePhoto, setBeforePhoto] = useState<PhotoState>(initialPhotoState());
  const [afterPhoto, setAfterPhoto] = useState<PhotoState>(initialPhotoState());

  // Logos state (Logo 1 & Logo 2 from API)
  const [logo1, setLogo1] = useState<LogoState>(initialLogoState("left"));
  const [logo2, setLogo2] = useState<LogoState>(initialLogoState("right"));

  const beforeFileInputRef = useRef<HTMLInputElement>(null);
  const afterFileInputRef = useRef<HTMLInputElement>(null);
  const logo1FileInputRef = useRef<HTMLInputElement>(null);
  const logo2FileInputRef = useRef<HTMLInputElement>(null);

  // Load saved customization from GET /api/jobs/{jobId}/completion-report/custom-data
  const fetchCustomData = async (jobId: number | string) => {
    if (!jobId) return;
    setLoadingCustomData(true);
    try {
      const res = await apiService.getJobCompletionReportCustomData(jobId);
      const customData = res?.data || res;
      if (
        customData &&
        typeof customData === "object" &&
        (customData.workOrderNumber ||
          customData.assetName ||
          customData.workPerformed ||
          customData.beforePhoto ||
          customData.afterPhoto ||
          customData.customerAcceptanceName ||
          customData.rootCause ||
          customData.remarks ||
          customData.supervisorName ||
          customData.materialsUsed ||
          customData.assetTag ||
          customData.logo1 ||
          customData.logo2)
      ) {
        if (customData.workOrderNumber !== undefined && customData.workOrderNumber !== null) setWorkOrderNumber(customData.workOrderNumber);
        if (customData.assetName !== undefined && customData.assetName !== null) setAssetName(customData.assetName);
        if (customData.assetTag !== undefined && customData.assetTag !== null) setAssetTag(customData.assetTag);
        if (customData.rootCause !== undefined && customData.rootCause !== null) setRootCause(customData.rootCause);
        if (customData.workPerformed !== undefined && customData.workPerformed !== null) setWorkPerformed(customData.workPerformed);
        if (customData.materialsUsed !== undefined && customData.materialsUsed !== null) setMaterialsUsed(customData.materialsUsed);
        if (customData.remarks !== undefined && customData.remarks !== null) setRemarks(customData.remarks);
        if (customData.supervisorName !== undefined && customData.supervisorName !== null) setSupervisorName(customData.supervisorName);
        if (customData.customerAcceptanceName !== undefined && customData.customerAcceptanceName !== null) setCustomerAcceptanceName(customData.customerAcceptanceName);
        if (customData.gpsAccuracyMetres != null && customData.gpsAccuracyMetres !== "") {
          setGpsAccuracyMetres(Number(customData.gpsAccuracyMetres));
        }
        if (customData.locationCapturedAt) {
          try {
            setLocationCapturedAt(
              new Date(customData.locationCapturedAt).toISOString().slice(0, 16)
            );
          } catch {
            // Keep current timestamp
          }
        }

        // Before Photo
        if (customData.beforePhoto?.imageBase64) {
          const raw = customData.beforePhoto.imageBase64;
          const cleanRaw = raw.startsWith("data:") ? raw.split(",")[1] || raw : raw;
          const dataUrl = raw.startsWith("data:") ? raw : `data:image/jpeg;base64,${raw}`;
          setBeforePhoto({
            rawBase64: cleanRaw,
            dataUrl: dataUrl,
            fileName: "before_photo.jpg",
            fileSizeBytes: Math.round((cleanRaw.length * 3) / 4),
            caption: customData.beforePhoto.caption || "",
            capturedAt: customData.beforePhoto.capturedAt
              ? new Date(customData.beforePhoto.capturedAt).toISOString().slice(0, 16)
              : new Date().toISOString().slice(0, 16),
            latitude:
              customData.beforePhoto.latitude != null
                ? String(customData.beforePhoto.latitude)
                : "",
            longitude:
              customData.beforePhoto.longitude != null
                ? String(customData.beforePhoto.longitude)
                : "",
          });
        }

        // After Photo
        if (customData.afterPhoto?.imageBase64) {
          const raw = customData.afterPhoto.imageBase64;
          const cleanRaw = raw.startsWith("data:") ? raw.split(",")[1] || raw : raw;
          const dataUrl = raw.startsWith("data:") ? raw : `data:image/jpeg;base64,${raw}`;
          setAfterPhoto({
            rawBase64: cleanRaw,
            dataUrl: dataUrl,
            fileName: "after_photo.jpg",
            fileSizeBytes: Math.round((cleanRaw.length * 3) / 4),
            caption: customData.afterPhoto.caption || "",
            capturedAt: customData.afterPhoto.capturedAt
              ? new Date(customData.afterPhoto.capturedAt).toISOString().slice(0, 16)
              : new Date().toISOString().slice(0, 16),
            latitude:
              customData.afterPhoto.latitude != null
                ? String(customData.afterPhoto.latitude)
                : "",
            longitude:
              customData.afterPhoto.longitude != null
                ? String(customData.afterPhoto.longitude)
                : "",
          });
        }

        // Logo 1
        if (customData.logo1?.imageBase64) {
          const raw = customData.logo1.imageBase64;
          const cleanRaw = raw.startsWith("data:") ? raw.split(",")[1] || raw : raw;
          const dataUrl = raw.startsWith("data:") ? raw : `data:image/png;base64,${raw}`;
          const rawPos = (customData.logo1.position || "").toLowerCase();
          const validPos: LogoPosition = (["left", "center", "middle", "right"].includes(rawPos)
            ? rawPos
            : "left") as LogoPosition;
          setLogo1({
            rawBase64: cleanRaw,
            dataUrl: dataUrl,
            fileName: "logo1.png",
            fileSizeBytes: Math.round((cleanRaw.length * 3) / 4),
            position: validPos,
          });
        }

        // Logo 2
        if (customData.logo2?.imageBase64) {
          const raw = customData.logo2.imageBase64;
          const cleanRaw = raw.startsWith("data:") ? raw.split(",")[1] || raw : raw;
          const dataUrl = raw.startsWith("data:") ? raw : `data:image/png;base64,${raw}`;
          const rawPos = (customData.logo2.position || "").toLowerCase();
          const validPos: LogoPosition = (["left", "center", "middle", "right"].includes(rawPos)
            ? rawPos
            : "right") as LogoPosition;
          setLogo2({
            rawBase64: cleanRaw,
            dataUrl: dataUrl,
            fileName: "logo2.png",
            fileSizeBytes: Math.round((cleanRaw.length * 3) / 4),
            position: validPos,
          });
        }

        setCustomDataLoaded(true);
      }
    } catch (err) {
      console.warn("Could not load custom data for completion report:", err);
    } finally {
      setLoadingCustomData(false);
    }
  };

  // Initialize or reset form when modal opens or job changes
  useEffect(() => {
    if (open && job) {
      setWorkOrderNumber(
        job.workOrderNumber ||
        job.orderNumber ||
        job.referenceNumber ||
        `WO-${job.id}`
      );
      setAssetName(job.assetName || job.category || "");
      setAssetTag(job.assetTag || "");
      setRootCause(job.rootCause || "");
      setWorkPerformed(job.workPerformed || job.description || "");
      setMaterialsUsed(job.materialsUsed || "");
      setRemarks(job.remarks || "");
      setSupervisorName(
        job.supervisorName ||
        job.supervisor?.name ||
        (typeof job.supervisor === "string" ? job.supervisor : "") ||
        ""
      );
      setCustomerAcceptanceName(
        job.customerAcceptanceName ||
        job.clientName ||
        job.customerName ||
        job.contactPerson ||
        ""
      );
      setLocationCapturedAt(new Date().toISOString().slice(0, 16));
      setGpsAccuracyMetres(10);
      setBeforePhoto(initialPhotoState());
      setAfterPhoto(initialPhotoState());
      setLogo1(initialLogoState("left"));
      setLogo2(initialLogoState("right"));
      setCustomDataLoaded(false);
      setActiveTab("quick");

      // Load saved customization for this job
      if (job.id) {
        fetchCustomData(job.id);
      }
    }
  }, [open, job]);

  if (!open || !job) return null;

  // Handler for Quick Stored Download (GET)
  const handleQuickDownload = async (preview: boolean = false) => {
    if (!job?.id) {
      showError("Job ID is missing.");
      return;
    }
    setDownloadingQuick(true);
    try {
      const { blob, fileName } = await apiService.downloadJobCompletionReport(job.id);
      if (preview) {
        await previewBlobInNewTab(blob, fileName);
      } else {
        await triggerDownloadBlob(blob, fileName);
        showSuccess("Job completion report downloaded successfully!");
      }
    } catch (err: any) {
      console.error("Error downloading job completion report:", err);
      if (err?.message) {
        showError(err.message);
      }
    } finally {
      setDownloadingQuick(false);
    }
  };

  // Handler for GPS Auto-detection
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showError("Geolocation is not supported by your browser.");
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const accuracy = Math.round(pos.coords.accuracy);
        setGpsAccuracyMetres(accuracy);
        setLocationCapturedAt(new Date().toISOString().slice(0, 16));

        // Auto-assign to photos if empty
        setBeforePhoto((prev) => ({
          ...prev,
          latitude: prev.latitude || String(pos.coords.latitude),
          longitude: prev.longitude || String(pos.coords.longitude),
        }));
        setAfterPhoto((prev) => ({
          ...prev,
          latitude: prev.latitude || String(pos.coords.latitude),
          longitude: prev.longitude || String(pos.coords.longitude),
        }));

        setDetectingGps(false);
        showSuccess(
          `GPS location captured: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)} (±${accuracy}m)`
        );
      },
      (err) => {
        setDetectingGps(false);
        showError(`Failed to detect location: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Photo Upload Handler
  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "before" | "after"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const processed = await processPhotoFile(file);
      const update = {
        rawBase64: processed.rawBase64,
        dataUrl: processed.dataUrl,
        fileName: processed.fileName,
        fileSizeBytes: processed.fileSizeBytes,
      };

      if (target === "before") {
        setBeforePhoto((prev) => ({ ...prev, ...update }));
      } else {
        setAfterPhoto((prev) => ({ ...prev, ...update }));
      }
      showSuccess(
        `${target === "before" ? "Before" : "After"} photo uploaded (${(processed.fileSizeBytes / (1024 * 1024)).toFixed(2)} MiB).`
      );
    } catch (err: any) {
      showError(err.message || "Failed to process photo.");
    } finally {
      e.target.value = "";
    }
  };

  const handleRemovePhoto = (target: "before" | "after") => {
    if (target === "before") {
      setBeforePhoto(initialPhotoState());
    } else {
      setAfterPhoto(initialPhotoState());
    }
  };

  // Logo Upload Handler
  const handleLogoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "logo1" | "logo2"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const processed = await processPhotoFile(file);
      const update = {
        rawBase64: processed.rawBase64,
        dataUrl: processed.dataUrl,
        fileName: processed.fileName,
        fileSizeBytes: processed.fileSizeBytes,
      };

      if (target === "logo1") {
        setLogo1((prev) => ({ ...prev, ...update }));
      } else {
        setLogo2((prev) => ({ ...prev, ...update }));
      }
      showSuccess(
        `${target === "logo1" ? "Logo 1" : "Logo 2"} uploaded successfully (${(
          processed.fileSizeBytes / 1024
        ).toFixed(1)} KB).`
      );
    } catch (err: any) {
      showError(err.message || "Failed to process logo image.");
    } finally {
      e.target.value = "";
    }
  };

  const handleRemoveLogo = (target: "logo1" | "logo2") => {
    if (target === "logo1") {
      setLogo1(initialLogoState("left"));
    } else {
      setLogo2(initialLogoState("right"));
    }
  };

  // Build the complete customization payload for PUT and POST
  const buildCustomPayload = (): JobCompletionReportPayload => {
    const payload: JobCompletionReportPayload = {
      workOrderNumber: workOrderNumber.trim() || undefined,
      assetName: assetName.trim() || undefined,
      assetTag: assetTag.trim() || undefined,
      rootCause: rootCause.trim() || undefined,
      workPerformed: workPerformed.trim() || undefined,
      materialsUsed: materialsUsed.trim() || undefined,
      remarks: remarks.trim() || undefined,
      supervisorName: supervisorName.trim() || undefined,
      customerAcceptanceName: customerAcceptanceName.trim() || undefined,
      gpsAccuracyMetres:
        gpsAccuracyMetres !== "" ? Number(gpsAccuracyMetres) : undefined,
      locationCapturedAt: locationCapturedAt
        ? new Date(locationCapturedAt).toISOString()
        : undefined,
    };

    // Attach Before Photo if uploaded
    if (beforePhoto.rawBase64) {
      payload.beforePhoto = {
        imageBase64: beforePhoto.rawBase64,
        caption: beforePhoto.caption.trim() || undefined,
        capturedAt: beforePhoto.capturedAt
          ? new Date(beforePhoto.capturedAt).toISOString()
          : undefined,
        latitude: beforePhoto.latitude ? Number(beforePhoto.latitude) : undefined,
        longitude: beforePhoto.longitude
          ? Number(beforePhoto.longitude)
          : undefined,
      };
    }

    // Attach After Photo if uploaded
    if (afterPhoto.rawBase64) {
      payload.afterPhoto = {
        imageBase64: afterPhoto.rawBase64,
        caption: afterPhoto.caption.trim() || undefined,
        capturedAt: afterPhoto.capturedAt
          ? new Date(afterPhoto.capturedAt).toISOString()
          : undefined,
        latitude: afterPhoto.latitude ? Number(afterPhoto.latitude) : undefined,
        longitude: afterPhoto.longitude
          ? Number(afterPhoto.longitude)
          : undefined,
      };
    }

    // Helper to sanitize position to one of the backend regex values: (?i)^(left|center|middle|right)$
    const sanitizeLogoPosition = (
      pos?: string,
      defaultPos: LogoPosition = "left"
    ): LogoPosition => {
      const normalized = (pos || "").trim().toLowerCase();
      return (["left", "center", "middle", "right"].includes(normalized)
        ? normalized
        : defaultPos) as LogoPosition;
    };

    // Attach Logo 1 if uploaded
    if (logo1.rawBase64) {
      payload.logo1 = {
        imageBase64: logo1.rawBase64,
        position: sanitizeLogoPosition(logo1.position, "left"),
      };
    }

    // Attach Logo 2 if uploaded
    if (logo2.rawBase64) {
      payload.logo2 = {
        imageBase64: logo2.rawBase64,
        position: sanitizeLogoPosition(logo2.position, "right"),
      };
    }

    return payload;
  };

  // Handler for explicit Save (PUT /api/jobs/{jobId}/completion-report/custom-data)
  const handleSaveCustomData = async () => {
    if (!job?.id) {
      showError("Job ID is missing.");
      return;
    }

    setSavingCustomData(true);
    try {
      const payload = buildCustomPayload();
      await apiService.saveJobCompletionReportCustomData(job.id, payload);
      setCustomDataLoaded(true);
      showSuccess("Custom report data, photos, and logos saved successfully!");
    } catch (err: any) {
      console.error("Error saving custom report data:", err);
      showError(err?.message || "Failed to save customization.");
    } finally {
      setSavingCustomData(false);
    }
  };

  // Handler for Custom Report Download (POST with auto-save via PUT)
  const handleCustomDownload = async (preview: boolean = false) => {
    if (!job?.id) {
      showError("Job ID is missing.");
      return;
    }

    setDownloadingCustom(true);

    try {
      const payload = buildCustomPayload();

      // Automatically persist customization via PUT /api/jobs/{jobId}/completion-report/custom-data
      try {
        await apiService.saveJobCompletionReportCustomData(job.id, payload);
        setCustomDataLoaded(true);
      } catch (saveErr) {
        console.warn("Could not auto-save custom report data before download:", saveErr);
      }

      const { blob, fileName } =
        await apiService.downloadCustomJobCompletionReport(job.id, payload);

      if (preview) {
        await previewBlobInNewTab(blob, fileName);
      } else {
        await triggerDownloadBlob(blob, fileName);
        showSuccess("Custom job completion report downloaded successfully!");
      }
    } catch (err: any) {
      console.error("Error generating custom completion report:", err);
      if (err?.message) {
        showError(err.message);
      }
    } finally {
      setDownloadingCustom(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-t-[28px] sm:rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92dvh] sm:max-h-[92vh] flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden pb-[env(safe-area-inset-bottom)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-3 mb-1 h-1.5 w-12 shrink-0 rounded-full bg-gray-300 dark:bg-gray-600 sm:hidden" />
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50/70 via-white to-indigo-50/60 dark:from-gray-800 dark:to-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-500/20">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  Job Completion Report
                </h3>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800">
                  <CheckCircle2 className="w-3 h-3" />
                  Completed
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Job #{job.id} — {job.title || "Untitled Job"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto no-scrollbar border-b border-gray-200 dark:border-gray-700 px-3 sm:px-6 bg-gray-50 dark:bg-gray-900/40 whitespace-nowrap">
          <button
            type="button"
            onClick={() => setActiveTab("quick")}
            className={`py-3 px-4 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all ${activeTab === "quick"
              ? "border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Quick Export (Stored Data)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("custom");
              if (!customDataLoaded && job?.id) {
                fetchCustomData(job.id);
              }
            }}
            className={`py-3 px-4 text-sm font-semibold border-b-2 flex items-center gap-2 transition-all ${activeTab === "custom"
              ? "border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
          >
            <Camera className="w-4 h-4 text-indigo-500" />
            <span>Customize & Before/After Photos</span>
            {loadingCustomData && (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500 ml-0.5" />
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 sm:space-y-6">
          {/* TAB 1: QUICK EXPORT */}
          {activeTab === "quick" && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 dark:from-gray-700/40 dark:to-gray-700/20 border border-blue-100 dark:border-gray-700 rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-600 text-white rounded-xl shadow-md shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-base">
                      Stored Job Completion Report
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      Download the official job completion report generated directly from
                      the stored job data, including assignment history, time tracking,
                      customer details, and resolution milestones.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-4">
                      <button
                        onClick={() => handleQuickDownload(false)}
                        disabled={downloadingQuick}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md shadow-blue-500/20 disabled:opacity-50 transition cursor-pointer"
                      >
                        {downloadingQuick ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Downloading Report...</span>
                          </>
                        ) : (
                          <>
                            <FileDown className="w-4 h-4" />
                            <span>Download Completion Report</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleQuickDownload(true)}
                        disabled={downloadingQuick}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-xl font-medium transition cursor-pointer"
                        title="Preview document in browser"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>{Capacitor.isNativePlatform() ? "Open / Preview PDF" : "Preview in New Tab"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary of Stored Job Data */}
              <div className="bg-gray-50 dark:bg-gray-900/40 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  Stored Job Record Details
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2.5">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs block">
                        Job Title & ID
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        #{job.id} — {job.title}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs block">
                        Category & Priority
                      </span>
                      <span className="text-gray-800 dark:text-gray-200">
                        {job.category || "General"} • {job.priorityName || "Standard"}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs block">
                        Assigned To
                      </span>
                      <span className="text-gray-800 dark:text-gray-200">
                        {job.teamName || job.assignedUserName || "Assigned Team"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs block">
                        Location / Site
                      </span>
                      <span className="text-gray-800 dark:text-gray-200">
                        {job.location || "N/A"}
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs block">
                        Hours Tracked
                      </span>
                      <span className="text-gray-800 dark:text-gray-200">
                        Estimated: {job.estimatedHours ?? 0}h • Actual: {job.actualHours ?? 0}h
                      </span>
                    </div>

                    <div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs block">
                        Completed At / Due Date
                      </span>
                      <span className="text-gray-800 dark:text-gray-200">
                        {job.completedAt
                          ? new Date(job.completedAt).toLocaleString()
                          : job.dueDate
                            ? new Date(job.dueDate).toLocaleDateString()
                            : "Completed"}
                      </span>
                    </div>
                  </div>
                </div>

                {job.description && (
                  <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-gray-500 dark:text-gray-400 text-xs block mb-1">
                      Job Description
                    </span>
                    <p className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap line-clamp-3">
                      {job.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CUSTOMIZE REPORT & PHOTOS */}
          {activeTab === "custom" && (
            <div className="space-y-6">
              {loadingCustomData ? (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3.5 flex items-center justify-between text-xs text-blue-800 dark:text-blue-200 animate-pulse">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span>Loading saved customization & photos from server...</span>
                  </div>
                </div>
              ) : customDataLoaded ? (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40 rounded-xl p-3.5 flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Saved customization loaded for this job. Any changes will be saved when you click Save or Download.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => job?.id && fetchCustomData(job.id)}
                    className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer shrink-0 ml-2"
                  >
                    Reload
                  </button>
                </div>
              ) : null}

              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Report Customization:</strong> Work details, photos, and branding logos configured
                  here are saved to the server and included in the generated completion report. Logos and photos must be PNG/JPEG
                  up to 5 MiB each.
                </div>
              </div>

              {/* Section 1: Work Order & Asset */}
              <div className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-200 dark:border-gray-700 space-y-4">
                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-blue-500" />
                  Work Order & Asset Information
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Work Order Number
                    </label>
                    <input
                      type="text"
                      value={workOrderNumber}
                      onChange={(e) => setWorkOrderNumber(e.target.value)}
                      placeholder="e.g. WO-10492"
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Asset Name
                    </label>
                    <input
                      type="text"
                      value={assetName}
                      onChange={(e) => setAssetName(e.target.value)}
                      placeholder="e.g. HVAC Unit #4"
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Asset Tag / Serial
                    </label>
                    <input
                      type="text"
                      value={assetTag}
                      onChange={(e) => setAssetTag(e.target.value)}
                      placeholder="e.g. AST-99201"
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Supervisor Name
                    </label>
                    <input
                      type="text"
                      value={supervisorName}
                      onChange={(e) => setSupervisorName(e.target.value)}
                      placeholder="e.g. John Doe (Supervisor)"
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Customer / Client Acceptance Name
                    </label>
                    <input
                      type="text"
                      value={customerAcceptanceName}
                      onChange={(e) => setCustomerAcceptanceName(e.target.value)}
                      placeholder="Name of customer representative"
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Root Cause
                    </label>
                    <input
                      type="text"
                      value={rootCause}
                      onChange={(e) => setRootCause(e.target.value)}
                      placeholder="e.g. Worn bearing, electrical short"
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Work Performed & Materials */}
              <div className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-200 dark:border-gray-700 space-y-4">
                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-500" />
                  Work Performed & Materials Used
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Work Performed
                    </label>
                    <textarea
                      rows={3}
                      value={workPerformed}
                      onChange={(e) => setWorkPerformed(e.target.value)}
                      placeholder="Detailed description of service performed..."
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Materials & Parts Used
                    </label>
                    <textarea
                      rows={3}
                      value={materialsUsed}
                      onChange={(e) => setMaterialsUsed(e.target.value)}
                      placeholder="List of replacement parts, filters, lubricants, etc."
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Remarks / Recommendations
                  </label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Additional technician notes, follow-up recommendations..."
                    className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Section 3: GPS & Location Capture */}
              <div className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-xl border border-gray-200 dark:border-gray-700 space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-500" />
                    GPS Location & Verification
                  </h5>

                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingGps}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-900/40 dark:hover:bg-emerald-900/60 dark:text-emerald-300 rounded-lg transition cursor-pointer"
                  >
                    {detectingGps ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Detecting GPS...</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Capture Current Location</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Location Captured At
                    </label>
                    <input
                      type="datetime-local"
                      value={locationCapturedAt}
                      onChange={(e) => setLocationCapturedAt(e.target.value)}
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      GPS Accuracy (Metres)
                    </label>
                    <input
                      type="number"
                      value={gpsAccuracyMetres}
                      onChange={(e) =>
                        setGpsAccuracyMetres(
                          e.target.value === "" ? "" : Number(e.target.value)
                        )
                      }
                      placeholder="e.g. 10"
                      className="w-full text-xs px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Before & After Photos */}
              <div className="space-y-4">
                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-purple-500" />
                  Before & After Photos (Max 5 MiB each)
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Before Photo Card */}
                  <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50/60 dark:bg-gray-900/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        Before Photo
                      </span>
                      {beforePhoto.dataUrl && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto("before")}
                          className="text-red-500 hover:text-red-700 p-1 text-xs flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="file"
                      ref={beforeFileInputRef}
                      onChange={(e) => handlePhotoUpload(e, "before")}
                      accept="image/png, image/jpeg, image/jpg"
                      className="hidden"
                    />

                    {beforePhoto.dataUrl ? (
                      <div className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-black aspect-video flex items-center justify-center">
                        <img
                          src={beforePhoto.dataUrl}
                          alt="Before Work"
                          className="max-h-full max-w-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => beforeFileInputRef.current?.click()}
                            className="px-3 py-1.5 bg-white text-gray-900 text-xs font-semibold rounded-lg shadow hover:bg-gray-100"
                          >
                            Change Photo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => beforeFileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 cursor-pointer transition flex flex-col items-center justify-center gap-2"
                      >
                        <Upload className="w-6 h-6 text-gray-400 group-hover:text-blue-500" />
                        <div>
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            Upload Before Photo
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            PNG or JPEG (max 5 MiB)
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={beforePhoto.caption}
                        onChange={(e) =>
                          setBeforePhoto((prev) => ({
                            ...prev,
                            caption: e.target.value,
                          }))
                        }
                        placeholder="Caption (e.g. Initial damage / condition)"
                        className="w-full text-xs px-3 py-1.5 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={beforePhoto.latitude}
                          onChange={(e) =>
                            setBeforePhoto((prev) => ({
                              ...prev,
                              latitude: e.target.value,
                            }))
                          }
                          placeholder="Latitude"
                          className="w-full text-xs px-2.5 py-1 border rounded dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                        />
                        <input
                          type="text"
                          value={beforePhoto.longitude}
                          onChange={(e) =>
                            setBeforePhoto((prev) => ({
                              ...prev,
                              longitude: e.target.value,
                            }))
                          }
                          placeholder="Longitude"
                          className="w-full text-xs px-2.5 py-1 border rounded dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* After Photo Card */}
                  <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50/60 dark:bg-gray-900/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        After Photo
                      </span>
                      {afterPhoto.dataUrl && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto("after")}
                          className="text-red-500 hover:text-red-700 p-1 text-xs flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="file"
                      ref={afterFileInputRef}
                      onChange={(e) => handlePhotoUpload(e, "after")}
                      accept="image/png, image/jpeg, image/jpg"
                      className="hidden"
                    />

                    {afterPhoto.dataUrl ? (
                      <div className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-black aspect-video flex items-center justify-center">
                        <img
                          src={afterPhoto.dataUrl}
                          alt="After Work"
                          className="max-h-full max-w-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => afterFileInputRef.current?.click()}
                            className="px-3 py-1.5 bg-white text-gray-900 text-xs font-semibold rounded-lg shadow hover:bg-gray-100"
                          >
                            Change Photo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => afterFileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 cursor-pointer transition flex flex-col items-center justify-center gap-2"
                      >
                        <Upload className="w-6 h-6 text-gray-400 group-hover:text-blue-500" />
                        <div>
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            Upload After Photo
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            PNG or JPEG (max 5 MiB)
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={afterPhoto.caption}
                        onChange={(e) =>
                          setAfterPhoto((prev) => ({
                            ...prev,
                            caption: e.target.value,
                          }))
                        }
                        placeholder="Caption (e.g. Completed installation and tested)"
                        className="w-full text-xs px-3 py-1.5 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={afterPhoto.latitude}
                          onChange={(e) =>
                            setAfterPhoto((prev) => ({
                              ...prev,
                              latitude: e.target.value,
                            }))
                          }
                          placeholder="Latitude"
                          className="w-full text-xs px-2.5 py-1 border rounded dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                        />
                        <input
                          type="text"
                          value={afterPhoto.longitude}
                          onChange={(e) =>
                            setAfterPhoto((prev) => ({
                              ...prev,
                              longitude: e.target.value,
                            }))
                          }
                          placeholder="Longitude"
                          className="w-full text-xs px-2.5 py-1 border rounded dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 5: Report Branding & Logos (Logo 1 & Logo 2) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-blue-500" />
                    Report Branding & Logos (Logo 1 & Logo 2)
                  </h5>
                  <span className="text-[11px] text-gray-500 dark:text-gray-400">
                    Optional header logos (PNG, JPEG up to 5 MiB)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Logo 1 Card */}
                  <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50/60 dark:bg-gray-900/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        Logo 1 (Primary / Header Left)
                      </span>
                      {logo1.dataUrl && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLogo("logo1")}
                          className="text-red-500 hover:text-red-700 p-1 text-xs flex items-center gap-1 cursor-pointer transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="file"
                      ref={logo1FileInputRef}
                      onChange={(e) => handleLogoUpload(e, "logo1")}
                      accept="image/png, image/jpeg, image/jpg"
                      className="hidden"
                    />

                    {logo1.dataUrl ? (
                      <div className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 p-4 min-h-[140px] flex items-center justify-center">
                        <img
                          src={logo1.dataUrl}
                          alt="Logo 1 Preview"
                          className="max-h-24 max-w-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => logo1FileInputRef.current?.click()}
                            className="px-3 py-1.5 bg-white text-gray-900 text-xs font-semibold rounded-lg shadow hover:bg-gray-100 cursor-pointer"
                          >
                            Change Logo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => logo1FileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 cursor-pointer transition flex flex-col items-center justify-center gap-2"
                      >
                        <Upload className="w-6 h-6 text-gray-400 group-hover:text-blue-500" />
                        <div>
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            Upload Logo 1
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            PNG or JPEG (max 5 MiB)
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Position Selector */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                        Logo 1 Position
                      </label>
                      <select
                        value={logo1.position}
                        onChange={(e) =>
                          setLogo1((prev) => ({
                            ...prev,
                            position: e.target.value as LogoPosition,
                          }))
                        }
                        className="w-full text-xs px-2.5 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      >
                        {positionOptions.map((pos) => (
                          <option key={pos.value} value={pos.value}>
                            {pos.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Logo 2 Card */}
                  <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50/60 dark:bg-gray-900/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                        Logo 2 (Secondary / Header Right)
                      </span>
                      {logo2.dataUrl && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLogo("logo2")}
                          className="text-red-500 hover:text-red-700 p-1 text-xs flex items-center gap-1 cursor-pointer transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="file"
                      ref={logo2FileInputRef}
                      onChange={(e) => handleLogoUpload(e, "logo2")}
                      accept="image/png, image/jpeg, image/jpg"
                      className="hidden"
                    />

                    {logo2.dataUrl ? (
                      <div className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 p-4 min-h-[140px] flex items-center justify-center">
                        <img
                          src={logo2.dataUrl}
                          alt="Logo 2 Preview"
                          className="max-h-24 max-w-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => logo2FileInputRef.current?.click()}
                            className="px-3 py-1.5 bg-white text-gray-900 text-xs font-semibold rounded-lg shadow hover:bg-gray-100 cursor-pointer"
                          >
                            Change Logo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => logo2FileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 cursor-pointer transition flex flex-col items-center justify-center gap-2"
                      >
                        <Upload className="w-6 h-6 text-gray-400 group-hover:text-blue-500" />
                        <div>
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            Upload Logo 2
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            PNG or JPEG (max 5 MiB)
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Position Selector */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                        Logo 2 Position
                      </label>
                      <select
                        value={logo2.position}
                        onChange={(e) =>
                          setLogo2((prev) => ({
                            ...prev,
                            position: e.target.value as LogoPosition,
                          }))
                        }
                        className="w-full text-xs px-2.5 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      >
                        {positionOptions.map((pos) => (
                          <option key={pos.value} value={pos.value}>
                            {pos.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/60 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            {activeTab === "custom" && (
              <>
                <button
                  type="button"
                  onClick={handleSaveCustomData}
                  disabled={savingCustomData || downloadingCustom}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition cursor-pointer"
                  title="Save customization to server without downloading"
                >
                  {savingCustomData ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleCustomDownload(true)}
                  disabled={downloadingCustom || savingCustomData}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{Capacitor.isNativePlatform() ? "Open / Preview PDF" : "Preview in New Tab"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCustomDownload(false)}
                  disabled={downloadingCustom || savingCustomData}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 disabled:opacity-50 transition cursor-pointer"
                >
                  {downloadingCustom ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating Report...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4" />
                      <span>Download Custom Report</span>
                    </>
                  )}
                </button>
              </>
            )}

            {activeTab === "quick" && (
              <button
                type="button"
                onClick={() => handleQuickDownload(false)}
                disabled={downloadingQuick}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 disabled:opacity-50 transition cursor-pointer"
              >
                {downloadingQuick ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Downloading...</span>
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4" />
                    <span>Download Report</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobCompletionReportModal;
