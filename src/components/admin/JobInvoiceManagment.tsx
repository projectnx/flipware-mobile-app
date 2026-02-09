import React, { useEffect, useState } from "react";
import {
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";

import {
  Search,
  Eye,
  Plus,
  FileText,
  Paperclip,
  Edit2,
  X,
  Users,
  Download,
  Printer,
  Trash2,
  Wallet,
  MapPin,
  AlertTriangle,
  Clock,
  CheckCircle,
  User,
  XCircle,
  Phone,
  Mail,
} from "lucide-react";
import { apiService, BASE_URL } from "../../services/api";
import { showError, showSuccess } from "../../services/toast";
import TableSkeleton from "../../services/TableSkeleton";
import ModuleStatsTabs from "../../pages/ModulePage";
import { useAuth } from "../../contexts/AuthContext";
import { InvoiceViewSkeleton } from "../../services/InvoiceViewSkeleton";
import logo2 from "../../../public/logo2.png";
import logo_dark from "../../../public/logo_dark.png";
import logo from "../../../public/logo.png";
import { useTheme } from "../../contexts/ThemeContext";

/* ================= TYPES ================= */
type InvoiceStatus = "Draft" | "Sent" | "Paid" | "Overdue" | "Cancelled";

const STRIPE_STYLE = {
  style: {
    base: {
      fontSize: "14px",
      color: "#111827",
      "::placeholder": { color: "#9CA3AF" },
    },
    invalid: {
      color: "#DC2626",
    },
  },
};

/* ================= COMPONENT ================= */
const InvoiceManagement = () => {
  /* ================= STATES ================= */
  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showInvoiceStatusModal, setShowInvoiceStatusModal] = useState(false);
  const [showPaymentStatusModal, setShowPaymentStatusModal] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [invoiceStatus, setInvoiceStatus] = useState<number | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<number | null>(null);
  const [vendorId, setVendorId] = useState<number | null>(null);
  const [jobId, setJobId] = useState<number | null>(null);
  const [pageSize, setPageSize] = useState(10);
  const [sortColumn, setSortColumn] = useState<string>("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [pageNumber, setPageNumber] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const { user, isLoading } = useAuth();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const { theme } = useTheme();
  const [showModal, setShowModal] = useState(false);
  const [showModalClient, setShowModalClinet] = useState(false);

  const [selectedJob, setSelectedJob] = useState(false);

  // Auto-detect variant based on theme if not specified
  const logoVariant = theme === "dark" ? "light" : "dark";
  const logoSrc = logoVariant === "light" ? logo_dark : logo; // dark mode logo (white version)
  /* Modals */
  const [showFormModal, setShowFormModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [btnLoading, setBtnLoading] = useState({
    fetch: false,
    create: false,
    updateInvoiceStatus: false,
    updatePaymentStatus: false,
    view: false,
    delete: false,
  });

  const setBtn = (key: keyof typeof btnLoading, value: boolean) => {
    setBtnLoading((prev) => ({ ...prev, [key]: value }));
  };

  const hasValue = (val) => val !== null && val !== undefined && val !== "";

  /* Form */
  const [formData, setFormData] = useState({
    vendorId: 0,
    jobId: 0,
    subTotalAmount: 0,
    taxAmount: 0,
    otherAmount: 0,
    remarks: "",
   paymentTermId:0
  });

  /* Notes */
  const [vendors, setVendors] = useState<any>([]);
  const [jobs, setJobs] = useState<any>([]);
  const [status, setStatus] = useState<any>([]);
  const [docLoading, setDocLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState({});

  /* Documents */
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(
    null,
  );
  const stripe = useStripe();
  const elements = useElements();
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [terms, setTerms] = useState([]);

  const GetJobDetail = async (id: number) => {
    setShowModal(true);
    try {
      setDocLoading(true);
      const response = await apiService.getJobById(id);
      console.log("User priopriti:", response);
      setSelectedJob(response?.data);

      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    } finally {
      setDocLoading(false);
    }
  };

  const GetPaymentCalculation = async (id: number) => {
    try {
      setDocLoading(true);
      const response = await apiService.calculatePayment(id?.invoiceId);
      console.log("User priopriti:", response);
      setSelectedInvoice(response);

      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    } finally {
      setDocLoading(false);
    }
  };

  const handleViewDetails = async (type: any, user: any) => {
    setShowModalClinet(true);

    try {
      setDocLoading(true);
      let response;

      if (type === 4) {
        response = await apiService.getClientDetailById(user?.jobOwnerId);
      } else {
        response = await apiService.getCustmerById(user?.jobOwnerId);
      }

      const data = response?.data;

      setSelectedCustomer(data);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
    } finally {
      setDocLoading(false); // ✅ correct
    }
  };

  const generatePaymentReference = () => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PAY-${date}-${random}`;
  };

  const handleStripePayment = async () => {
    if (!stripe || !elements) return;

    setLoadingPayment(true);

    const paymentReference = generatePaymentReference();

    try {
      // 1️⃣ Call backend to create payment intent
      const payload = {
        id: selectedInvoice.invoiceId,
        remarks: remarks,
        paymentReference,
        amount:
          selectedInvoice?.convertedFinalPayable &&
          selectedInvoice?.convertedFinalPayable > 0
            ? selectedInvoice.convertedFinalPayable
            : selectedInvoice.totalAmount,
      };

      const res = await apiService.MakePayment(payload);
      // const { clientSecret } = res.data; // ✅ correct

      // // 2️⃣ Confirm card payment via Stripe
      // const result = await stripe.confirmCardPayment(clientSecret, {
      //   payment_method: {
      //     card: elements.getElement(CardNumberElement),
      //   },
      // });

      // 3️⃣ Success handling
      if (res?.statusCode === 200) {
        setPaymentSuccess(true);

        setTimeout(() => {
          setShowPaymentModal(false);
          setPaymentSuccess(false);
          setPaymentMethod("card");
          setRemarks("");
        }, 2000);
      }
    } catch (error) {
      console.error(error);
      showError("Payment failed. Please try again.");
    } finally {
      setLoadingPayment(false);
    }
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      Critical: {
        color:
          "bg-red-200 text-red-900 dark:bg-red-800 dark:text-red-100 border border-red-300 dark:border-red-700",
        text: "Critical",
      },
      High: {
        color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
        text: "High",
      },
      Medium: {
        color:
          "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
        text: "Medium",
      },
      Low: {
        color:
          "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
        text: "Low",
      },
    };

    const config = priorityConfig[priority as keyof typeof priorityConfig] || {
      color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100",
      text: priority || "Unknown",
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${config.color}`}
      >
        {config.text}
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Pending: {
        color: "bg-yellow-100 text-yellow-800",
        icon: Clock,
        text: "Pending",
      },
      Accepted: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        text: "Accepted",
      },
      Assigned: {
        color: "bg-blue-100 text-blue-800",
        icon: User,
        text: "Assigned",
      },
      InProgress: {
        color: "bg-purple-100 text-purple-800",
        icon: AlertTriangle,
        text: "In Progress",
      },
      Completed: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        text: "Completed",
      },
      Cancelled: {
        color: "bg-red-100 text-red-800",
        icon: XCircle,
        text: "Cancelled",
      },
      Rejected: {
        color: "bg-red-100 text-red-800",
        icon: XCircle,
        text: "Rejected",
      },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || {
      color: "bg-gray-100 text-gray-800",
      icon: AlertTriangle, // default icon
      text: status || "Unknown",
    };

    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
      >
        <Icon className="w-3 h-3 mr-1" />
        {config.text}
      </span>
    );
  };

  const openDeleteModal = (id: number) => {
    setSelectedInvoiceId(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedInvoiceId(null);
  };

  const getPaymentTermsList = async () => {
    try {
      const list = await apiService.getPaymentTermsData();

      setTerms(list?.data || []);
    } catch (error) {
      console.error("Error fetching materials:", error);
    }
  };

  const handleDeleteInvoice = async () => {
    if (!selectedInvoiceId) return;
    setBtn("delete", true);
    try {
      const data = {
        id: selectedInvoiceId,
        remarks: remarks,
      };
      await apiService.deleteInvoice(data);
      fetchInvoices();
      setBtn("delete", false);
      setRemarks("");
      closeDeleteModal();
    } catch (err) {
      console.error("Delete failed", err);
    } finally {
      setBtn("delete", false);
    }
  };
  const openViewDetails = async (id: number) => {
    setBtn("view", true);
    setShowViewModal(true);

    try {
      const res = await apiService.GetInvoiceById(id);
      setSelectedInvoice(res.data);
    } finally {
      setBtn("view", false);
    }
  };

  const openInvoiceStatusModal = (invoice: any) => {
    setSelectedInvoice(invoice);
    setSelectedStatus(invoice.invoiceStatusId);
    setShowInvoiceStatusModal(true);
  };

  const openPaymentStatusModal = (invoice: any) => {
    setSelectedInvoice(invoice);
    setSelectedStatus(invoice.paymentStatusId);
    setShowPaymentStatusModal(true);
  };

  const updateInvoiceStatus = async () => {
    setBtn("updateInvoiceStatus", true);

    await apiService.UpdateInvoiceStatus({
      id: selectedInvoice.invoiceId,
      approvalStatus: selectedStatus,
      remarks: remarks,
    });
    showSuccess("Invoice status updated");
    setRemarks("");
    setShowInvoiceStatusModal(false);
    fetchInvoices();
    setBtn("updateInvoiceStatus", false);
  };

  const updatePaymentStatus = async () => {
    setBtn("updatePaymentStatus", true);

    await apiService.UpdatePaymentStatus({
      id: selectedInvoice.invoiceId,
      invoicePaymentStatus: selectedStatus,
      remarks: remarks,
    });
    showSuccess("Payment status updated");
    setRemarks("");
    setShowPaymentStatusModal(false);
    fetchInvoices();
    setBtn("updatePaymentStatus", false);
  };

  const GetVendorList = async () => {
    try {
      const response = await apiService.getAllVendors();
      console.log("User List:", response?.data);
      setVendors(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };

  const GetStatusList = async () => {
    try {
      const [invoiceRes, paymentRes] = await Promise.all([
        apiService.getInvoiceStatus(),
        apiService.getpaymentStatus(),
      ]);

      const mergedData = {
        invoiceStatus: invoiceRes || [],
        paymentStatus: paymentRes || [],
      };

      console.log("Vendor Status Data:", mergedData);
      setStatus(mergedData);

      return mergedData;
    } catch (error) {
      console.error("Error fetching vendor status:", error?.message || error);
      return null;
    }
  };

  const GetJoblistByVendorId = async (id: any) => {
    try {
      const response = await apiService.getJobByVendorId(id);
      setJobs(response?.data);
      return response;
    } catch (error) {
      console.error("Error fetching user list:", error.message || error);
      return null;
    }
  };
  const resolvedVendorId =
    vendorId > 0 ? vendorId : user?.vendorId > 0 ? user.vendorId : undefined;
  console.log(user?.vendorId);

  useEffect(() => {
    if (!resolvedVendorId) return;
    GetJoblistByVendorId(resolvedVendorId);
  }, [resolvedVendorId]);

  useEffect(() => {
    if (!formData.vendorId) return;
    GetJoblistByVendorId(formData.vendorId);
  }, [formData.vendorId]);

  /* ================= EFFECTS ================= */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 600);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    fetchInvoices();
  }, [
    debouncedSearch,
    invoiceStatus,
    paymentStatus,
    vendorId,
    jobId,
    pageNumber,
    pageSize,
    sortColumn,
    sortOrder,
  ]);

  useEffect(() => {
    GetStatusList();
    GetVendorList();
    getPaymentTermsList()
  }, []);
  /* ================= API ================= */
  const fetchInvoices = async () => {
    try {
      setBtn("fetch", true);
      const params = {
        ...(debouncedSearch && { Search: debouncedSearch }),

        ...(invoiceStatus !== undefined &&
          invoiceStatus !== null && {
            InvoiceStatus: invoiceStatus,
          }),

        ...(paymentStatus !== undefined &&
          paymentStatus !== null && {
            PaymentStatus: paymentStatus,
          }),

        ...(vendorId && { VendorId: vendorId }),
        ...(jobId && { JobId: jobId }),

        PageNumber: pageNumber,
        PageSize: pageSize,

        ...(sortColumn && { SortColumn: sortColumn }),
        ...(sortOrder && { SortOrder: sortOrder }),
      };
      if (user?.vendorId) {
        const res = await apiService.getVendorJobInvoice(params);
        setInvoices(res?.data?.items ?? []);
        setTotalCount(res?.data?.totalCount ?? 0);
      } else if (user?.customerId || user?.clientId) {
        const res = await apiService.getClientOrCoustomerJobInvoice(params);
        setInvoices(res?.data?.items ?? []);
        setTotalCount(res?.data?.totalCount ?? 0);
      } else {
        const res = await apiService.getAdminJobInvoice(params);
        setInvoices(res?.data?.items ?? []);
        setTotalCount(res?.data?.totalCount ?? 0);
      }
    } catch (error) {
    } finally {
      setBtn("fetch", false);
    }
  };

  const openCreate = () => {
    setIsEdit(false);
    setSelectedInvoice(null);
    setFormData({
      vendorId: 0,
      jobId: 0,
      subTotalAmount: "",
      taxAmount: "",
      otherAmount: "",
      remarks: "",
      paymentTermId:0
    });
    setShowFormModal(true);
  };

  const openEdit = (invoice: any) => {
    setIsEdit(true);
    setSelectedInvoice(invoice);

    setFormData({
      vendorId: invoice.vendorId,
      jobId: invoice.jobId,
      subTotalAmount: invoice.subTotalAmount,
      taxAmount: invoice.taxAmount,
      otherAmount: invoice.otherAmount,
      remarks: invoice.remarks ?? "",
    });

    // Load jobs related to vendor if needed
    // if (invoice.vendorId) {
    //   fetchJobsByVendor(invoice.vendorId);
    // }

    setShowFormModal(true);
  };

  const submitInvoice = async () => {
    setBtn("create", true);
    try {
      await apiService?.CreateJobInvoice(formData);
      setShowFormModal(false);
      fetchInvoices();
    } catch {
      showError("Failed to save invoice");
    } finally {
      setBtn("create", false);
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }
  };

  const getAmount = (
    converted: number | null,
    original: number,
    originalSymbol = user?.currencySymbol,
    convertedSymbol = user?.MainCurrencySymbol,
  ) => {
    const value = converted !== null && converted > 0 ? converted : original;

    const symbol =
      converted !== null && converted > 0 ? convertedSymbol : originalSymbol;

    return (
      <span className="text-gray-900 dark:text-white">
        {symbol} {value.toFixed(2)}
      </span>
    );
  };

  const handleCustomPrint = () => {
    const content = document.getElementById("invoice-print-area");
    if (!content) return;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";

    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    // ✅ Collect same-origin styles safely
    const styles = Array.from(document.styleSheets)
      .map((sheet) => {
        try {
          return Array.from(sheet.cssRules)
            .map((r) => r.cssText)
            .join("");
        } catch {
          return "";
        }
      })
      .join("");

    doc.open();
    doc.write(`
<!DOCTYPE html>
<html>
<head>
  <title>Invoice</title>
  <style>
    ${styles}

    /* ===== PRINT LOCK ===== */
    @page {
      size: A4;
      margin: 12mm;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: white !important;
      height: 297mm;
    }

    /* Force single page */
    .print-wrapper {
      width: 100%;
      max-height: 273mm;
      overflow: hidden;
      page-break-inside: avoid;
    }

    /* Prevent section splitting */
    .no-break {
      page-break-inside: avoid;
      break-inside: avoid;
    }

    /* Disable scroll behavior */
    * {
      overflow: visible !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  </style>
</head>
<body>
  <div class="print-wrapper">
    ${content.innerHTML}
  </div>
</body>
</html>
`);
    doc.close();

    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();

    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1000);
  };

  /* ================= RENDER ================= */
  return (
    <div>
      {/* HEADER */}
     <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
  <div>
    <h1 className="text-xl sm:text-2xl font-bold">
      Invoice Management
    </h1>
    <p className="text-sm sm:text-base text-gray-600">
      Create, update & track invoices
    </p>
  </div>

  {!user?.customerId && !user?.clientId && (
    <button
      onClick={openCreate}
      className="
        w-full sm:w-auto
        bg-blue-600 text-white
        px-4 py-2
        rounded-lg
        flex items-center justify-center
      "
    >
      <Plus className="w-4 h-4 mr-2" />
      Create Invoice
    </button>
  )}
</div>

      <ModuleStatsTabs moduleId={5} />

      {btnLoading.fetch ? (
        // 🔹 Loader State
        <TableSkeleton rows={7} columns={7} />
      ) : (
        <div className="card mt-4">
          {/* FILTER */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 max-w-sm">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search jobs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10  pr-4 py-2 dark:text-white dark:bg-gray-700 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {!user?.vendorId && !user?.customerId && !user?.clientId && (
                  <select
                    value={vendorId}
                    onChange={(e) => setVendorId(Number(e.target.value))}
                    className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                  >
                    <option value="all">All Vendor</option>
                    {vendors?.map((role) => {
                      return (
                        <option key={role?.id} value={role?.id}>
                          {role?.name}
                        </option>
                      );
                    })}
                  </select>
                )}
                <select
                  value={jobId}
                  onChange={(e) => setJobId(Number(e.target.value))}
                  className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                >
                  <option value="all">All Job</option>
                  {jobs?.map((role) => {
                    return (
                      <option key={role?.id} value={role?.id}>
                        {role?.title}
                      </option>
                    );
                  })}
                </select>
                <select
                  value={invoiceStatus}
                  onChange={(e) => setInvoiceStatus(Number(e.target.value))}
                  className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                >
                  <option value="all">Invoice status</option>
                  {status?.invoiceStatus?.map((role) => {
                    return (
                      <option key={role?.id} value={role?.id}>
                        {role?.name}
                      </option>
                    );
                  })}
                </select>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(Number(e.target.value))}
                  className="px-3 py-2 border dark:text-white dark:bg-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm min-w-[120px]"
                >
                  <option value="all">payment status</option>
                  {status?.paymentStatus?.map((role) => {
                    return (
                      <option key={role?.id} value={role?.id}>
                        {role?.name}
                      </option>
                    );
                  })}
                </select>
                <button className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors text-sm flex items-center">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* TABLE */}

          <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
            {invoices?.length > 0 ? (
              <table className="min-w-full divide-y divide-gray-200">
                {/* ================= HEADER ================= */}
                <thead className="bg-gray-50">
                  <tr>
                    {[
                      { key: "invoiceNumber", label: "Invoice" },
                      { key: "jobTitle", label: "Job" },
                      { key: "vendorName", label: "Vendor" },
                      { key: "jobOwnerName", label: "job Owner" },
                      { key: "jobOwnerEmail", label: " Owner Email" },
                      { key: "totalAmount", label: "Total" },
                      { key: "paidAmount", label: "Paid" },
                      { key: "approvalStatusName", label: "Approval" },
                      { key: "paymentStatusName", label: "Payment" },
                      { key: "jobCompleteDate", label: "job Complete " },
                    ].map((col) => (
                      <th
                        key={col.key}
                        onClick={() => handleSort(col.key)}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                      >
                        {col.label}
                        {sortColumn === col.key && (
                          <span className="ml-1">
                            {sortOrder === "asc" ? "▲" : "▼"}
                          </span>
                        )}
                      </th>
                    ))}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>

                {/* ================= BODY ================= */}
                <tbody className="bg-white divide-y divide-gray-200">
                  {invoices.map((i) => (
                    <tr
                      key={i.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      {/* Invoice */}
                      <td className="px-4 py-3">
                        <div className="text-sm font-semibold">
                          {i.invoiceNumber}
                        </div>
                      </td>
                      {/* Job */}
                      <td
                        className="px-4 py-3 text-sm cursor-pointer hover:text-blue-600 hover:underline"
                        onClick={() => GetJobDetail(i?.jobId)}
                      >
                        {i?.jobTitle || "—"}
                      </td>
                      {/* Vendor */}
                      <td className="px-4 py-3 text-sm">
                        {i.vendorName || "N/A"}
                      </td>
                      <td
                        className="px-4 py-3 text-sm cursor-pointer hover:text-blue-600 hover:underline"
                        onClick={() => handleViewDetails(i?.jobOwnerType, i)}
                      >
                        {i.jobOwnerName || "N/A"}
                      </td>{" "}
                      <td className="px-4 py-3 text-sm">
                        {i.jobOwnerEmail || "N/A"}
                      </td>
                      {/* Total */}
                      <td className="px-4 py-3 font-semibold">
                        <div>
                          {user?.currencySymbol} {i.totalAmount}
                        </div>
                        {i.convertedTotalAmount > 0 && (
                          <div className="text-xs font-normal text-gray-500">
                            {user?.MainCurrencySymbol} {i.convertedTotalAmount}
                          </div>
                        )}
                      </td>
                      {/* Paid */}
                      <td className="px-4 py-3 text-green-600">
                        <div>
                          {user?.currencySymbol} {i.paidAmount}
                        </div>
                        {i.convertedPaidAmount && (
                          <div className="text-xs text-green-500">
                            {user?.MainCurrencySymbol} {i.convertedPaidAmount}
                          </div>
                        )}
                      </td>
                      {/* Approval Status */}
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium
          ${
            i.approvalStatusName === "Pending"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-green-100 text-green-700"
          }`}
                        >
                          {i.approvalStatusName}
                        </span>
                      </td>
                      {/* Payment Status */}
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium
          ${
            i.paymentStatusName === "Pending"
              ? "bg-orange-100 text-orange-700"
              : "bg-green-100 text-green-700"
          }`}
                        >
                          {i.paymentStatusName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {i.jobCompleteDate
                          ? new Date(i.jobCompleteDate).toLocaleString("en-IN")
                          : "N/A"}
                      </td>
                      {/* Created Date */}
                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex gap-3">
                          {/* View */}
                          {i.invoiceId ? (
                            <button
                              disabled={btnLoading.view}
                              onClick={() => openViewDetails(i.invoiceId)}
                              className={`text-blue-600 ${
                                btnLoading.view
                                  ? "opacity-50 pointer-events-none"
                                  : ""
                              }`}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              disabled={btnLoading.view}
                              onClick={() => openEdit(i)}
                              className={`text-blue-600 ${
                                btnLoading.view
                                  ? "opacity-50 pointer-events-none"
                                  : ""
                              }`}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M12 5v14m7-7H5"
                                />
                              </svg>
                            </button>
                          )}

                          {/* Invoice Status */}
                          {!user?.vendorId &&
                            !user?.customerId &&
                            !user?.clientId && (
                              <button
                                onClick={() => openInvoiceStatusModal(i)}
                                className="text-indigo-600"
                                title="Update Invoice Status"
                              >
                                <FileText className="w-4 h-4" />
                              </button>
                            )}

                          {/* Payment Status */}
                          {!user?.vendorId &&
                            !user?.customerId &&
                            !user?.clientId && (
                              <button
                                onClick={() => openPaymentStatusModal(i)}
                                className="text-orange-600"
                                title="Update Payment Status"
                              >
                                <Wallet className="w-4 h-4" />
                              </button>
                            )}
                          {user?.vendorId && (
                            <button
                              onClick={() => openDeleteModal(i.invoiceId)}
                              className="text-red-600"
                              title="Delete Invoice"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                          {(user?.customerId || user?.clientId) && (
                            <button
                              onClick={() => {
                                setShowPaymentModal(true);
                                GetPaymentCalculation(i);
                              }}
                              title="Make Payment"
                              className="flex items-center justify-center w-9 h-9 rounded-full 
               bg-green-50 text-green-600 dark:bg-gray-800  hover:bg-green-100 transition"
                            >
                              ₹
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              /* ================= EMPTY STATE ================= */
              <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <Users className="w-6 h-6 mb-2" />
                <p className="text-sm">No Invoices found</p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
            {/* Left side: Showing entries */}
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <p className="text-sm text-gray-700">
                Showing{" "}
                <span className="font-medium">
                  {(pageNumber - 1) * pageSize + 1}
                </span>{" "}
                to{" "}
                <span className="font-medium">
                  {Math.min(pageNumber * pageSize, totalCount)}
                </span>{" "}
                of <span className="font-medium">{totalCount}</span> results
              </p>
            </div>

            {/* Right side: Pagination Controls */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
                disabled={pageNumber === 1}
                className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                 border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
              >
                Prev
              </button>

              {/* Page numbers */}
              {Array.from(
                { length: Math.ceil(totalCount / pageSize) },
                (_, i) => i + 1,
              )
                .slice(
                  Math.max(0, pageNumber - 3), // show few pages before current
                  pageNumber + 2, // show few pages after current
                )
                .map((num) => (
                  <button
                    key={num}
                    onClick={() => setPageNumber(num)}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      pageNumber === num
                        ? "bg-blue-600 text-white"
                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {num}
                  </button>
                ))}

              <button
                onClick={() =>
                  setPageNumber((prev) =>
                    prev < Math.ceil(totalCount / pageSize) ? prev + 1 : prev,
                  )
                }
                disabled={pageNumber >= Math.ceil(totalCount / pageSize)}
                className="inline-flex items-center px-3 py-1 rounded-md border text-sm font-medium 
                 border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>

            {/* Page size dropdown */}
            <div>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageNumber(1);
                  setPageSize(Number(e.target.value));
                }}
                className="ml-3 px-3 py-2 border rounded-md text-sm  dark:text-white dark:bg-gray-700"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / UPDATE MODAL */}
      {showFormModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white w-full max-w-xl rounded-2xl p-6 shadow-2xl">
            <h2 className="text-lg font-semibold mb-4">
              {isEdit ? "Update Invoice" : "Create Invoice"}
            </h2>

            <div className="grid grid-cols-2 gap-4">
              {/* Vendor */}
              {!user?.vendorId && (
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Vendor
                  </label>
                  <select
                    value={formData.vendorId}
                    disabled={isEdit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        vendorId: Number(e.target.value),
                      })
                    }
                    className="w-full border dark:bg-gray-900 p-2 rounded-lg mt-1"
                  >
                    <option value={0}>Select Vendor</option>
                    {vendors?.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Job */}
              <div>
                <label className="text-sm font-medium text-gray-600">Job</label>
                <select
                  value={formData.jobId}
                  disabled={isEdit}
                  onChange={(e) => {
                    const selectedJobId = Number(e.target.value);

                    const selectedJob = jobs?.find(
                      (job) => job.id === selectedJobId,
                    );

                    setFormData({
                      ...formData,
                      jobId: selectedJobId,
                      subTotalAmount: selectedJob ? selectedJob.cost : 0, // or convertedCost
                    });
                  }}
                  className="w-full border  dark:bg-gray-900 p-2 rounded-lg mt-1"
                >
                  <option value="">Select Job</option>

                  {jobs?.length > 0 ? (
                    jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                      </option>
                    ))
                  ) : (
                    <option disabled>No jobs found</option>
                  )}
                </select>
              </div>
              {/* Terms */}
              <div>
                <label className="text-sm font-medium text-gray-600">Payment Term</label>
                <select
                  value={formData.paymentTermId}
                  disabled={isEdit}
                  onChange={(e) => {
                    const selectedJobId = Number(e.target.value);
                    setFormData({
                      ...formData,
                      paymentTermId: selectedJobId,
                    });
                  }}
                  className="w-full border  dark:bg-gray-900 p-2 rounded-lg mt-1"
                >
                  <option value="">Select Term</option>

                  {terms?.length > 0 ? (
                    terms.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.termName}
                      </option>
                    ))
                  ) : (
                    <option disabled>No Terms found</option>
                  )}
                </select>
              </div>
              {/* Sub Total */}
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Sub Total Amount
                </label>
                <input
                  type="number"
                  value={formData.subTotalAmount}
                  disabled
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      subTotalAmount: Number(e.target.value),
                    })
                  }
                  className="w-full disabled:bg-gray-100 dark:bg-gray-900 border p-2 rounded-lg mt-1"
                />
              </div>

              {/* Tax */}
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Tax Amount
                </label>
                <input
                  type="number"
                  value={formData.taxAmount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      taxAmount: Number(e.target.value),
                    })
                  }
                  className="w-full dark:bg-gray-900 border p-2 rounded-lg mt-1"
                />
              </div>

              {/* Other Charges */}
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-600">
                  Other Amount
                </label>
                <input
                  type="number"
                  value={formData.otherAmount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      otherAmount: Number(e.target.value),
                    })
                  }
                  className="w-full dark:bg-gray-900 border p-2 rounded-lg mt-1"
                />
              </div>
            </div>

            {/* Total (Read Only) */}

            {/* Remarks */}
            <div className="mt-4">
              <label className="text-sm font-medium text-gray-600">
                Remarks
              </label>
              <textarea
                value={formData.remarks}
                onChange={(e) =>
                  setFormData({ ...formData, remarks: e.target.value })
                }
                rows={3}
                className="w-full border dark:bg-gray-900 p-2 rounded-lg mt-1 resize-none"
                placeholder="Add remarks..."
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowFormModal(false)}
                disabled={btnLoading.create}
                className="px-4 py-2 rounded-lg border text-gray-700 dark:hover:bg-gray-500 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={submitInvoice}
                disabled={btnLoading.create}
                className={`px-5 py-2 rounded-lg text-white ${
                  btnLoading.create
                    ? "bg-blue-400"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {btnLoading.create
                  ? "Processing..."
                  : isEdit
                    ? "Submit"
                    : "Create Invoice"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showInvoiceStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b bg-blue-50 dark:bg-blue-200">
              <h3 className="text-lg font-semibold text-blue-800">
                Update Invoice Status
              </h3>
              <p className="text-sm text-blue-600 mt-1">
                Change approval status for this invoice
              </p>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Invoice Status
                </label>
                <select
                  value={selectedStatus ?? ""}
                  onChange={(e) => setSelectedStatus(Number(e.target.value))}
                  className="w-full rounded-lg border dark:bg-gray-900 border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select invoice status</option>
                  {status?.invoiceStatus?.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarks
                </label>

                <textarea
                  rows={3}
                  placeholder="Add approval remarks (optional)"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full rounded-lg dark:bg-gray-900 border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 flex justify-end gap-3 border-t bg-gray-50">
              <button
                onClick={() => setShowInvoiceStatusModal(false)}
                className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button
                onClick={updateInvoiceStatus}
                disabled={btnLoading.updateInvoiceStatus}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg"
              >
                {btnLoading.updateInvoiceStatus
                  ? "Updating..."
                  : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPaymentStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b bg-green-50 dark:bg-green-200">
              <h3 className="text-lg font-semibold text-green-800">
                Update Payment Status
              </h3>
              <p className="text-sm text-green-600 mt-1">
                Mark payment progress for this invoice
              </p>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Status
                </label>
                <select
                  value={selectedStatus ?? ""}
                  onChange={(e) => setSelectedStatus(Number(e.target.value))}
                  className="w-full rounded-lg border dark:bg-gray-800 border-gray-300 px-3 py-2 focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select payment status</option>
                  {status?.paymentStatus?.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Remarks
                </label>

                <textarea
                  rows={3}
                  placeholder="Add approval remarks (optional)"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full rounded-lg dark:bg-gray-800 border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 flex justify-end gap-3 border-t bg-gray-50">
              <button
                onClick={() => setShowPaymentStatusModal(false)}
                className="px-4 py-2 rounded-lg border  text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={updatePaymentStatus}
                disabled={btnLoading.updatePaymentStatus}
                className="bg-green-600 text-white px-5 py-2 rounded-lg"
              >
                {btnLoading.updatePaymentStatus
                  ? "Updating..."
                  : "Update Payment"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showViewModal &&
        (btnLoading?.view ? (
          <InvoiceViewSkeleton />
        ) : (
          selectedInvoice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
              <div className="bg-white dark:bg-gray-900 w-full max-w-4xl max-h-[85vh] rounded-xl shadow-xl overflow-hidden flex flex-col">
                {/* ================= HEADER ================= */}
                <div className="flex justify-between items-center px-5 py-3 border-b bg-gray-100 dark:bg-gray-800">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                      Invoice
                    </h2>
                    {selectedInvoice.invoiceNumber && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        #{selectedInvoice.invoiceNumber}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleCustomPrint}
                      className="p-2 border border-gray-300 dark:border-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      <Printer className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                    </button>
                    <button
                      onClick={() => setShowViewModal(false)}
                      className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      <X className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                    </button>
                  </div>
                </div>

                {/* ================= BODY ================= */}
                <div className="overflow-y-auto">
                  <div
                    id="invoice-print-area"
                    className="p-8 text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-900"
                  >
                    {/* ================= INVOICE HEADER ================= */}
                    <div className="flex justify-between items-start border-b border-gray-200 dark:border-gray-700 pb-6 mb-5">
                      <div>
                        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                          INVOICE
                        </h1>
                        {selectedInvoice.invoiceNumber && (
                          <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Invoice No:{" "}
                            <span className="font-medium">
                              {selectedInvoice.invoiceNumber}
                            </span>
                          </p>
                        )}
                      </div>

                      {selectedInvoice.paymentDate && (
                        <div className="text-right">
                          <p className="text-gray-500 dark:text-gray-400 text-xs">
                            Payment Date
                          </p>
                          <p className="font-semibold text-gray-800 dark:text-white">
                            {new Date(
                              selectedInvoice.paymentDate,
                            ).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* ================= PARTY DETAILS ================= */}
                    <div className="grid grid-cols-2 gap-10 mb-7">
                      {/* Vendor */}
                      {selectedInvoice.vendorName && (
                        <div>
                          <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase mb-3">
                            Vendor Details
                          </h3>
                          <p>
                            <span className="font-medium">Vendor Name:</span>{" "}
                            {selectedInvoice.vendorName}
                          </p>
                        </div>
                      )}

                      {/* Job */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase mb-3">
                          Job Details
                        </h3>

                        {selectedInvoice.jobTitle && (
                          <p className="mb-1">
                            <span className="font-medium">Job Title:</span>{" "}
                            {selectedInvoice.jobTitle}
                          </p>
                        )}

                        {selectedInvoice.jobCost !== null &&
                          selectedInvoice.jobCost !== undefined && (
                            <p>
                              <span className="font-medium">Job Cost:</span>{" "}
                              {getAmount(
                                selectedInvoice.convertedJobCost,
                                selectedInvoice.jobCost,
                              )}
                            </p>
                          )}
                      </div>
                    </div>

                    {/* ================= STATUS ================= */}
                    <div className="grid grid-cols-2 gap-6 mb-7">
                      {selectedInvoice.paymentStatusName && (
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
                          <p className="text-gray-500 dark:text-gray-400 text-xs uppercase mb-1">
                            Payment Status
                          </p>
                          <p className="font-semibold text-gray-800 dark:text-white">
                            {selectedInvoice.paymentStatusName}
                          </p>
                        </div>
                      )}

                      {selectedInvoice.approvalStatusName && (
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
                          <p className="text-gray-500 dark:text-gray-400 text-xs uppercase mb-1">
                            Approval Status
                          </p>
                          <p className="font-semibold text-gray-800 dark:text-white">
                            {selectedInvoice.approvalStatusName}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* ================= AMOUNT SUMMARY ================= */}
                    <div className="max-w-md ml-auto mb-10">
                      <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase mb-3">
                        Amount Summary
                      </h3>

                      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                        {selectedInvoice.subTotalAmount !== null && (
                          <div className="flex justify-between px-4 py-3 border-b dark:border-gray-700">
                            <span>Subtotal</span>
                            <span className="font-medium">
                              {getAmount(
                                selectedInvoice.convertedSubTotalAmount,
                                selectedInvoice.subTotalAmount,
                              )}
                            </span>
                          </div>
                        )}

                        {selectedInvoice.taxAmount !== null && (
                          <div className="flex justify-between px-4 py-3 border-b dark:border-gray-700">
                            <span>Tax</span>
                            <span className="font-medium">
                              {getAmount(
                                selectedInvoice.convertedTaxAmount,
                                selectedInvoice.taxAmount,
                              )}
                            </span>
                          </div>
                        )}

                        {selectedInvoice.otherAmount > 0 && (
                          <div className="flex justify-between px-4 py-3 border-b dark:border-gray-700">
                            <span>Other Charges</span>
                            <span className="font-medium">
                              {getAmount(
                                selectedInvoice.convertedOtherAmount,
                                selectedInvoice.otherAmount,
                              )}
                            </span>
                          </div>
                        )}

                        {selectedInvoice.discountAmount !== null &&
                          selectedInvoice.discountAmount !== 0 && (
                            <div className="flex justify-between px-4 py-3 border-b dark:border-gray-700 text-orange-500">
                              <span>Discount</span>
                              <span className="font-medium">
                                -{" "}
                                {getAmount(
                                  selectedInvoice.convertedDiscountAmount,
                                  selectedInvoice.discountAmount,
                                )}
                              </span>
                            </div>
                          )}

                        {selectedInvoice.advanceAmount !== null &&
                          selectedInvoice.advanceAmount !== 0 && (
                            <div className="flex justify-between px-4 py-3 border-b dark:border-gray-700 text-blue-500">
                              <span>Advance Paid</span>
                              <span className="font-medium">
                                -{" "}
                                {getAmount(
                                  selectedInvoice.convertedAdvanceAmount,
                                  selectedInvoice.advanceAmount,
                                )}
                              </span>
                            </div>
                          )}

                        {selectedInvoice.lateFees !== null &&
                          selectedInvoice.lateFees !== 0 && (
                            <div className="flex justify-between px-4 py-3 border-b dark:border-gray-700 text-red-500">
                              <span>Late Fees</span>
                              <span className="font-medium">
                                {getAmount(
                                  selectedInvoice.convertedLateFees,
                                  selectedInvoice.lateFees,
                                )}
                              </span>
                            </div>
                          )}

                        {selectedInvoice.totalAmount !== null &&
                          selectedInvoice.totalAmount !== 0 && (
                            <div className="flex justify-between px-4 py-3 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-800 font-semibold">
                              <span>Total</span>
                              <span>
                                {getAmount(
                                  selectedInvoice.convertedTotalAmount,
                                  selectedInvoice.totalAmount,
                                )}
                              </span>
                            </div>
                          )}

                        {selectedInvoice.paidAmount !== null && (
                          <div className="flex justify-between px-4 py-3 text-green-500 font-semibold">
                            <span>Paid</span>
                            <span>
                              {getAmount(
                                selectedInvoice.convertedPaidAmount,
                                selectedInvoice.paidAmount,
                              )}
                            </span>
                          </div>
                        )}

                        {selectedInvoice.outstandingAmount !== null && (
                          <div className="flex justify-between px-4 py-3 text-red-500 font-semibold">
                            <span>Outstanding</span>
                            <span>
                              {getAmount(
                                selectedInvoice.convertedOutstandingAmount,
                                selectedInvoice.outstandingAmount,
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ================= REMARKS ================= */}
                    {selectedInvoice.remarks && (
                      <div className="mb-5">
                        <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase mb-2">
                          Remarks
                        </h3>
                        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
                          {selectedInvoice.remarks}
                        </div>
                      </div>
                    )}
                    {/* ================= FOOTER ================= */}
                    <div
                      className="
    mt-6 pt-4
    border-t border-gray-200
    print:fixed print:bottom-0 print:left-0 print:w-full
    print:bg-white print:mt-0 print:pt-3
    print:border-gray-300
  "
                    >
                      <div
                        className="
      mx-auto max-w-6xl px-4
      grid grid-cols-3 gap-4
      print:grid-cols-3 print:items-center
      text-center print:text-xs
    "
                      >
                        {/* LEFT */}
                        <div className="flex justify-center print:justify-start">
                          <img
                            src={logoSrc}
                            alt="Ops Management System"
                            className="h-12 print:h-9 w-auto object-contain"
                          />
                        </div>

                        {/* CENTER */}
                        <div className="flex flex-col items-center">
                          <span className="text-[10px] tracking-wider text-gray-500 dark:text-gray-300 print:text-[9px]">
                            POWERED BY
                          </span>
                          <div className="flex items-center gap-2 mt-1">
                            <img
                              src={logo2}
                              alt="Augsta"
                              className="h-5 print:h-4 w-auto object-contain"
                            />
                            <span className="text-sm print:text-[10px] font-semibold text-gray-700">
                              Augsta Infosystems
                            </span>
                          </div>
                        </div>

                        {/* RIGHT */}
                        <div className="text-[11px] print:text-[10px] dark:text-gray-300 text-gray-500 print:text-right">
                          © 2019 Ops Management System
                          <br />
                          All rights reserved.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        ))}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            {/* ================= HEADER ================= */}
            <div className="px-6 py-4 border-b bg-red-50">
              <h3 className="text-lg font-semibold text-red-700">
                Delete Invoice
              </h3>
            </div>

            {/* ================= BODY ================= */}
            <div className="px-6 py-6 text-sm text-gray-700 space-y-4">
              <p>
                Are you sure you want to delete this invoice?
                <br />
                <span className="text-red-600 font-medium">
                  This action cannot be undone.
                </span>
              </p>

              {/* Remark */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remark <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter reason for deleting this invoice..."
                  className="w-full border rounded-lg px-3 py-2 text-sm
              focus:ring-2 focus:ring-red-500 focus:outline-none"
                  disabled={btnLoading?.delete}
                />
              </div>
            </div>

            {/* ================= FOOTER ================= */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50">
              <button
                onClick={closeDeleteModal}
                disabled={btnLoading?.delete}
                className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteInvoice}
                disabled={btnLoading?.delete || !remarks.trim()}
                className={`px-4 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700
            ${
              btnLoading?.delete || !remarks.trim()
                ? "opacity-50 pointer-events-none"
                : ""
            }
          `}
              >
                {btnLoading?.delete ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">
            {/* 🔥 LOADING STATE */}
            {docLoading ? (
              <div className="animate-pulse space-y-4">
                {/* Header */}
                <div className="h-5 w-40 bg-gray-300 rounded"></div>

                {/* Amount box */}
                <div className="bg-gray-100 p-4 rounded-lg space-y-2">
                  <div className="h-4 w-24 bg-gray-300 rounded"></div>
                  <div className="h-4 w-32 bg-gray-300 rounded"></div>
                </div>

                {/* Remarks */}
                <div className="space-y-2">
                  <div className="h-4 w-20 bg-gray-300 rounded"></div>
                  <div className="h-16 bg-gray-300 rounded"></div>
                </div>

                {/* Payment method */}
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-gray-300 rounded"></div>
                  <div className="h-10 bg-gray-300 rounded"></div>
                </div>

                {/* Card fields */}
                <div className="space-y-3">
                  <div className="h-10 bg-gray-300 rounded"></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-10 bg-gray-300 rounded"></div>
                    <div className="h-10 bg-gray-300 rounded"></div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-3 pt-4">
                  <div className="h-9 w-20 bg-gray-300 rounded"></div>
                  <div className="h-9 w-24 bg-gray-300 rounded"></div>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-semibold mb-4">
                  {paymentSuccess ? "Payment Successful" : "Make Payment"}
                </h2>

                {/* SUCCESS STATE */}
                {paymentSuccess ? (
                  <div className="text-center py-8">
                    <div className="text-green-600 text-4xl mb-2">✓</div>
                    <p className="text-sm text-gray-600">
                      Payment completed successfully
                    </p>
                  </div>
                ) : (
                  <>
                    {/* TOTAL AMOUNT */}
                    <div className="mb-4 bg-gray-50 rounded-lg p-3 text-sm">
                      <div className="flex justify-between font-medium">
                        <span>Total Amount</span>
                        <span className="text-green-600 font-semibold">
                          {selectedInvoice?.convertedFinalPayable !== null &&
                          selectedInvoice?.convertedFinalPayable !==
                            undefined &&
                          selectedInvoice?.convertedFinalPayable > 0
                            ? `${user?.MainCurrencySymbol} ${selectedInvoice?.convertedFinalPayable}`
                            : `${user?.currencySymbol} ${selectedInvoice?.finalPayable}`}
                        </span>
                      </div>
                    </div>

                    {/* REMARKS */}
                    <div className="mb-4">
                      <label className="text-sm font-medium block mb-1">
                        Remarks
                      </label>
                      <textarea
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        rows={2}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                      />
                    </div>

                    {/* PAYMENT METHOD */}
                    <div className="mb-4">
                      <label className="text-sm font-medium block mb-1">
                        Payment Method
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                      >
                        <option value="card">Card (Stripe)</option>
                        <option value="upi">UPI</option>
                        <option value="bank">Bank Transfer</option>
                        <option value="cash">Cash</option>
                      </select>
                    </div>

                    {/* CARD FORM */}
                    {paymentMethod === "card" && (
                      <div className="space-y-4 mb-4">
                        <div className="border rounded-lg px-3 py-2">
                          <CardNumberElement options={STRIPE_STYLE} />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="border rounded-lg px-3 py-2">
                            <CardExpiryElement options={STRIPE_STYLE} />
                          </div>
                          <div className="border rounded-lg px-3 py-2">
                            <CardCvcElement options={STRIPE_STYLE} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ACTIONS */}
                    <div className="flex justify-end gap-3 mt-6">
                      <button
                        onClick={() => setShowPaymentModal(false)}
                        className="px-4 py-2 text-sm border rounded-lg"
                      >
                        Cancel
                      </button>

                      <button
                        disabled={
                          !stripe || loadingPayment || paymentMethod !== "card"
                        }
                        onClick={handleStripePayment}
                        className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg disabled:opacity-50"
                      >
                        {loadingPayment ? "Processing..." : "Pay Now"}
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {showModal &&
        (docLoading ? (
          <InvoiceViewSkeleton />
        ) : (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 z-50 flex items-start justify-center p-4 overflow-y-auto">
            <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-lg border border-gray-200 max-h-[90vh] flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10 rounded-t-2xl">
                <h3 className="text-lg font-medium text-gray-900">
                  Job Details
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-xl"
                >
                  ×
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                {/* Job & Assignment Info */}

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Job Info */}

                    {/* Job Information */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-900 mb-3 text-lg">
                        Job Information
                      </h4>
                      <div className="space-y-2 text-sm text-gray-700">
                        <div>
                          <strong>Title:</strong>{" "}
                          <span className="text-gray-900">
                            {selectedJob.title}
                          </span>
                        </div>

                        <div>
                          <strong>Category:</strong> {selectedJob.category}
                        </div>

                        <div>
                          <strong>Priority:</strong>{" "}
                          {getPriorityBadge(selectedJob.priorityName)}
                        </div>

                        <div>
                          <strong>Status:</strong>{" "}
                          {getStatusBadge(selectedJob.statusName)}
                        </div>
                        <div>
                          <strong>Vendor Name:</strong> {selectedJob.vendorName}
                        </div>
                      </div>
                    </div>

                    {/* Assignment */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-900 mb-3 text-lg">
                        Assignment
                      </h4>
                      <div className="space-y-2 text-sm text-gray-700">
                        <div>
                          <strong>Assigned To:</strong>{" "}
                          {selectedJob.teamName
                            ? selectedJob.teamName
                            : selectedJob.assignedUserName || "Not yet"}
                        </div>

                        <div>
                          <strong>Team:</strong> {selectedJob.team}
                        </div>

                        <div>
                          <strong>Due Date:</strong>{" "}
                          {selectedJob.dueDate
                            ? new Date(selectedJob.dueDate).toLocaleDateString()
                            : "N/A"}
                        </div>

                        <div>
                          <strong>Progress:</strong> {selectedJob.progress}%
                        </div>
                      </div>
                    </div>
                  </div>
                  <>
                    {/* Description */}
                    {/* Description */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <h4 className="font-semibold text-gray-900 mb-2 text-lg">
                        Description
                      </h4>
                      <p className="text-gray-700 text-sm">
                        {selectedJob.description}
                      </p>
                    </div>

                    {/* Location */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-700 text-sm">
                        {selectedJob.location}
                      </span>
                    </div>

                    {/* Time, Cost, Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Time Tracking */}
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                          Time Tracking
                        </h4>
                        <div className="text-gray-700 text-sm">
                          <div>Estimated: {selectedJob?.estimatedHours}h</div>

                          <div>Actual: {selectedJob?.actualHours}h</div>
                        </div>
                      </div>

                      {/* Cost */}
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                          Cost
                        </h4>

                        {/* Main Cost */}
                        <div className="text-gray-700 text-sm">
                          {user?.currencySymbol}{" "}
                          {selectedJob?.cost?.toLocaleString() || 0}
                        </div>

                        {/* Converted Cost */}
                        {selectedJob?.convertedCost ? (
                          <div className="text-xs text-gray-500 mt-1">
                            {user?.MainCurrencySymbol}{" "}
                            {selectedJob.convertedCost.toLocaleString()}
                          </div>
                        ) : null}
                      </div>

                      {/* Dates */}
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                          Dates
                        </h4>
                        <div className="text-gray-700 text-sm space-y-1">
                          <div>
                            <strong>Created:</strong>{" "}
                            {new Date(
                              selectedJob.createdDate,
                            ).toLocaleDateString()}
                          </div>

                          <div>
                            <strong>Due:</strong>{" "}
                            {new Date(selectedJob.dueDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                </div>
                {/* Documents Section */}
              </div>
              {/* Footer */}
            </div>
          </div>
        ))}

      {showModalClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
            {/* ================= GLOBAL LOADER ================= */}
            {docLoading && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-gray-600 font-medium">
                    Loading owner details...
                  </p>
                </div>
              </div>
            )}

            {/* ================= HEADER ================= */}
            <div className="px-6 py-5 border-b flex items-center justify-between bg-white">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-lg">
                  {selectedCustomer?.firstName?.charAt(0) || "O"}
                </div>

                {/* Title */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Owner Details
                  </h2>
                  <p className="text-xs text-gray-500">
                    Personal & contact information
                  </p>
                </div>
              </div>

              {/* Close */}
              <button
                disabled={docLoading}
                onClick={() => setShowModalClinet(false)}
                className={`text-xl ${
                  docLoading
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                ✕
              </button>
            </div>

            {/* ================= BODY ================= */}
            <div className="px-6 py-5 max-h-[65vh] overflow-y-auto">
              {/* Owner Name */}
              <div className="mb-4">
                <h3 className="text-base font-semibold text-gray-900">
                  {`${selectedCustomer?.firstName || ""} ${selectedCustomer?.lastName || ""}`.trim() ||
                    "—"}
                </h3>

                <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
                  {/* Email */}
                  {selectedCustomer?.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-blue-400" />
                      <span className="truncate max-w-[220px]">
                        {selectedCustomer.email}
                      </span>
                    </div>
                  )}

                  {/* Phone */}
                  {selectedCustomer?.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-blue-400" />
                      <span>{selectedCustomer.phone}</span>
                    </div>
                  )}

                  {/* Location */}
                  {selectedCustomer?.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-400" />
                      <span>{selectedCustomer.location}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Owner Info */}
              <h4 className="text-xs uppercase tracking-wide text-gray-500 font-semibold mb-3">
                Additional Information
              </h4>

              <div className="divide-y rounded-lg border bg-gray-50">
                {Object.entries(selectedCustomer || {})
                  .filter(([key, value]) => {
                    const hiddenKeys = [
                      "id",
                      "branchId",
                      "jobs",
                      "firstName",
                      "lastName",
                      "email",
                      "phone",
                      "location",
                    ];
                    if (hiddenKeys.includes(key)) return false;
                    if (!value || (Array.isArray(value) && value.length === 0))
                      return false;
                    return true;
                  })
                  .map(([key, value]) => (
                    <div
                      key={key}
                      className="flex justify-between px-4 py-3 text-sm"
                    >
                      <span className="text-gray-500 capitalize">
                        {key.replace(/([A-Z])/g, " $1")}
                      </span>
                      <span className="text-gray-900 font-medium">
                        {String(value)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* ================= FOOTER ================= */}
            <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
              <button
                disabled={docLoading}
                onClick={() => setShowModalClinet(false)}
                className={`px-4 py-2 text-sm rounded-lg border ${
                  docLoading
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTES & DOCS MODALS are SAME as earlier – logic already wired */}
    </div>
  );
};

export default InvoiceManagement;
