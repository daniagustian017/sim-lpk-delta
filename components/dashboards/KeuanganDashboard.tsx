"use client";

import { useState } from "react";
import { useCandidates, useAppUI } from "@/lib/store";
import type { Candidate, DepositStatus } from "@/lib/types";
import { KpiCard, Modal } from "@/components/ui/Modal";
import {
  CandidateAvatar,
  DepositBadge,
  RegTypeBadge,
} from "@/components/ui/StatusComponents";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DEPOSIT_AMOUNT, LPK_INFO } from "@/lib/mockData";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Receipt,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";

type FilterTab = "ALL" | "MENUNGGU_VERIFIKASI" | "TERVERIFIKASI" | "DITOLAK";

export function KeuanganDashboard() {
  const { candidates, updateCandidate } = useCandidates();
  const { confirmAction, showToast } = useAppUI();

  const [filterStatus, setFilterStatus] = useState<FilterTab>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectMode, setRejectMode] = useState(false);

  const submittedList = candidates.filter((c) => c.depositStatus !== "BELUM_BAYAR");
  const pending = candidates.filter((c) => c.depositStatus === "MENUNGGU_VERIFIKASI");
  const verified = candidates.filter((c) => c.depositStatus === "TERVERIFIKASI");
  const rejected = candidates.filter((c) => c.depositStatus === "DITOLAK");

  const visibleList = submittedList.filter((c) =>
    filterStatus === "ALL" ? true : c.depositStatus === (filterStatus as DepositStatus)
  );

  const selected = candidates.find((c) => c.id === selectedId) ?? null;

  const closeModal = () => {
    setSelectedId(null);
    setRejectMode(false);
    setRejectReason("");
  };

  const handleApprove = (target: Candidate) => {
    confirmAction({
      title: "Setujui Pembayaran Deposit",
      message: `Konfirmasi bahwa transfer deposit sebesar ${formatCurrency(DEPOSIT_AMOUNT)} dari ${target.fullName} (${target.id}) telah diterima di rekening ${LPK_INFO.bankName}. Tahap kandidat akan naik ke Buat CV.`,
      confirmLabel: "Ya, Setujui Pembayaran",
      variant: "primary",
      onConfirm: () => {
        updateCandidate(target.id, {
          depositStatus: "TERVERIFIKASI",
          depositRejectReason: undefined,
          currentStep: Math.max(target.currentStep, 3) as Candidate["currentStep"],
        });
        closeModal();
        showToast({
          title: "Pembayaran disetujui",
          description: `${target.fullName} kini masuk tahap Buat CV di Admin Pendaftaran.`,
          variant: "success",
        });
      },
    });
  };

  const handleReject = () => {
    if (!selected || !rejectReason.trim()) return;
    updateCandidate(selected.id, {
      depositStatus: "DITOLAK",
      depositRejectReason: rejectReason.trim(),
      currentStep: 2,
    });
    showToast({
      title: "Pembayaran ditolak",
      description: `Notifikasi alasan penolakan dikirim ke dashboard ${selected.fullName}.`,
      variant: "info",
    });
    closeModal();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Dashboard Staf Keuangan
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Periksa bukti transfer deposit keseriusan {formatCurrency(DEPOSIT_AMOUNT)} dari kandidat CPMI.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Total Deposit Terverifikasi"
          value={formatCurrency(verified.length * DEPOSIT_AMOUNT)}
          sub={`${verified.length} kandidat lunas`}
          icon={<Wallet className="w-5 h-5" />}
          color="green"
        />
        <KpiCard
          label="Menunggu Verifikasi"
          value={pending.length}
          sub="perlu pemeriksaan bukti"
          icon={<Clock className="w-5 h-5" />}
          color="amber"
        />
        <KpiCard
          label="Transaksi Ditolak"
          value={rejected.length}
          sub="menunggu unggah ulang"
          icon={<XCircle className="w-5 h-5" />}
          color="red"
        />
      </div>

      {/* Filter Tabs + Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-800">Daftar Verifikasi Deposit</h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "ALL", label: `Semua (${submittedList.length})` },
                { key: "MENUNGGU_VERIFIKASI", label: `Menunggu (${pending.length})` },
                { key: "TERVERIFIKASI", label: `Terverifikasi (${verified.length})` },
                { key: "DITOLAK", label: `Ditolak (${rejected.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterStatus(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors tabular-nums ${
                  filterStatus === tab.key
                    ? "bg-[#1E3A8A] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left">
                <th className="px-4 py-3 text-xs font-semibold text-slate-600">Kandidat</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600">Jalur</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600">Nominal</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600 hidden sm:table-cell">
                  Tanggal Unggah
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleList.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <CandidateAvatar
                        fullName={c.fullName}
                        photoDataUrl={c.photoDataUrl}
                        size="sm"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{c.fullName}</p>
                        <p className="text-xs text-slate-500 font-mono tabular-nums">{c.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <RegTypeBadge type={c.registrationType} />
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800 tabular-nums">
                    {formatCurrency(DEPOSIT_AMOUNT)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 hidden sm:table-cell text-xs tabular-nums">
                    {c.depositUploadDate ? formatDate(c.depositUploadDate) : "–"}
                  </td>
                  <td className="px-4 py-3.5">
                    <DepositBadge status={c.depositStatus} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {c.depositStatus === "MENUNGGU_VERIFIKASI" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(c.id);
                          setRejectMode(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#DC2626] hover:bg-red-700 text-white rounded-lg text-xs font-semibold active:scale-[0.98] transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Periksa Bukti</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(c.id);
                          setRejectMode(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold active:scale-[0.98] transition-all"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Detail Bukti</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {visibleList.length === 0 && (
            <div className="py-12 px-4 text-center space-y-2">
              <Wallet className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Belum ada transaksi pada filter ini
              </p>
              <p className="text-xs text-slate-500">
                Transaksi deposit akan muncul setelah kandidat mengirim bukti pembayaran.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Inspection Modal */}
      {selected && (
        <Modal
          open={!!selectedId}
          onClose={closeModal}
          title={`Pemeriksaan Bukti Transfer — ${selected.fullName}`}
          subtitle={`${selected.id} · Deposit Keseriusan`}
          size="md"
        >
          <div className="space-y-4">
            {/* Candidate Summary */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Nama Kandidat</span>
                <span className="font-semibold text-slate-900">{selected.fullName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">ID Kandidat</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">
                  {selected.id}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Nominal Wajib</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  {formatCurrency(DEPOSIT_AMOUNT)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tanggal Unggah</span>
                <span className="text-slate-800 tabular-nums">
                  {selected.depositUploadDate ? formatDate(selected.depositUploadDate) : "–"}
                </span>
              </div>
            </div>

            {/* Receipt Display: real uploaded image or realistic BCA m-Banking receipt */}
            {selected.depositReceiptDataUrl &&
            selected.depositReceiptDataUrl.startsWith("data:image/") ? (
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                <p className="text-xs font-semibold text-slate-600">Lampiran Bukti Transfer Kandidat</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.depositReceiptDataUrl}
                  alt={`Bukti transfer ${selected.fullName}`}
                  className="w-full max-h-72 object-contain rounded-lg bg-slate-50 border border-slate-100"
                />
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <div className="bg-[#005CAB] text-white px-4 py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-200" />
                    <span className="text-xs font-bold tracking-wide">m-Transfer BCA (Bukti Simulasi)</span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500 text-white">
                    BERHASIL
                  </span>
                </div>
                <div className="p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">No. Referensi</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {selected.depositRefNumber ?? `BCA-2611-${selected.id.slice(-3)}-8492`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Rekening Tujuan</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {LPK_INFO.bankName} · {LPK_INFO.accountNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Penerima</span>
                    <span className="font-semibold text-slate-900">{LPK_INFO.accountHolder}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Berita Transfer</span>
                    <span className="font-mono text-slate-700">Deposit {selected.id}</span>
                  </div>
                  <div className="pt-2 border-t border-dashed border-slate-200 flex justify-between items-baseline">
                    <span className="font-semibold text-slate-600">Total Nominal</span>
                    <span className="text-base font-extrabold text-[#1E3A8A] tabular-nums">
                      {formatCurrency(DEPOSIT_AMOUNT)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Area */}
            {selected.depositStatus === "MENUNGGU_VERIFIKASI" ? (
              !rejectMode ? (
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleApprove(selected)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm active:scale-[0.98] transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Setujui Pembayaran</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectMode(true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-red-50 hover:bg-red-100 text-[#DC2626] border border-red-200 rounded-xl font-semibold text-sm active:scale-[0.98] transition-all"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Tolak Pembayaran</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Alasan Penolakan <span className="text-[#DC2626]">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Contoh: Nominal tidak sesuai atau foto struk buram..."
                    className="w-full px-3.5 py-2.5 border border-red-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-200 resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleReject}
                      disabled={!rejectReason.trim()}
                      className="flex-1 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white rounded-xl font-semibold text-sm disabled:opacity-40 active:scale-[0.98] transition-all"
                    >
                      Konfirmasi Penolakan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRejectMode(false);
                        setRejectReason("");
                      }}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div className="bg-slate-100 rounded-xl p-3.5 text-xs text-slate-700 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Status Verifikasi Saat Ini:</span>
                  <DepositBadge status={selected.depositStatus} />
                </div>
                {selected.depositStatus === "DITOLAK" && selected.depositRejectReason && (
                  <p className="text-red-700 flex items-center gap-1.5 pt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Alasan: {selected.depositRejectReason}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
