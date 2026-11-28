"use client";

import { useState } from "react";
import { useCandidates, useAppUI } from "@/lib/store";
import {
  CandidateAvatar,
  DepositBadge,
  LinkifiedText,
  PlacementBadge,
  RegTypeBadge,
  Stepper,
} from "@/components/ui/StatusComponents";
import { LPK_INFO, DEPOSIT_AMOUNT } from "@/lib/mockData";
import {
  calculateAge,
  compressImageToDataUrl,
  formatCurrency,
  formatDate,
  generateDepositRef,
  normalizeExternalUrl,
} from "@/lib/utils";
import {
  AlertCircle,
  Briefcase,
  Building2,
  CalendarCheck,
  Camera,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Receipt,
  Upload,
  User,
  Video,
} from "lucide-react";

const DEFAULT_CANDIDATE_ID = "CPMI-2026-001";

interface KandidatDashboardProps {
  candidateId?: string;
}

export function KandidatDashboard({ candidateId }: KandidatDashboardProps = {}) {
  const { candidates, updateCandidate } = useCandidates();
  const { openCvModal, showToast } = useAppUI();

  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [pendingReceiptUrl, setPendingReceiptUrl] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedZoomLink, setCopiedZoomLink] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  const candidate = candidateId
    ? candidates.find((c) => c.id === candidateId) ?? candidates[0]
    : candidates.find((c) => c.id === DEFAULT_CANDIDATE_ID) ?? candidates[0];

  if (!candidate) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center bg-white border border-slate-200 rounded-2xl p-8">
        <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <p className="text-base font-semibold text-slate-700">Belum ada data kandidat</p>
        <p className="text-xs text-slate-500 mt-1">
          Silakan daftarkan kandidat baru atau reset data simulasi melalui panel atas.
        </p>
      </div>
    );
  }

  const age = calculateAge(candidate.birthDate);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(LPK_INFO.accountNumber);
      setCopiedAccount(true);
      showToast({
        title: "Nomor rekening disalin",
        description: `${LPK_INFO.bankName} ${LPK_INFO.accountNumber}`,
        variant: "success",
      });
      setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      showToast({
        title: "Salin manual",
        description: `No. Rek ${LPK_INFO.bankName}: ${LPK_INFO.accountNumber}`,
        variant: "info",
      });
    }
  };

  const handleCopyZoomLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedZoomLink(true);
      showToast({
        title: "Link Zoom disalin",
        description: "Tautan wawancara online siap ditempel.",
        variant: "success",
      });
      setTimeout(() => setCopiedZoomLink(false), 2000);
    } catch {
      showToast({
        title: "Salin manual",
        description: url,
        variant: "info",
      });
    }
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 420, 0.8);
      updateCandidate(candidate.id, { photoDataUrl: dataUrl });
      showToast({
        title: "Pasfoto diperbarui",
        description: "Pasfoto akan otomatis tampil pada dokumen CV standar LPK.",
        variant: "success",
      });
    } catch (err) {
      showToast({
        title: "Gagal mengunggah foto",
        description: err instanceof Error ? err.message : "Format file tidak didukung.",
        variant: "error",
      });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleReceiptFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    if (file.type.startsWith("image/")) {
      try {
        const dataUrl = await compressImageToDataUrl(file, 640, 0.78);
        setPendingReceiptUrl(dataUrl);
      } catch {
        setPendingReceiptUrl("SIMULATED_BCA");
      }
    } else {
      setPendingReceiptUrl("SIMULATED_BCA");
    }
  };

  const handleUseSimulatedReceipt = () => {
    setSelectedFileName("struk-mbca-deposit-1jt.jpg");
    setPendingReceiptUrl("SIMULATED_BCA");
    showToast({
      title: "Struk simulasi dipilih",
      description: "Klik Kirim Bukti Pembayaran untuk meneruskan ke Staf Keuangan.",
      variant: "info",
    });
  };

  const handleUploadDeposit = () => {
    if (!selectedFileName && !pendingReceiptUrl) return;
    const refNumber = generateDepositRef(candidate.id);
    updateCandidate(candidate.id, {
      depositStatus: "MENUNGGU_VERIFIKASI",
      depositUploadDate: new Date().toISOString(),
      depositReceiptDataUrl: pendingReceiptUrl ?? "SIMULATED_BCA",
      depositRefNumber: refNumber,
      depositRejectReason: undefined,
      currentStep: 2,
    });
    setSelectedFileName(null);
    setPendingReceiptUrl(null);
    showToast({
      title: "Bukti pembayaran dikirim",
      description: `Referensi ${refNumber} menunggu verifikasi Staf Keuangan.`,
      variant: "success",
    });
  };

  const canUploadDeposit =
    candidate.depositStatus === "BELUM_BAYAR" || candidate.depositStatus === "DITOLAK";

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Hero Profile & Progress Stepper */}
      <div className="bg-gradient-to-br from-[#1E3A8A] to-[#152C6B] text-white rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative group shrink-0">
              <CandidateAvatar
                fullName={candidate.fullName}
                photoDataUrl={candidate.photoDataUrl}
                size="lg"
                onDark
              />
              <label
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white text-[#1E3A8A] shadow-md flex items-center justify-center cursor-pointer hover:bg-blue-50 transition-colors"
                title="Unggah atau ganti pasfoto CV"
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                  disabled={photoBusy}
                />
              </label>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-semibold bg-white/15 px-2.5 py-0.5 rounded-full text-blue-100 tabular-nums">
                  {candidate.id}
                </span>
                <span className="text-xs font-medium text-blue-200">
                  {candidate.registrationType === "SPONSOR"
                    ? `Jalur Sponsor (${candidate.sponsorName || "Agency"})`
                    : "Jalur Mandiri"}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold mt-1 tracking-tight truncate">
                {candidate.fullName}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/90 flex items-center gap-1.5 mt-0.5">
                <Briefcase className="w-3.5 h-3.5 shrink-0" />
                <span>{candidate.jobInterest}</span>
              </p>
            </div>
          </div>

          <label className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white cursor-pointer transition-colors shrink-0">
            <Camera className="w-3.5 h-3.5" />
            <span>{photoBusy ? "Memproses..." : candidate.photoDataUrl ? "Ganti Pasfoto" : "Unggah Pasfoto CV"}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
              disabled={photoBusy}
            />
          </label>
        </div>

        <Stepper currentStep={candidate.currentStep} variant="onDark" />
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Deposit Payment */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Pembayaran Deposit Keseriusan</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Syarat administrasi sebelum pembuatan CV standar penempatan Kuwait.
              </p>
            </div>
            <DepositBadge status={candidate.depositStatus} />
          </div>

          {/* Bank Transfer Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500">Total Tagihan Deposit</span>
              <span className="text-2xl font-extrabold text-[#1E3A8A] tabular-nums">
                {formatCurrency(DEPOSIT_AMOUNT)}
              </span>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 text-xs text-slate-600">
                <p>
                  Bank Tujuan: <strong className="text-slate-900">{LPK_INFO.bankName}</strong>
                </p>
                <p className="tabular-nums">
                  No. Rekening:{" "}
                  <strong className="font-mono text-sm text-slate-900">
                    {LPK_INFO.accountNumber}
                  </strong>
                </p>
                <p>
                  Atas Nama: <strong className="text-slate-900">{LPK_INFO.accountHolder}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyAccount}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 active:scale-[0.98] transition-all shrink-0"
              >
                {copiedAccount ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>Salin Rekening</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {canUploadDeposit ? (
            <div className="space-y-3">
              {candidate.depositStatus === "DITOLAK" && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Pembayaran Ditolak oleh Staf Keuangan</p>
                    <p className="mt-0.5">
                      Alasan: {candidate.depositRejectReason || "Bukti transfer belum sesuai, silakan unggah ulang."}
                    </p>
                  </div>
                </div>
              )}

              <label className="block border-2 border-dashed border-slate-300 hover:border-[#1E3A8A] rounded-xl p-5 text-center cursor-pointer transition-colors bg-slate-50/50">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={handleReceiptFileChange}
                />
                <Upload className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">
                  {selectedFileName ? selectedFileName : "Pilih file bukti transfer"}
                </p>
                <p className="text-xs text-slate-500 mt-1">Format JPG, PNG, atau PDF</p>
              </label>

              {pendingReceiptUrl && pendingReceiptUrl.startsWith("data:image/") && (
                <div className="rounded-xl border border-slate-200 p-2.5 bg-slate-50 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pendingReceiptUrl}
                    alt="Pratinjau bukti transfer"
                    className="w-14 h-14 object-cover rounded-lg border border-slate-200"
                  />
                  <div className="text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">Pratinjau Struk Siap Dikirim</p>
                    <p className="text-slate-500 truncate max-w-[220px]">{selectedFileName}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleUseSimulatedReceipt}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 active:scale-[0.98] transition-all"
                >
                  <Receipt className="w-4 h-4 text-[#1E3A8A]" />
                  <span>Gunakan Contoh Struk BCA</span>
                </button>
                <button
                  type="button"
                  onClick={handleUploadDeposit}
                  disabled={!selectedFileName && !pendingReceiptUrl}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#DC2626] hover:bg-red-700 text-white rounded-xl font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
                >
                  <Upload className="w-4 h-4" />
                  <span>Kirim Bukti Pembayaran</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Status Verifikasi</span>
                <span className="font-semibold text-slate-900">
                  {candidate.depositStatus === "TERVERIFIKASI"
                    ? "Disetujui Staf Keuangan"
                    : "Sedang Diperiksa Staf Keuangan"}
                </span>
              </div>
              {candidate.depositUploadDate && (
                <div className="flex items-center justify-between text-slate-600">
                  <span>Tanggal Kirim</span>
                  <span className="font-medium text-slate-800 tabular-nums">
                    {formatDate(candidate.depositUploadDate)}
                  </span>
                </div>
              )}
              {candidate.depositRefNumber && (
                <div className="flex items-center justify-between text-slate-600">
                  <span>No. Referensi</span>
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    {candidate.depositRefNumber}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: CV, Placement & Biodata Summary */}
        <div className="lg:col-span-5 space-y-5">
          {/* CV & Placement Status */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">CV &amp; Status Penempatan</h2>
              {candidate.cvStatus === "SIAP_SALUR" && (
                <PlacementBadge status={candidate.placementStatus} />
              )}
            </div>

            {candidate.cvStatus === "BELUM_DIBUAT" ? (
              <div className="flex items-start gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600">
                <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  CV standar PT. Dwi Tunggal Jaya Abadi akan disusun otomatis oleh Admin Pendaftaran
                  setelah pembayaran deposit Anda diverifikasi.
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openCvModal(candidate.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1E3A8A] hover:bg-[#152C6B] text-white rounded-xl text-sm font-semibold active:scale-[0.98] transition-all shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Lihat &amp; Unduh CV (PDF)</span>
              </button>
            )}

            {candidate.placementStatus === "DIPROMOSIKAN" && candidate.placementCompany && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#1E3A8A]">
                  <Building2 className="w-4 h-4" />
                  <span>CV Sedang Dipromosikan ke User Kuwait</span>
                </div>
                <p>
                  Perusahaan tujuan: <strong>{candidate.placementCompany}</strong>
                </p>
              </div>
            )}

            {candidate.placementStatus === "TERJADWAL_INTERVIEW" && (() => {
              const safeZoomUrl = normalizeExternalUrl(candidate.interviewLink);
              return (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CalendarCheck className="w-4 h-4" />
                    <span>Jadwal Panggilan Interview</span>
                  </div>
                  <div className="text-xs text-emerald-900 space-y-1 tabular-nums">
                    <p>
                      Perusahaan: <strong>{candidate.placementCompany}</strong>
                    </p>
                    <p>
                      Jadwal:{" "}
                      <strong>
                        {candidate.interviewDate ? formatDate(candidate.interviewDate) : "–"}
                      </strong>{" "}
                      pukul <strong>{candidate.interviewTime} WIB</strong>
                    </p>
                    {candidate.interviewNotes && (
                      <p className="pt-1.5 text-emerald-800 border-t border-emerald-200/80 leading-relaxed">
                        Catatan:{" "}
                        <LinkifiedText
                          text={candidate.interviewNotes}
                          linkClassName="underline font-semibold text-emerald-900 hover:text-emerald-700 break-all"
                        />
                      </p>
                    )}
                  </div>

                  {safeZoomUrl && (
                    <div className="bg-white border border-emerald-200 rounded-xl p-3 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A]">
                        <Video className="w-3.5 h-3.5 shrink-0" />
                        <span>Link Wawancara Online (Zoom)</span>
                      </div>
                      <a
                        href={safeZoomUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[11px] font-mono text-slate-600 hover:text-[#1E3A8A] underline truncate"
                      >
                        {safeZoomUrl}
                      </a>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={safeZoomUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1E3A8A] hover:bg-[#152C6B] text-white text-xs font-semibold active:scale-[0.98] transition-all"
                        >
                          <Video className="w-3.5 h-3.5 shrink-0" />
                          <span>Gabung Zoom Interview</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyZoomLink(safeZoomUrl)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold active:scale-[0.98] transition-all"
                        >
                          {copiedZoomLink ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Registered Biodata Summary */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-[#1E3A8A]" />
                <span>Ringkasan Biodata Terdaftar</span>
              </h3>
              <RegTypeBadge type={candidate.registrationType} />
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs pt-1">
              <div>
                <dt className="text-slate-500">Tanggal Lahir</dt>
                <dd className="font-semibold text-slate-800 tabular-nums mt-0.5">
                  {formatDate(candidate.birthDate)}
                  {age !== null ? ` (${age} thn)` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Tinggi / Berat</dt>
                <dd className="font-semibold text-slate-800 tabular-nums mt-0.5">
                  {candidate.heightCm} cm / {candidate.weightKg} kg
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold text-slate-800 mt-0.5">{candidate.maritalStatus}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Pendidikan</dt>
                <dd className="font-semibold text-slate-800 mt-0.5">{candidate.education}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Pengalaman Kerja</dt>
                <dd className="text-slate-700 mt-0.5 leading-relaxed">
                  {candidate.workExperience || "–"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
