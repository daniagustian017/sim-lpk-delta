import type { Candidate } from "@/lib/types";
import { STEP_LABELS } from "@/lib/mockData";
import { getInitials, normalizeExternalUrl } from "@/lib/utils";
import { Check, Circle, Clock } from "lucide-react";

interface StepperProps {
  currentStep: number;
  variant?: "light" | "onDark";
}

export function Stepper({ currentStep, variant = "light" }: StepperProps) {
  const onDark = variant === "onDark";

  return (
    <div className="flex items-start w-full" role="list" aria-label="Tahap progres kandidat">
      {STEP_LABELS.map((label, idx) => {
        const step = idx + 1;
        const isCompleted = currentStep > step;
        const isActive = currentStep === step;

        const circleCls = onDark
          ? isCompleted
            ? "bg-white text-[#1E3A8A] shadow-xs"
            : isActive
            ? "bg-[#DC2626] text-white ring-4 ring-white/25 shadow-sm"
            : "bg-white/15 text-blue-100 border border-white/25"
          : isCompleted
          ? "bg-[#1E3A8A] text-white"
          : isActive
          ? "bg-[#DC2626] text-white ring-4 ring-red-100"
          : "bg-slate-100 text-slate-500 border border-slate-200";

        const labelCls = onDark
          ? isActive || isCompleted
            ? "text-white font-semibold"
            : "text-blue-200/85 font-medium"
          : isActive
          ? "text-[#DC2626] font-semibold"
          : isCompleted
          ? "text-[#1E3A8A] font-semibold"
          : "text-slate-500 font-medium";

        const lineCls = onDark
          ? isCompleted
            ? "bg-white"
            : "bg-white/25"
          : isCompleted
          ? "bg-[#1E3A8A]"
          : "bg-slate-200";

        return (
          <div key={label} role="listitem" className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5 min-w-[54px]">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-150 ${circleCls}`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 stroke-[2.75]" />
                ) : isActive ? (
                  <Clock className="w-4 h-4" />
                ) : (
                  <Circle className="w-4 h-4" />
                )}
              </div>
              <span className={`text-[11px] sm:text-xs whitespace-nowrap ${labelCls}`}>
                {step}. {label}
              </span>
            </div>
            {idx < STEP_LABELS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1.5 sm:mx-2 mt-[-18px] transition-colors ${lineCls}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

interface CompactStepPillProps {
  currentStep: number;
}

export function CompactStepPill({ currentStep }: CompactStepPillProps) {
  const label = STEP_LABELS[currentStep - 1] ?? "Daftar";
  return (
    <div className="inline-flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 tabular-nums">
        <span className="text-[#1E3A8A]">Tahap {currentStep}/4</span>
        <span className="text-slate-400">·</span>
        <span>{label}</span>
      </div>
      <div className="flex items-center gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((s) => (
          <span
            key={s}
            className={`h-1.5 w-4 rounded-full transition-colors ${
              s < currentStep
                ? "bg-[#1E3A8A]"
                : s === currentStep
                ? "bg-[#DC2626]"
                : "bg-slate-200"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

interface DepositBadgeProps {
  status: Candidate["depositStatus"];
}

export function DepositBadge({ status }: DepositBadgeProps) {
  const map: Record<Candidate["depositStatus"], { label: string; cls: string }> = {
    BELUM_BAYAR: {
      label: "Menunggu Pembayaran",
      cls: "bg-slate-100 text-slate-700 border-slate-200",
    },
    MENUNGGU_VERIFIKASI: {
      label: "Menunggu Verifikasi",
      cls: "bg-amber-50 text-amber-800 border-amber-200",
    },
    TERVERIFIKASI: {
      label: "Lunas / Terverifikasi",
      cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    DITOLAK: {
      label: "Ditolak – Unggah Ulang",
      cls: "bg-red-50 text-red-700 border-red-200",
    },
  };
  const { label, cls } = map[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
}

interface RegTypeBadgeProps {
  type: Candidate["registrationType"];
}

export function RegTypeBadge({ type }: RegTypeBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
        type === "SPONSOR"
          ? "bg-blue-50 text-[#1E3A8A] border-blue-200"
          : "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      {type === "SPONSOR" ? "Sponsor / Agency" : "Mandiri"}
    </span>
  );
}

interface PlacementBadgeProps {
  status: Candidate["placementStatus"];
}

export function PlacementBadge({ status }: PlacementBadgeProps) {
  const map: Record<Candidate["placementStatus"], { label: string; cls: string }> = {
    BELUM_DIPROMOSIKAN: {
      label: "Siap Salur",
      cls: "bg-amber-50 text-amber-800 border-amber-200",
    },
    DIPROMOSIKAN: {
      label: "Dipromosikan ke User",
      cls: "bg-blue-50 text-[#1E3A8A] border-blue-200",
    },
    TERJADWAL_INTERVIEW: {
      label: "Terjadwal Interview",
      cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
  };
  const { label, cls } = map[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
}

interface CandidateAvatarProps {
  fullName: string;
  photoDataUrl?: string;
  size?: "sm" | "md" | "lg";
  onDark?: boolean;
}

export function CandidateAvatar({
  fullName,
  photoDataUrl,
  size = "md",
  onDark = false,
}: CandidateAvatarProps) {
  const sizeCls = {
    sm: "w-9 h-9 text-xs",
    md: "w-11 h-11 text-sm",
    lg: "w-16 h-16 text-lg",
  }[size];

  const borderCls = onDark ? "border-2 border-white/30" : "border border-slate-200";

  if (photoDataUrl) {
    return (
      <div className={`${sizeCls} ${borderCls} rounded-full overflow-hidden shrink-0 bg-slate-100`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoDataUrl}
          alt={fullName}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeCls} ${borderCls} rounded-full flex items-center justify-center font-bold shrink-0 select-none ${
        onDark
          ? "bg-white/15 text-white"
          : "bg-[#1E3A8A]/10 text-[#1E3A8A]"
      }`}
      aria-hidden="true"
    >
      {getInitials(fullName)}
    </div>
  );
}

interface LinkifiedTextProps {
  text: string;
  linkClassName?: string;
}

export function LinkifiedText({ text, linkClassName }: LinkifiedTextProps) {
  const urlRe = /(https?:\/\/[^\s]+)/gi;
  const parts = text.split(urlRe);

  return (
    <>
      {parts.map((part, index) => {
        if (!/^https?:\/\//i.test(part)) {
          return <span key={index}>{part}</span>;
        }
        const match = /^(.*?)([.,;!?)]*)$/.exec(part);
        const rawUrl = match?.[1] ?? part;
        const trailing = match?.[2] ?? "";
        const safeUrl = normalizeExternalUrl(rawUrl);

        if (!safeUrl) {
          return <span key={index}>{part}</span>;
        }

        return (
          <span key={index}>
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={
                linkClassName ?? "underline font-semibold break-all hover:opacity-80"
              }
            >
              {rawUrl}
            </a>
            {trailing}
          </span>
        );
      })}
    </>
  );
}
