import { Capacitor, registerPlugin } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";
import { showSuccess } from "./toast";

interface DownloadSaverPlugin {
  saveToDownloads(options: {
    fileName: string;
    base64Data: string;
    mimeType?: string;
  }): Promise<{
    uri: string;
    fileName: string;
    savedPath: string;
    mimeType: string;
  }>;
  openFile(options: {
    uri: string;
    mimeType?: string;
    title?: string;
  }): Promise<void>;
}

const DownloadSaver = registerPlugin<DownloadSaverPlugin>("DownloadSaver");

const flatten = (rows: Record<string, unknown>[]) => {
  if (!rows.length) return { headers: [] as string[], body: [] as unknown[][] };
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const body = rows.map((row) =>
    headers.map((h) => {
      const v = row[h];
      if (v === null || v === undefined) return "";
      if (typeof v === "object") return JSON.stringify(v);
      return v;
    })
  );
  return { headers, body };
};

const sanitizeFileName = (fileName: string) =>
  (fileName || "export_file").trim().replace(/[\\/:*?"<>|]+/g, "_");

const stripExtension = (fileName: string, ext: string) => {
  const escaped = ext.replace(".", "\\.");
  return fileName.replace(new RegExp(`\\.${escaped}$`, "i"), "");
};

const blobToBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Failed to read file data."));
        return;
      }
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error("Failed to read file blob."));
    reader.readAsDataURL(blob);
  });

const saveAndShareOnNative = async (blob: Blob, fileName: string): Promise<void> => {
  const safeName = sanitizeFileName(fileName);
  const base64Data = await blobToBase64(blob);

  // 1. Save directly to the phone's public Downloads/Flipware folder (MediaStore on Android 10+)
  if (Capacitor.getPlatform() === "android") {
    try {
      const saved = await DownloadSaver.saveToDownloads({
        fileName: safeName,
        base64Data,
        mimeType: blob.type || undefined,
      });

      showSuccess(`Saved to ${saved.savedPath}`);

      try {
        await DownloadSaver.openFile({
          uri: saved.uri,
          mimeType: saved.mimeType,
          title: `Open ${saved.fileName}`,
        });
      } catch (openErr: any) {
        const errMsg = String(openErr?.message || openErr || "");
        // If no PDF/Excel viewer app exists, fall back to cache Share sheet
        if (errMsg.includes("NO_VIEWER_APP")) {
          await Filesystem.writeFile({
            path: safeName,
            data: base64Data,
            directory: Directory.Cache,
            recursive: true,
          });
          const { uri } = await Filesystem.getUri({
            path: safeName,
            directory: Directory.Cache,
          });
          await Share.share({
            title: safeName,
            files: [uri],
            dialogTitle: `Share or Open ${safeName}`,
          }).catch(() => {});
        }
      }
      return;
    } catch (nativeErr) {
      console.warn("DownloadSaver failed, falling back to cache + Share:", nativeErr);
    }
  }

  // Fallback (iOS or if DownloadSaver unavailable)
  await Filesystem.writeFile({
    path: safeName,
    data: base64Data,
    directory: Directory.Cache,
    recursive: true,
  });

  const { uri } = await Filesystem.getUri({
    path: safeName,
    directory: Directory.Cache,
  });

  try {
    await Share.share({
      title: safeName,
      files: [uri],
      dialogTitle: `Open or Save ${safeName}`,
    });
  } catch (err: any) {
    const msg = String(err?.message || err || "").toLowerCase();
    if (!msg.includes("cancel") && !msg.includes("abort")) {
      throw err;
    }
  }
};

export const exportToCsv = async (
  rows: Record<string, unknown>[],
  fileName: string
): Promise<void> => {
  const { headers, body } = flatten(rows);
  const escape = (v: unknown) => {
    const s = String(v ?? "");
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [
    headers.map(escape).join(","),
    ...body.map((r) => r.map(escape).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const baseName = stripExtension(fileName, "csv");
  await triggerDownload(blob, `${baseName}.csv`);
};

export const exportToExcel = async (
  rows: Record<string, unknown>[],
  fileName: string
): Promise<void> => {
  const { headers, body } = flatten(rows);
  const aoa: unknown[][] =
    headers.length > 0 ? [headers, ...body] : [["No records available"]];

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);
  if (headers.length > 0) {
    worksheet["!cols"] = headers.map((header, colIdx) => {
      const maxCellLen = body.reduce((max, row) => {
        const len = String(row[colIdx] ?? "").length;
        return Math.max(max, len);
      }, header.length);
      return { wch: Math.min(Math.max(maxCellLen + 3, 12), 45) };
    });
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

  const wbArray = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([wbArray], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const baseName = stripExtension(fileName, "xlsx");
  await triggerDownload(blob, `${baseName}.xlsx`);
};

export const exportToPdf = async (
  rows: Record<string, unknown>[],
  fileName: string,
  title?: string,
  subtitle?: string
): Promise<void> => {
  const { headers, body } = flatten(rows);
  const orientation = headers.length > 5 ? "landscape" : "portrait";
  const doc = new jsPDF({
    orientation,
    unit: "pt",
    format: "a4",
  });

  const reportTitle = (title || fileName).trim();
  const generatedText = `Generated: ${new Date().toLocaleString()}${
    rows.length ? `  •  Total Records: ${rows.length}` : ""
  }`;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(17, 24, 39);
  doc.text(reportTitle, 36, 40);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(subtitle ? `${subtitle}  •  ${generatedText}` : generatedText, 36, 58);

  if (headers.length > 0 && body.length > 0) {
    autoTable(doc, {
      startY: 72,
      head: [headers],
      body: body.map((row) => row.map((cell) => String(cell ?? ""))),
      margin: { top: 72, right: 32, bottom: 36, left: 32 },
      styles: {
        fontSize: headers.length > 9 ? 7 : 8,
        cellPadding: 4,
        overflow: "linebreak",
        textColor: [30, 41, 59],
      },
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      didDrawPage: (data) => {
        const pageCount = doc.getNumberOfPages();
        const pageSize = doc.internal.pageSize;
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Page ${data.pageNumber} of ${pageCount}`,
          pageSize.getWidth() - 80,
          pageSize.getHeight() - 16
        );
      },
    });
  } else {
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text("No records available for this report.", 36, 90);
  }

  const pdfBlob = doc.output("blob");
  const baseName = stripExtension(fileName, "pdf");
  await triggerDownload(pdfBlob, `${baseName}.pdf`);
};

export const exportMapElementToPdf = async ({
  element,
  rows,
  fileName,
  title = "Day Planner - Map Report",
  subtitle,
}: {
  element: HTMLElement | null;
  rows: Record<string, unknown>[];
  fileName: string;
  title?: string;
  subtitle?: string;
}): Promise<void> => {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const generatedText = `Generated: ${new Date().toLocaleString()}${
    rows.length ? `  •  Mapped Jobs: ${rows.length}` : ""
  }`;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(17, 24, 39);
  doc.text(title, 32, 34);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(subtitle ? `${subtitle}  •  ${generatedText}` : generatedText, 32, 50);

  let renderedMapImage = false;
  if (element) {
    try {
      const canvas = await html2canvas(element, {
        useCORS: true,
        allowTaint: false,
        scale: 1.5,
        backgroundColor: "#f8fafc",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.9);
      const maxImgW = pageWidth - 64;
      const maxImgH = pageHeight - 86;
      const ratio = Math.min(maxImgW / canvas.width, maxImgH / canvas.height);
      const drawW = canvas.width * ratio;
      const drawH = canvas.height * ratio;
      const drawX = (pageWidth - drawW) / 2;
      doc.addImage(imgData, "JPEG", drawX, 62, drawW, drawH);
      renderedMapImage = true;
    } catch (captureErr) {
      console.warn("Map screenshot capture skipped (CORS/tile limitation):", captureErr);
    }
  }

  const { headers, body } = flatten(rows);
  if (headers.length > 0 && body.length > 0) {
    if (renderedMapImage) {
      doc.addPage("a4", "landscape");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(17, 24, 39);
      doc.text(`${title} — Mapped Jobs List`, 32, 34);
    }

    autoTable(doc, {
      startY: renderedMapImage ? 48 : 66,
      head: [headers],
      body: body.map((row) => row.map((cell) => String(cell ?? ""))),
      margin: { top: 48, right: 32, bottom: 32, left: 32 },
      styles: {
        fontSize: headers.length > 8 ? 7 : 8,
        cellPadding: 4,
        overflow: "linebreak",
        textColor: [30, 41, 59],
      },
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    });
  }

  const pdfBlob = doc.output("blob");
  const baseName = stripExtension(fileName, "pdf");
  await triggerDownload(pdfBlob, `${baseName}.pdf`);
};

export const triggerDownload = async (blob: Blob, fileName: string): Promise<void> => {
  const safeName = sanitizeFileName(fileName);

  if (Capacitor.isNativePlatform()) {
    try {
      await saveAndShareOnNative(blob, safeName);
      return;
    } catch (err) {
      console.error("Native mobile file export failed:", err);
      throw err;
    }
  }

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = safeName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => window.URL.revokeObjectURL(url), 2000);
};

export const previewBlobFile = async (
  blob: Blob,
  fallbackFileName: string = "Preview_Report.pdf"
): Promise<void> => {
  if (Capacitor.isNativePlatform()) {
    await triggerDownload(blob, fallbackFileName);
    return;
  }

  const url = window.URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => window.URL.revokeObjectURL(url), 30000);
};

export const openOrDownloadDocument = async (
  uri?: string | null,
  fallbackFileName?: string
): Promise<void> => {
  if (!uri) return;

  if (!Capacitor.isNativePlatform()) {
    window.open(uri, "_blank");
    return;
  }

  try {
    const res = await fetch(uri);
    if (!res.ok) {
      throw new Error(`Failed to fetch document (Status: ${res.status})`);
    }
    const blob = await res.blob();
    const rawFromUri = uri.startsWith("blob:")
      ? ""
      : uri.split("?")[0].split("/").pop() || "";
    const inferredName =
      fallbackFileName ||
      rawFromUri ||
      (blob.type.includes("spreadsheet") || blob.type.includes("excel")
        ? "Document.xlsx"
        : blob.type.includes("csv")
          ? "Document.csv"
          : blob.type.includes("image/")
            ? `Document.${blob.type.split("/")[1] || "png"}`
            : "Document.pdf");

    await triggerDownload(blob, inferredName);
  } catch (err) {
    console.warn("Native document fetch/share failed, falling back to window.open:", err);
    window.open(uri, "_blank");
  }
};
