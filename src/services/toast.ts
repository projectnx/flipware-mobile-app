// src/utils/toastService.ts
import { toast, ToastOptions } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const isMobile =
  typeof window !== "undefined" ? window.innerWidth < 640 : false;

const baseOptions: ToastOptions = {
  position: isMobile ? "bottom-center" : "top-right",
  autoClose: isMobile ? 2200 : 2800,
  hideProgressBar: true,
  closeOnClick: true,
  pauseOnHover: false,
  draggable: true,
  draggablePercent: isMobile ? 35 : 60,
  closeButton: !isMobile,
  className:
    "rounded-xl px-4 py-2 text-sm shadow-lg flex items-center gap-2 max-w-[90vw]",
};

export const showSuccess = (message: string) => {
  toast.success(message, {
    ...baseOptions,
    className:
      baseOptions.className +
      " bg-emerald-600 text-white",
  });
};

export const showError = (message: string) => {
  toast.error(message, {
    ...baseOptions,
    className:
      baseOptions.className +
      " bg-red-600 text-white",
  });
};

export const showWarning = (message: string) => {
  toast.warn(message, {
    ...baseOptions,
    className:
      baseOptions.className +
      " bg-amber-500 text-gray-900",
  });
};

export const showInfo = (message: string) => {
  toast.info(message, {
    ...baseOptions,
    className:
      baseOptions.className +
      " bg-blue-600 text-white",
  });
};
