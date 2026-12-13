import { useContext } from "react";
import { ToastContext } from "../context/toastContext";

/** Returns { success(message), error(message) }. */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}