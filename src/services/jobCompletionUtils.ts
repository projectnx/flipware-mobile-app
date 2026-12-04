/**
 * Utility functions for Job Completion Reports
 */

export const isJobCompleted = (job: any): boolean => {
  if (!job) return false;
  const statusStr = String(job.statusName || job.status || "").toLowerCase().trim();
  return (
    statusStr === "completed" ||
    statusStr === "6" ||
    job.status === 6
  );
};

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MiB

export interface ProcessedPhoto {
  rawBase64: string;
  dataUrl: string;
  fileName: string;
  fileSizeBytes: number;
}

/**
 * Validates and reads an image file into raw base64 and dataUrl preview
 */
export const processPhotoFile = (file: File): Promise<ProcessedPhoto> => {
  return new Promise((resolve, reject) => {
    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type.toLowerCase())) {
      return reject(new Error("Only PNG and JPEG formats are supported."));
    }

    if (file.size > MAX_PHOTO_BYTES) {
      return reject(new Error(`Photo size exceeds 5 MiB limit (${(file.size / (1024 * 1024)).toFixed(2)} MiB).`));
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      // Strip data url scheme prefix to get raw base64
      const rawBase64 = dataUrl.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");
      resolve({
        rawBase64,
        dataUrl,
        fileName: file.name,
        fileSizeBytes: file.size,
      });
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
};
