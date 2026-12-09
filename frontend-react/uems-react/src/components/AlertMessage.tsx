// src/components/AlertMessage.tsx

import { CheckCircle2, X, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect } from "react";

// type AlertMessageProps = {
//   type: "success" | "error";
//   title: string;
//   message: string;
//   onClose: () => void;
//   duration?: number;
//   maxWidth?: string;
// };

// export function AlertMessage({
//   type,
//   title,
//   message,
//   onClose,
//   duration = 5000,
//   maxWidth = "max-w-sm",
// }: AlertMessageProps) {
//   const isSuccess = type === "success";
//   const [progress, setProgress] = useState(100);

//   useEffect(() => {
//     const startTime = Date.now();

//     const interval = window.setInterval(() => {
//       const elapsed = Date.now() - startTime;
//       const remaining = Math.max(0, 100 - (elapsed / duration) * 100);

//       setProgress(remaining);

//       if (remaining <= 0) {
//         window.clearInterval(interval);
//       }
//     }, 30);

//     const timer = window.setTimeout(onClose, duration);

//     return () => {
//       window.clearInterval(interval);
//       window.clearTimeout(timer);
//     };
//   }, [duration, onClose]);

//   return (
//     <div
//       role={isSuccess ? "status" : "alert"}
//       className={`relative w-full ${maxWidth} mb-4 overflow-hidden rounded-md rounded-b-none border ${
//         isSuccess
//           ? "border-emerald-200 bg-green-50 text-emerald-700"
//           : "border-red-200 bg-red-50 text-red-700"
//       }`}
//     >
//       {/* Message Content */}
//       <div className="flex items-start gap-3 px-4 py-3">
//         {isSuccess ? (
//           <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
//         ) : (
//           <AlertCircle size={19} className="shrink-0 mt-0.5" />
//         )}

//         <div className="flex-1 min-w-0">
//           <p className="text-sm font-semibold mb-1">{title}</p>

//           <p
//             className={`text-[13px] leading-6 ${
//               isSuccess ? "text-emerald-700" : "text-red-600"
//             }`}
//           >
//             {message}
//           </p>
//         </div>

//         <button
//           type="button"
//           onClick={onClose}
//           className={`transition-colors cursor-pointer ${
//             isSuccess
//               ? "text-emerald-500 hover:text-emerald-800"
//               : "text-red-400 hover:text-red-700"
//           }`}
//           aria-label="بستن پیام"
//         >
//           <X size={17} />
//         </button>
//       </div>

//       {/* Progress Bar */}
//       <div
//         className={`absolute bottom-0 left-0 right-0 h-1 ${
//           isSuccess ? "bg-emerald-100" : "bg-red-100"
//         }`}
//       >
//         <div
//           className={`h-full transition-[width] duration-75 ease-linear ${
//             isSuccess ? "bg-emerald-500" : "bg-red-500"
//           }`}
//           style={{ width: `${progress}%` }}
//         />
//       </div>
//     </div>
//   );
// }

export function AlertMessage1({
  type,
  message,
  action,
  icon = true,
  onClose,
}: {
  type: "error" | "success";
  message: string;
  action?: ReactNode;
  icon?: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onClose();
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [message, onClose]);

  const styles = {
    error: "border-red-300 bg-red-50 text-red-700",
    success: "border-emerald-300 bg-emerald-50 text-emerald-700",
  };

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-3 rounded-md border p-3 text-sm ${styles[type]}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        {icon && (
          <span className="shrink-0">
            {type === "error" ? (
              <XCircle size={18} className="shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="shrink-0" />
            )}
          </span>
        )}

        <span className="break-words">{message}</span>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {action}

        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پیام"
          className="cursor-pointer rounded p-1 transition hover:bg-black/5"
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
}
