import React, { useState } from "react";

interface BOQExtractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  isLoading?: boolean;
  onViewRawDocument?: () => void;
  onDownload?: () => void;
}

export const BOQExtractionModal: React.FC<BOQExtractionModalProps> = ({
  isOpen,
  onClose,
  data,
  isLoading = false,
  onViewRawDocument,
  onDownload,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSection, setSelectedSection] = useState("all");

  if (!isOpen) return null;

  const isActuallyLoading = isLoading || Boolean(data?.isLoading);

  const boqItems =
    Array.isArray(data?.items) && data.items.length > 0
      ? data.items
      : Array.isArray(data?.extractionDetails?.items)
        ? data.extractionDetails.items
        : [];

  const boqDetails = data?.extractionDetails || {};
  const boqHeader = data?.header || boqDetails?.header || {};
  const detailHeader = boqDetails?.header || {};

  const tenderNo = boqHeader?.tenderNumber || detailHeader?.tenderNo || "-";
  const issuedBy = boqHeader?.issuedBy || detailHeader?.issuedBy || "-";
  const contactPerson = boqHeader?.contactPerson || detailHeader?.contactName || "-";
  const contactPhone = boqHeader?.contactNumber || detailHeader?.contactPhone || "-";

  const rawClosing = detailHeader?.closingDate || boqHeader?.closingDate || "";
  const closingDate =
    rawClosing && !rawClosing.startsWith("0001")
      ? rawClosing.includes("T")
        ? rawClosing.split("T")[0]
        : rawClosing
      : "-";

  const projectTitle = detailHeader?.projectTitle || boqHeader?.projectTitle || "";
  const fileName = boqDetails?.fileName || data?.fileName || "";
  const boqStatus = data?.status || boqDetails?.status || (isActuallyLoading ? "extracting" : "completed");
  const isNeedsReview =
    String(boqStatus).toLowerCase() === "needs-review" || boqDetails?.requiresReview;
  const totalItemsCount = data?.totalItems || boqDetails?.totalItems || boqItems.length || 0;
  const pagesInspected = boqDetails?.pagesInspected;

  const uniqueSections: string[] = Array.from(
    new Set(boqItems.map((item: any) => item.section).filter(Boolean))
  ) as string[];

  const filteredItems = boqItems.filter((item: any, idx: number) => {
    const detailItem = boqDetails.items?.[idx];
    const itemNo = String(item.itemNumber || detailItem?.itemNumber || "").toLowerCase();
    const desc = String(item.description || detailItem?.description || "").toLowerCase();
    const section = String(item.section || detailItem?.section || "").toLowerCase();
    const category = String(item.category || detailItem?.category || "").toLowerCase();

    const matchesSearch =
      !searchQuery ||
      itemNo.includes(searchQuery.toLowerCase()) ||
      desc.includes(searchQuery.toLowerCase()) ||
      section.includes(searchQuery.toLowerCase()) ||
      category.includes(searchQuery.toLowerCase());

    const matchesSection =
      selectedSection === "all" ||
      (item.section || detailItem?.section) === selectedSection;

    return matchesSearch && matchesSection;
  });

  const grandTotal = boqItems.reduce(
    (sum: number, i: any) => sum + (Number(i.amount) || 0),
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 animate-fadeIn">
      <div className="bg-white dark:bg-gray-900 w-full max-w-7xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] border border-gray-200 dark:border-gray-700 transition-all duration-300">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-2 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-800 dark:via-gray-850 dark:to-gray-900">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                />
              </svg>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Smart BOQ Builder
                </h2>
                {isActuallyLoading ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 border border-blue-300 dark:border-blue-700 flex items-center gap-1.5 animate-pulse">
                    <span className="inline-block w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
                    Extracting with AI...
                  </span>
                ) : isNeedsReview ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1">
                    <span>⚠️</span> Needs Review
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 flex items-center gap-1">
                    <span>✓</span> Extracted
                  </span>
                )}
              </div>
              {fileName && (
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-full sm:max-w-md">
                  📄 {fileName}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition flex items-center gap-1.5"
                title="Download BOQ Document"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download
              </button>
            )}
            {onViewRawDocument && (
              <button
                type="button"
                onClick={onViewRawDocument}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-700 dark:text-gray-300 transition"
                title="View Original Document"
              >
                View PDF File
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-xl transition"
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        {isActuallyLoading ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center flex-1 space-y-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/25 animate-pulse">
                <svg className="w-8 h-8 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
              </div>
            </div>
            <div className="text-center max-w-md space-y-2">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Extracting BOQ with AI...
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Please wait while we parse line items, descriptions, quantities, and pricing from the document.
              </p>
            </div>
            <div className="w-full max-w-3xl bg-gray-50/80 dark:bg-gray-800/40 rounded-xl p-5 border border-gray-200 dark:border-gray-700 space-y-3">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 animate-pulse"></div>
              <div className="space-y-2 pt-2">
                <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded animate-pulse opacity-75"></div>
                <div className="h-9 bg-gray-200 dark:bg-gray-700 rounded animate-pulse opacity-50"></div>
              </div>
            </div>
          </div>
        ) : (
          <div className="overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar flex-1">
            {/* Tender Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-gradient-to-br from-blue-50/80 to-blue-100/40 dark:from-gray-800 dark:to-gray-800/60 p-4 rounded-xl border border-blue-100 dark:border-gray-700">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-blue-600 dark:text-blue-400">
                  Tender Reference
                </span>
                <p className="text-base font-bold text-gray-900 dark:text-white mt-1 truncate" title={tenderNo}>
                  {tenderNo}
                </p>
                {projectTitle && (
                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 truncate" title={projectTitle}>
                    {projectTitle}
                  </p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  By: {issuedBy}
                </p>
              </div>

              <div className="bg-gradient-to-br from-indigo-50/80 to-indigo-100/40 dark:from-gray-800 dark:to-gray-800/60 p-4 rounded-xl border border-indigo-100 dark:border-gray-700">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-indigo-600 dark:text-indigo-400">
                  Contact Person
                </span>
                <p className="text-base font-bold text-gray-900 dark:text-white mt-1 truncate" title={contactPerson}>
                  {contactPerson}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 flex items-center gap-1">
                  <span>📞</span> {contactPhone}
                </p>
              </div>

              <div className="bg-gradient-to-br from-amber-50/80 to-amber-100/40 dark:from-gray-800 dark:to-gray-800/60 p-4 rounded-xl border border-amber-100 dark:border-gray-700">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-amber-600 dark:text-amber-400">
                  Closing Date & Timeline
                </span>
                <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                  {closingDate}
                </p>
                {pagesInspected ? (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {pagesInspected} Pages Inspected
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Format: {boqDetails.sourceFormat?.toUpperCase() || "PDF"}
                  </p>
                )}
              </div>

              <div className="bg-gradient-to-br from-emerald-50/80 to-emerald-100/40 dark:from-gray-800 dark:to-gray-800/60 p-4 rounded-xl border border-emerald-100 dark:border-gray-700">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
                  Items Extracted
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {totalItemsCount}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    items {uniqueSections.length > 0 ? `in ${uniqueSections.length} sections` : ""}
                  </span>
                </div>
              </div>
            </div>

            {/* Notice / Diagnostics */}
            {isNeedsReview && (
              <div className="p-3.5 bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-start gap-3">
                <span className="text-lg">ℹ️</span>
                <div className="text-xs text-amber-800 dark:text-amber-200">
                  <p className="font-semibold">Review Diagnostics</p>
                  <p className="mt-0.5 text-amber-700 dark:text-amber-300">
                    {data.message || "Extraction completed with diagnostics. Review quantities and descriptions below."}
                  </p>
                </div>
              </div>
            )}

            {/* Filters & Search */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  🔍
                </span>
                <input
                  type="text"
                  placeholder="Search item #, description, section..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Section Filter Pills */}
              {uniqueSections.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                  <button
                    type="button"
                    onClick={() => setSelectedSection("all")}
                    className={`px-3 py-1 text-xs rounded-lg whitespace-nowrap font-medium transition ${selectedSection === "all"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                      }`}
                  >
                    All ({boqItems.length})
                  </button>
                  {uniqueSections.map((sec) => {
                    const count = boqItems.filter((i: any) => i.section === sec).length;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setSelectedSection(sec)}
                        className={`px-3 py-1 text-xs rounded-lg whitespace-nowrap font-medium transition ${selectedSection === sec
                            ? "bg-blue-600 text-white shadow-sm"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                          }`}
                        title={sec}
                      >
                        {sec.length > 25 ? sec.substring(0, 25) + "..." : sec} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Items Mobile Cards & Desktop Table */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden">
              <div className="block md:hidden max-h-[46vh] overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
                {filteredItems.length > 0 ? (
                  filteredItems.map((item: any, index: number) => {
                    const detailItem = boqDetails.items?.[index];
                    const itemNo = item.itemNumber || detailItem?.itemNumber || "";
                    const sec = item.section || detailItem?.section || "";
                    const unit = item.unit || detailItem?.unit;
                    const qty = item.quantity != null && Number(item.quantity) > 0 ? item.quantity : (detailItem?.rawQuantity || item.rawQuantity || "—");
                    const rate = item.rate != null && Number(item.rate) > 0 ? `R ${Number(item.rate).toFixed(2)}` : (detailItem?.rawRate || "—");
                    const amt = item.amount != null && Number(item.amount) > 0 ? `R ${Number(item.amount).toFixed(2)}` : (detailItem?.rawAmount || "—");
                    return (
                      <div key={item.id || index} className="p-3.5 space-y-1.5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white leading-snug">
                            {itemNo ? `#${itemNo} • ` : `${index + 1}. `}{item.description}
                          </span>
                          <span className="font-bold text-blue-600 shrink-0">{amt}</span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                          <span>{sec || "General"}{unit ? ` • ${unit}` : ""}</span>
                          <span>Qty: {qty} • Rate: {rate}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="px-4 py-8 text-center text-xs text-gray-400">
                    No matching BOQ items found
                  </div>
                )}
              </div>
              <div className="hidden md:block overflow-x-auto max-h-[46vh]">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-xs">
                  <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-2.5 text-left font-semibold text-gray-600 dark:text-gray-300 w-12">#</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-gray-600 dark:text-gray-300 w-20">Item #</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-gray-600 dark:text-gray-300">Description</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-gray-600 dark:text-gray-300 w-36">Section / Category</th>
                      <th className="px-3 py-2.5 text-center font-semibold text-gray-600 dark:text-gray-300 w-16">Unit</th>
                      <th className="px-3 py-2.5 text-right font-semibold text-gray-600 dark:text-gray-300 w-16">Qty</th>
                      <th className="px-3 py-2.5 text-right font-semibold text-gray-600 dark:text-gray-300 w-20">Rate</th>
                      <th className="px-3 py-2.5 text-right font-semibold text-gray-600 dark:text-gray-300 w-24">Amount</th>
                      <th className="px-3 py-2.5 text-center font-semibold text-gray-600 dark:text-gray-300 w-16">Page</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredItems.length > 0 ? (
                      filteredItems.map((item: any, index: number) => {
                        const detailItem = boqDetails.items?.[index];
                        const warnings = detailItem?.warnings || item.warnings || [];
                        const itemNo = item.itemNumber || detailItem?.itemNumber || "";
                        const sec = item.section || detailItem?.section || "";
                        const cat = item.category || detailItem?.category || "";
                        const page = item.pageNumber || detailItem?.sources?.[0]?.page;

                        return (
                          <tr
                            key={item.id || index}
                            className="hover:bg-blue-50/60 dark:hover:bg-gray-800/60 transition-colors"
                          >
                            <td className="px-3 py-2 text-gray-400 font-mono">
                              {index + 1}
                            </td>
                            <td className="px-3 py-2 font-medium">
                              {itemNo ? (
                                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                                  {itemNo}
                                </span>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-gray-800 dark:text-gray-200 max-w-md">
                              <div className="line-clamp-2 leading-relaxed" title={item.description}>
                                {item.description}
                              </div>
                              {warnings.length > 0 && (
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {warnings.map((w: string, wIdx: number) => (
                                    <span
                                      key={wIdx}
                                      className="text-[10px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200/60"
                                    >
                                      ⚠️ {w}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex flex-col gap-0.5">
                                {sec && (
                                  <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400 truncate max-w-[140px]" title={sec}>
                                    {sec}
                                  </span>
                                )}
                                {cat && (
                                  <span className="text-[10px] text-purple-600 dark:text-purple-400 truncate max-w-[140px]" title={cat}>
                                    📁 {cat}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2 text-center">
                              {item.unit || detailItem?.unit ? (
                                <span className="px-1.5 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                  {item.unit || detailItem?.unit}
                                </span>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-right font-medium text-gray-700 dark:text-gray-300">
                              {item.quantity != null && Number(item.quantity) > 0
                                ? item.quantity
                                : (detailItem?.rawQuantity || item.rawQuantity || "—")}
                            </td>
                            <td className="px-3 py-2 text-right text-gray-600 dark:text-gray-400">
                              {item.rate != null && Number(item.rate) > 0
                                ? `R ${Number(item.rate).toFixed(2)}`
                                : (detailItem?.rawRate || "—")}
                            </td>
                            <td className="px-3 py-2 text-right font-semibold text-gray-800 dark:text-gray-200">
                              {item.amount != null && Number(item.amount) > 0
                                ? `R ${Number(item.amount).toFixed(2)}`
                                : (detailItem?.rawAmount || "—")}
                            </td>
                            <td className="px-3 py-2 text-center text-gray-400 font-mono text-[11px]">
                              {page ? `p.${page}` : "—"}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={9} className="px-4 py-8 text-center text-gray-400">
                          No matching BOQ items found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Bottom Status Bar */}
              <div className="px-4 py-2.5 border-t border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/80 flex flex-wrap justify-between items-center text-xs text-gray-600 dark:text-gray-300">
                <p>
                  Showing <span className="font-semibold">{filteredItems.length}</span> of{" "}
                  <span className="font-semibold">{boqItems.length}</span> items
                </p>
                <p className="font-semibold text-gray-800 dark:text-gray-100">
                  Calculated Grand Total: R {grandTotal.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Document Totals Structure if present in extraction */}
            {boqDetails.totals && boqDetails.totals.length > 0 && (
              <div className="bg-slate-50 dark:bg-gray-800/70 p-4 rounded-xl border border-slate-200 dark:border-gray-700 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <span>📊</span> Document Totals & Tax Breakdown
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {boqDetails.totals.map((tot: any, tIdx: number) => (
                    <div
                      key={tIdx}
                      className="flex justify-between items-center bg-white dark:bg-gray-900 px-3 py-2 rounded-lg border border-slate-200/80 dark:border-gray-700 text-xs"
                    >
                      <span className="font-medium text-slate-700 dark:text-slate-300 truncate mr-2" title={tot.label}>
                        {tot.label}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {tot.amount != null ? `R ${Number(tot.amount).toFixed(2)}` : (tot.rawAmount || "—")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-between items-center px-6 py-3.5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex-shrink-0">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Total items extracted: {totalItemsCount}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
