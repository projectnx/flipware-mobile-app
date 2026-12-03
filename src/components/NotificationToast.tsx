import { X, Info, CheckCircle, AlertTriangle, XCircle, Ban } from "lucide-react";

const getTypeStyle = (type) => {
  switch (type) {
    case 1: // Info
      return {
        icon: <Info className="w-4 h-4 text-blue-500" />,
        dot: "bg-blue-500",
      };

    case 2: // Success
      return {
        icon: <CheckCircle className="w-4 h-4 text-green-500" />,
        dot: "bg-green-500",
      };

    case 3: // Warning
      return {
        icon: <AlertTriangle className="w-4 h-4 text-yellow-500" />,
        dot: "bg-yellow-500",
      };

    case 4: // Error
      return {
        icon: <XCircle className="w-4 h-4 text-red-500" />,
        dot: "bg-red-500",
      };

    case 5: // Reject
      return {
        icon: <Ban className="w-4 h-4 text-rose-600" />,
        dot: "bg-rose-600",
      };

    default:
      return {
        icon: <Info className="w-4 h-4 text-gray-400" />,
        dot: "bg-gray-400",
      };
  }
};

const NotificationToast = ({ notifications, onClose }) => {
  if (!notifications.length) return null;

  return (
    <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-3 right-3 sm:left-auto sm:right-6 z-50 space-y-2.5">
      {notifications.map((n) => {
        const { icon, dot } = getTypeStyle(n.for);

        return (
          <div
            key={n.id}
            className="
              w-full sm:w-[360px] max-w-sm ml-auto
              rounded-xl
              border
              shadow-lg
              animate-slack
              bg-[#F8F8F8]
              border-[#E1E1E1]
              text-[#1D1C1D]
              dark:bg-[#1F2125]
              dark:border-[#2B2D31]
              dark:text-[#ECEDEE]
            "
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-2 border-b
              border-[#E1E1E1] dark:border-[#2B2D31]"
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${dot}`} />
                {icon}
                <h4 className="text-sm font-semibold">
                  {n.title}
                </h4>
              </div>

              <button
                onClick={() => onClose(n.id)}
                className="
                  text-[#616061]
                  hover:text-[#1D1C1D]
                  dark:text-[#A1A1A3]
                  dark:hover:text-white
                "
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message */}
            <div className="px-4 py-3 text-sm text-[#616061] dark:text-[#A1A1A3] leading-relaxed">
              {n.message}
            </div>

            {/* Footer */}
           <div className="px-4 pb-2 text-xs text-[#8F8E8F] dark:text-[#8B8D91]">
  {new Date(n.sentAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })}
</div>

          </div>
        );
      })}
    </div>
  );
};

export default NotificationToast;
