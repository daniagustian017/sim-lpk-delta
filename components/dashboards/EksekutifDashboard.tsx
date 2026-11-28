"use client";

import { useCandidates, useAuth } from "@/lib/store";
import { KpiCard } from "@/components/ui/Modal";
import { DEPOSIT_AMOUNT, JOB_INTERESTS } from "@/lib/mockData";
import { formatCurrency } from "@/lib/utils";
import {
  AlertCircle,
  Briefcase,
  CalendarCheck,
  Clock,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

export function EksekutifDashboard() {
  const { candidates } = useCandidates();
  const { loginAsRole } = useAuth();

  const total = candidates.length;
  const mandiri = candidates.filter((c) => c.registrationType === "MANDIRI").length;
  const sponsor = candidates.filter((c) => c.registrationType === "SPONSOR").length;
  const verified = candidates.filter((c) => c.depositStatus === "TERVERIFIKASI").length;
  const pending = candidates.filter((c) => c.depositStatus === "MENUNGGU_VERIFIKASI").length;
  const readyCv = candidates.filter(
    (c) => c.depositStatus === "TERVERIFIKASI" && c.cvStatus === "BELUM_DIBUAT"
  ).length;
  const cvCreated = candidates.filter((c) => c.cvStatus !== "BELUM_DIBUAT").length;
  const promoted = candidates.filter(
    (c) =>
      c.placementStatus === "DIPROMOSIKAN" ||
      c.placementStatus === "TERJADWAL_INTERVIEW"
  ).length;
  const interview = candidates.filter(
    (c) => c.placementStatus === "TERJADWAL_INTERVIEW"
  ).length;
  const totalRevenue = verified * DEPOSIT_AMOUNT;

  const funnelSteps = [
    { label: "Total Terdaftar", count: total, color: "bg-[#1E3A8A]" },
    { label: "Deposit Terverifikasi", count: verified, color: "bg-blue-600" },
    { label: "CV Standar Dibuat", count: cvCreated, color: "bg-slate-700" },
    { label: "Dipromosikan ke User Kuwait", count: promoted, color: "bg-amber-500" },
    { label: "Terjadwal Interview", count: interview, color: "bg-emerald-600" },
  ];

  const sectorBreakdown = JOB_INTERESTS.map((sector) => {
    const label = sector.split(" - ")[0];
    const count = candidates.filter((c) => c.jobInterest === sector).length;
    return { label, count };
  }).filter((item) => item.count > 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Ringkasan Eksekutif
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Pemantauan pipeline rekrutmen &amp; penyaluran CPMI Kuwait — LPK Delta Abadi International.
        </p>
      </div>

      {/* Bottleneck Action Alert */}
      {(pending > 0 || readyCv > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-900">
              <p className="font-bold">Perlu Tindak Lanjut Operasional</p>
              <p className="text-amber-800 mt-0.5 tabular-nums">
                Terdapat <strong>{pending}</strong> bukti deposit menunggu verifikasi keuangan dan{" "}
                <strong>{readyCv}</strong> kandidat siap dibuatkan CV standar.
              </p>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            {pending > 0 && (
              <button
                type="button"
                onClick={() => loginAsRole("keuangan")}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-xs font-semibold text-amber-900 transition-colors"
              >
                Buka Keuangan
              </button>
            )}
            {readyCv > 0 && (
              <button
                type="button"
                onClick={() => loginAsRole("admin")}
                className="px-3 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#152C6B] text-xs font-semibold text-white transition-colors"
              >
                Buka Admin CV
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Kandidat"
          value={total}
          sub="seluruh jalur masuk"
          icon={<Users className="w-5 h-5" />}
          color="blue"
        />
        <KpiCard
          label="Deposit Terverifikasi"
          value={formatCurrency(totalRevenue)}
          sub={`${verified} kandidat lunas`}
          icon={<Wallet className="w-5 h-5" />}
          color="green"
        />
        <KpiCard
          label="Menunggu Verifikasi"
          value={pending}
          sub="antrean keuangan"
          icon={<Clock className="w-5 h-5" />}
          color="amber"
        />
        <KpiCard
          label="Terjadwal Interview"
          value={interview}
          sub="siap wawancara user"
          icon={<CalendarCheck className="w-5 h-5" />}
          color="red"
        />
      </div>

      {/* Pipeline Funnel */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
        <h2 className="text-base font-bold text-slate-900 mb-5 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#1E3A8A]" />
          <span>Pipeline Konversi Kandidat CPMI Kuwait</span>
        </h2>
        <div className="space-y-3.5">
          {funnelSteps.map((step, i) => {
            const pct = total > 0 ? Math.round((step.count / total) * 100) : 0;
            const widthPct = step.count === 0 ? 0 : Math.max(8, (step.count / (total || 1)) * 100);
            return (
              <div key={step.label} className="flex items-center gap-3.5">
                <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 shrink-0 tabular-nums">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5 gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                      {step.label}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 tabular-nums shrink-0">
                      {step.count}{" "}
                      <span className="text-xs font-medium text-slate-500">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${step.color} transition-all duration-300`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Registration Channel */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1E3A8A]" />
            <span>Distribusi Jalur Pendaftaran</span>
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 font-medium">Jalur Mandiri</span>
                <span className="font-bold text-slate-900 tabular-nums">{mandiri}</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-slate-700 rounded-full transition-all"
                  style={{ width: `${total > 0 ? (mandiri / total) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 font-medium">Jalur Sponsor / Agency</span>
                <span className="font-bold text-slate-900 tabular-nums">{sponsor}</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1E3A8A] rounded-full transition-all"
                  style={{ width: `${total > 0 ? (sponsor / total) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sector Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#1E3A8A]" />
            <span>Sebaran Minat Sektor</span>
          </h3>
          <div className="space-y-2 text-xs">
            {sectorBreakdown.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0"
              >
                <span className="text-slate-600 truncate pr-2">{item.label}</span>
                <span className="font-bold text-slate-900 tabular-nums">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Finance Recap */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-600" />
            <span>Rekap Keuangan Deposit</span>
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Terverifikasi</span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {formatCurrency(verified * DEPOSIT_AMOUNT)}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Menunggu Verifikasi</span>
              <span className="font-bold text-amber-700 tabular-nums">
                {formatCurrency(pending * DEPOSIT_AMOUNT)}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-700 font-semibold">Total Potensi</span>
              <span className="font-extrabold text-[#1E3A8A] tabular-nums">
                {formatCurrency(total * DEPOSIT_AMOUNT)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
