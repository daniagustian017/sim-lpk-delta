"use client";

import { useState } from "react";
import { useCandidates, useAppUI, generateCandidateId } from "@/lib/store";
import { STAFF_ACCOUNTS } from "@/lib/auth";
import type { Candidate } from "@/lib/types";
import { KpiCard, Modal } from "@/components/ui/Modal";
import {
  CandidateAvatar,
  CompactStepPill,
  DepositBadge,
  RegTypeBadge,
} from "@/components/ui/StatusComponents";
import {
  CandidateBiodataForm,
  type BiodataFormOutput,
} from "@/components/forms/CandidateBiodataForm";
import {
  Building2,
  Eye,
  FileCheck2,
  FileText,
  Pencil,
  Plus,
  Search,
  Send,
  UserPlus,
  Users,
} from "lucide-react";

export function AdminDashboard() {
  const { candidates, updateCandidate, addCandidate } = useCandidates();
  const { openCvModal, confirmAction, showToast } = useAppUI();

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | "MANDIRI" | "SPONSOR">("ALL");
  const [filterStep, setFilterStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Candidate | null>(null);

  const filtered = candidates.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      c.jobInterest.toLowerCase().includes(q);
    const matchType = filterType === "ALL" || c.registrationType === filterType;
    const matchStep = filterStep === 0 || c.currentStep === filterStep;
    return matchSearch && matchType && matchStep;
  });

  const stats = {
    total: candidates.length,
    mandiri: candidates.filter((c) => c.registrationType === "MANDIRI").length,
    sponsor: candidates.filter((c) => c.registrationType === "SPONSOR").length,
    readyCv: candidates.filter(
      (c) => c.depositStatus === "TERVERIFIKASI" && c.cvStatus === "BELUM_DIBUAT"
    ).length,
  };

  const existingUsernames = [
    ...STAFF_ACCOUNTS.map((s) => s.username),
    ...candidates.map((c) => c.username),
  ];
  const nextCandidateId = generateCandidateId(candidates.map((c) => c.id));

  const handleMakeCV = (candidate: Candidate) => {
    updateCandidate(candidate.id, { cvStatus: "SUDAH_DIBUAT" });
    showToast({
      title: `CV dibuat untuk ${candidate.fullName}`,
      description: "Tinjau format PDF sebelum meneruskan ke Divisi Penempatan.",
      variant: "success",
    });
    openCvModal(candidate.id, { allowAdminForward: true });
  };

  const handleForwardPlacement = (candidate: Candidate) => {
    confirmAction({
      title: "Teruskan CV ke Divisi Penempatan",
      message: `Pastikan biodata dan CV standar milik ${candidate.fullName} (${candidate.id}) sudah sesuai. Status akan naik ke Tahap 4 (Penyaluran).`,
      confirmLabel: "Selesaikan & Teruskan",
      variant: "primary",
      onConfirm: () => {
        updateCandidate(candidate.id, {
          cvStatus: "SIAP_SALUR",
          currentStep: 4,
          placementStatus: "BELUM_DIPROMOSIKAN",
        });
        showToast({
          title: "Berkas diteruskan",
          description: `${candidate.fullName} kini siap dipromosikan oleh Divisi Penempatan.`,
          variant: "success",
        });
      },
    });
  };

  const handleCreateCandidate = (data: BiodataFormOutput) => {
    const newCandidate: Candidate = {
      ...data,
      id: nextCandidateId,
      currentStep: 1,
      depositStatus: "BELUM_BAYAR",
      cvStatus: "BELUM_DIBUAT",
      placementStatus: "BELUM_DIPROMOSIKAN",
      registeredAt: new Date().toISOString(),
    };
    addCandidate(newCandidate);
    setAddOpen(false);
    showToast({
      title: "Kandidat berhasil didaftarkan",
      description: `${newCandidate.fullName} (${newCandidate.id}) masuk ke daftar kandidat.`,
      variant: "success",
    });
  };

  const handleEditCandidate = (data: BiodataFormOutput) => {
    if (!editTarget) return;
    updateCandidate(editTarget.id, data);
    showToast({
      title: "Biodata diperbarui",
      description: `Perubahan data ${data.fullName} telah disimpan.`,
      variant: "success",
    });
    setEditTarget(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard Admin Pendaftaran
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola biodata kandidat CPMI, validasi jalur pendaftaran, dan susun CV standar P3MI.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white rounded-xl text-sm font-semibold active:scale-[0.98] transition-all shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Daftarkan Kandidat Baru</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Kandidat"
          value={stats.total}
          sub="terdaftar di sistem"
          icon={<Users className="w-5 h-5" />}
          color="blue"
        />
        <KpiCard
          label="Jalur Mandiri"
          value={stats.mandiri}
          sub="media sosial / langsung"
          icon={<UserPlus className="w-5 h-5" />}
          color="slate"
        />
        <KpiCard
          label="Jalur Sponsor"
          value={stats.sponsor}
          sub="melalui agency mitra"
          icon={<Building2 className="w-5 h-5" />}
          color="blue"
        />
        <KpiCard
          label="Siap Buat CV"
          value={stats.readyCv}
          sub="deposit terverifikasi"
          icon={<FileCheck2 className="w-5 h-5" />}
          color="red"
        />
      </div>

      {/* Search + Dual Filter Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, ID kandidat, atau minat job..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["ALL", "MANDIRI", "SPONSOR"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilterType(f)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  filterType === f
                    ? "bg-[#1E3A8A] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f === "ALL" ? "Semua Jalur" : f === "MANDIRI" ? "Mandiri" : "Sponsor"}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Filter */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-500 mr-1">Tahap Progres:</span>
          {(
            [
              { val: 0, label: "Semua Tahap" },
              { val: 1, label: "1. Daftar" },
              { val: 2, label: "2. Bayar" },
              { val: 3, label: "3. Buat CV" },
              { val: 4, label: "4. Penyaluran" },
            ] as const
          ).map((item) => (
            <button
              key={item.val}
              type="button"
              onClick={() => setFilterStep(item.val)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                filterStep === item.val
                  ? "bg-slate-900 text-white"
                  : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Candidate Management Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left">
                <th className="px-4 py-3 text-xs font-semibold text-slate-600">Kandidat</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600 hidden lg:table-cell">
                  Minat Job
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600">Jalur</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600 hidden sm:table-cell">
                  Status Deposit
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600">Tahap Progres</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-600 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <CandidateAvatar
                        fullName={c.fullName}
                        photoDataUrl={c.photoDataUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{c.fullName}</p>
                        <p className="text-xs font-mono text-slate-500 tabular-nums">{c.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 hidden lg:table-cell">
                    {c.jobInterest.split(" - ")[0]}
                  </td>
                  <td className="px-4 py-3.5">
                    <RegTypeBadge type={c.registrationType} />
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <DepositBadge status={c.depositStatus} />
                  </td>
                  <td className="px-4 py-3.5">
                    <CompactStepPill currentStep={c.currentStep} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setEditTarget(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold active:scale-[0.98] transition-all"
                        title="Lihat & ubah biodata kandidat"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Biodata</span>
                      </button>

                      {c.depositStatus === "TERVERIFIKASI" && c.cvStatus === "BELUM_DIBUAT" && (
                        <button
                          type="button"
                          onClick={() => handleMakeCV(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#DC2626] hover:bg-red-700 text-white rounded-lg text-xs font-semibold active:scale-[0.98] transition-all"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Buat CV</span>
                        </button>
                      )}

                      {c.cvStatus === "SUDAH_DIBUAT" && (
                        <>
                          <button
                            type="button"
                            onClick={() => openCvModal(c.id, { allowAdminForward: true })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold active:scale-[0.98] transition-all"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview CV</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleForwardPlacement(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold active:scale-[0.98] transition-all"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Teruskan</span>
                          </button>
                        </>
                      )}

                      {c.cvStatus === "SIAP_SALUR" && (
                        <button
                          type="button"
                          onClick={() => openCvModal(c.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#1E3A8A] hover:bg-[#152C6B] text-white rounded-lg text-xs font-semibold active:scale-[0.98] transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat CV</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-12 px-4 text-center space-y-2">
              <Search className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">Tidak ada kandidat yang cocok</p>
              <p className="text-xs text-slate-500">
                Ubah kata kunci pencarian atau reset filter jalur dan tahap progres.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Candidate Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Daftarkan Kandidat Baru"
        subtitle="Input pendaftaran offline atau melalui Sponsor / Agency."
        size="lg"
      >
        <CandidateBiodataForm
          mode="admin-create"
          nextCandidateId={nextCandidateId}
          existingUsernames={existingUsernames}
          onSubmit={handleCreateCandidate}
          onCancel={() => setAddOpen(false)}
        />
      </Modal>

      {/* Detail & Edit Biodata Modal */}
      <Modal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={editTarget ? `Detail & Edit Biodata — ${editTarget.fullName}` : ""}
        subtitle={editTarget ? `${editTarget.id} · Terdaftar` : undefined}
        size="lg"
      >
        {editTarget && (
          <CandidateBiodataForm
            mode="admin-edit"
            initialCandidate={editTarget}
            nextCandidateId={editTarget.id}
            existingUsernames={existingUsernames}
            onSubmit={handleEditCandidate}
            onCancel={() => setEditTarget(null)}
          />
        )}
      </Modal>
    </div>
  );
}
