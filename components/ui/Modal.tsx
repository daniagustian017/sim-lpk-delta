"use client";

import { useCallback, useEffect } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useAppUI } from "@/lib/store";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "cv";
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
}: ModalProps) {
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, handleKey]);

  if (!open) return null;

  const sizeClass = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    cv: "max-w-4xl",
  }[size];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/55 backdrop-blur-[2px] print:hidden"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full ${sizeClass} max-h-[92dvh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200/80 bg-white shrink-0">
          <div className="min-w-0">
            <h2 id="modal-title" className="font-bold text-slate-900 text-base sm:text-lg leading-snug">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-1 rounded-lg hover:bg-slate-100 active:scale-[0.97] transition-all text-slate-500 hover:text-slate-800 shrink-0"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto scrollbar-thin flex-1 px-5 sm:px-6 py-5 bg-slate-50/40">
          {children}
        </div>

        {footer && (
          <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200/80 bg-white flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: React.ReactNode;
  color?: "blue" | "red" | "green" | "amber" | "slate";
}

export function KpiCard({
  label,
  value,
  sub,
  icon,
  color = "blue",
}: KpiCardProps) {
  const styles = {
    blue: {
      iconWrap: "bg-[#1E3A8A]/10 text-[#1E3A8A]",
      valueText: "text-[#1E3A8A]",
      accentBar: "bg-[#1E3A8A]",
    },
    red: {
      iconWrap: "bg-[#DC2626]/10 text-[#DC2626]",
      valueText: "text-[#DC2626]",
      accentBar: "bg-[#DC2626]",
    },
    green: {
      iconWrap: "bg-emerald-50 text-emerald-700",
      valueText: "text-emerald-700",
      accentBar: "bg-emerald-600",
    },
    amber: {
      iconWrap: "bg-amber-50 text-amber-700",
      valueText: "text-amber-700",
      accentBar: "bg-amber-500",
    },
    slate: {
      iconWrap: "bg-slate-100 text-slate-700",
      valueText: "text-slate-800",
      accentBar: "bg-slate-600",
    },
  }[color];

  return (
    <div className="relative bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs overflow-hidden">
      <div className={`absolute inset-x-0 top-0 h-0.5 ${styles.accentBar}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-slate-500 font-medium truncate">{label}</p>
          <p className={`text-2xl sm:text-3xl font-extrabold mt-1.5 tabular-nums tracking-tight ${styles.valueText}`}>
            {value}
          </p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
        {icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${styles.iconWrap}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

export function ToastViewport() {
  const { toasts, dismissToast } = useAppUI();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm print:hidden pointer-events-none"
    >
      {toasts.map((toast) => {
        const cfg = {
          success: {
            border: "border-emerald-200",
            iconWrap: "bg-emerald-50 text-emerald-600",
            icon: <CheckCircle2 className="w-4 h-4" />,
          },
          error: {
            border: "border-red-200",
            iconWrap: "bg-red-50 text-[#DC2626]",
            icon: <AlertCircle className="w-4 h-4" />,
          },
          info: {
            border: "border-blue-200",
            iconWrap: "bg-blue-50 text-[#1E3A8A]",
            icon: <Info className="w-4 h-4" />,
          },
        }[toast.variant];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-white border ${cfg.border} rounded-xl shadow-lg p-3.5 flex items-start gap-3 transition-all duration-150`}
          >
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${cfg.iconWrap}`}>
              {cfg.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function ConfirmDialog() {
  const { confirmState, closeConfirm } = useAppUI();
  if (!confirmState) return null;

  const isDanger = confirmState.variant === "danger";

  return (
    <Modal
      open={!!confirmState}
      onClose={closeConfirm}
      title={confirmState.title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={closeConfirm}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition-all"
          >
            {confirmState.cancelLabel ?? "Batal"}
          </button>
          <button
            type="button"
            onClick={() => {
              const fn = confirmState.onConfirm;
              closeConfirm();
              fn();
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold text-white active:scale-[0.98] transition-all ${
              isDanger
                ? "bg-[#DC2626] hover:bg-red-700"
                : "bg-[#1E3A8A] hover:bg-[#152C6B]"
            }`}
          >
            {confirmState.confirmLabel ?? "Ya, Lanjutkan"}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isDanger ? "bg-red-50 text-[#DC2626]" : "bg-blue-50 text-[#1E3A8A]"
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-slate-600 leading-relaxed pt-0.5">{confirmState.message}</p>
      </div>
    </Modal>
  );
}

export function AppSkeleton() {
  return (
    <div className="min-h-[100dvh] bg-[#F8FAFC] flex flex-col">
      <div className="h-11 bg-slate-900/95" />
      <div className="h-16 bg-[#1E3A8A]" />
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-2xl p-5 animate-pulse">
              <div className="h-3 w-24 bg-slate-200 rounded mb-3" />
              <div className="h-7 w-16 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
        <div className="h-72 bg-white border border-slate-200 rounded-2xl animate-pulse" />
      </div>
    </div>
  );
}
