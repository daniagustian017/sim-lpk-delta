"use client";

import { useState } from "react";
import { useCandidates, useAppUI } from "@/lib/store";
import type { Candidate, PlacementStatus } from "@/lib/types";
import { KUWAIT_PARTNER_COMPANIES } from "@/lib/mockData";
import { KpiCard, Modal } from "@/components/ui/Modal";
import { CandidateAvatar, PlacementBadge } from "@/components/ui/StatusComponents";
import { formatDate } from "@/lib/utils";
import {
  Building2,
  CalendarCheck,
  CalendarClock,
  Eye,
  FileText,
  Pencil,
  Search,
  Send,
} from "lucide-react";

type PlacementFilter = "ALL" | PlacementStatus;

export function PenempatanDashboard() {
  const { candidates, updateCandidate } = useCandidates();
  const { openCvModal, showToast } = useAppUI();

  const [filterStatus, setFilterStatus] = useState<PlacementFilter>("ALL");
  const [search, setSearch] = useState("");
  const [promoteCandidate, setPromoteCandidate] = useState<Candidate | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [interviewCandidate, setInterviewCandidate] = useState<Candidate | null>(null);
  const [interviewData, setInterviewData] = useState({ date: "", time: "", notes: "" });

  const readyList = candidates.filter((c) => c.cvStatus === "SIAP_SALUR");

  const stats = {
    siapSalur: readyList.filter((c) => c.placementStatus === "BELUM_DIPROMOSIKAN").length,
    dipromosikan: readyList.filter((c) => c.placementStatus === "DIPROMOSIKAN").length,
    terjadwal: readyList.filter((c) => c.placementStatus === "TERJADWAL_INTERVIEW").length,
  };

  const filtered = readyList.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      (c.placementCompany ?? "").toLowerCase().includes(q);
    const matchStatus = filterStatus === "ALL" || c.placementStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  const handlePromote = () => {
    if (!promoteCandidate || !companyName.trim()) return;
    updateCandidate(promoteCandidate.id, {
      placementStatus: "DIPROMOSIKAN",
      placementCompany: companyName.trim(),
    });
    showToast({
      title: "Kandidat dipromosikan ke User Kuwait",
      description: `${promoteCandidate.fullName} dikirimkan ke ${companyName.trim()}.`,
      variant: "success",
    });
    setPromoteCandidate(null);
    setCompanyName("");
  };

  const openInterviewModal = (c: Candidate) => {
    setInterviewCandidate(c);
    setInterviewData({
      date: c.interviewDate ?? "",
      time: c.interviewTime ?? "10:00",
      notes: c.interviewNotes ?? "",
    });
  };

  const handleScheduleInterview = () => {
    if (!interviewCandidate || !interviewData.date || !interviewData.time) return;
    const isEdit = interviewCandidate.placementStatus === "TERJADWAL_INTERVIEW";
    updateCandidate(interviewCandidate.id, {
      placementStatus: "TERJADWAL_INTERVIEW",
      interviewDate: interviewData.date,
      interviewTime: interviewData.time,
      interviewNotes: interviewData.notes.trim(),
    });
    showToast({
      title: isEdit ? "Jadwal interview diperbarui" : "Jadwal interview diterbitkan",
      description: `${interviewCandidate.fullName} — ${formatDate(interviewData.date)} pukul ${interviewData.time} WIB.`,
      variant: "success",
    });
    setInterviewCandidate(null);
    setInterviewData({ date: "", time: "", notes: "" });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Dashboard Divisi Penempatan
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Promosikan CV siap salur ke perusahaan mitra di Kuwait dan terbitkan jadwal interview.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="CV Siap Salur"
          value={stats.siapSalur}
          sub="menunggu promosi ke user"
          icon={<FileText className="w-5 h-5" />}
          color="amber"
        />
        <KpiCard
          label="Dipromosikan ke User"
          value={stats.dipromosikan}
          sub="menunggu panggilan interview"
          icon={<Send className="w-5 h-5" />}
          color="blue"
        />
        <KpiCard
          label="Terjadwal Interview"
          value={stats.terjadwal}
          sub="jadwal telah dikirim ke kandidat"
          icon={<CalendarCheck className="w-5 h-5" />}
          color="green"
        />
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, ID, atau perusahaan..."
              className="w-full pl-9 pr-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "ALL", label: `Semua (${readyList.length})` },
                { key: "BELUM_DIPROMOSIKAN", label: `Siap Salur (${stats.siapSalur})` },
                { key: "DIPROMOSIKAN", label: `Dipromosikan (${stats.dipromosikan})` },
                { key: "TERJADWAL_INTERVIEW", label: `Interview (${stats.terjadwal})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterStatus(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors tabular-nums ${filterStatus === tab.key
                  ? "bg-[#1E3A8A] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Candidate List */}
        <div className="divide-y divide-slate-100">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="px-4 sm:px-5 py-4 hover:bg-slate-50/80 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <CandidateAvatar
                    fullName={c.fullName}
                    photoDataUrl={c.photoDataUrl}
                    size="md"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{c.fullName}</span>
                      <PlacementBadge status={c.placementStatus} />
                    </div>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {c.id} · {c.jobInterest}
                    </p>
                    {c.placementCompany && (
                      <p className="text-xs font-semibold text-[#1E3A8A] flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Perusahaan Tujuan: {c.placementCompany}</span>
                      </p>
                    )}
                    {c.interviewDate && (
                      <p className="text-xs font-medium text-emerald-700 flex items-center gap-1.5 tabular-nums">
                        <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Interview: {formatDate(c.interviewDate)} pukul {c.interviewTime} WIB
                          {c.interviewNotes ? ` — ${c.interviewNotes}` : ""}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openCvModal(c.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold active:scale-[0.98] transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Lihat CV</span>
                  </button>

                  {c.placementStatus === "BELUM_DIPROMOSIKAN" && (
                    <button
                      type="button"
                      onClick={() => {
                        setPromoteCandidate(c);
                        setCompanyName("");
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1E3A8A] hover:bg-[#152C6B] text-white rounded-xl text-xs font-semibold active:scale-[0.98] transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Promosikan ke User</span>
                    </button>
                  )}

                  {c.placementStatus === "DIPROMOSIKAN" && (
                    <button
                      type="button"
                      onClick={() => openInterviewModal(c)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold active:scale-[0.98] transition-all"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>Jadwalkan Interview</span>
                    </button>
                  )}

                  {c.placementStatus === "TERJADWAL_INTERVIEW" && (
                    <button
                      type="button"
                      onClick={() => openInterviewModal(c)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold active:scale-[0.98] transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Ubah Jadwal</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="py-12 px-4 text-center space-y-2">
              <Building2 className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Belum ada kandidat pada kategori ini
              </p>
              <p className="text-xs text-slate-500">
                Kandidat muncul di sini setelah Admin menyelesaikan CV dan meneruskannya ke Penempatan.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Promote Modal */}
      <Modal
        open={!!promoteCandidate}
        onClose={() => {
          setPromoteCandidate(null);
          setCompanyName("");
        }}
        title="Promosikan CV ke User Kuwait"
        subtitle={
          promoteCandidate ? `${promoteCandidate.fullName} (${promoteCandidate.id})` : undefined
        }
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Perusahaan Pengguna di Kuwait <span className="text-[#DC2626]">*</span>
            </label>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Contoh: Alshaya Group Kuwait"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500">Pilih Cepat Perusahaan Mitra:</p>
            <div className="flex flex-wrap gap-1.5">
              {KUWAIT_PARTNER_COMPANIES.map((comp) => (
                <button
                  key={comp}
                  type="button"
                  onClick={() => setCompanyName(comp)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${companyName === comp
                    ? "bg-[#1E3A8A] text-white border-[#1E3A8A]"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                >
                  {comp}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handlePromote}
            disabled={!companyName.trim()}
            className="w-full py-2.5 bg-[#1E3A8A] hover:bg-[#152C6B] text-white rounded-xl font-semibold text-sm disabled:opacity-40 active:scale-[0.98] transition-all"
          >
            Konfirmasi Promosi CV
          </button>
        </div>
      </Modal>

      {/* Interview Schedule Modal */}
      <Modal
        open={!!interviewCandidate}
        onClose={() => setInterviewCandidate(null)}
        title={
          interviewCandidate?.placementStatus === "TERJADWAL_INTERVIEW"
            ? "Perbarui Jadwal Interview"
            : "Jadwalkan Panggilan Interview"
        }
        subtitle={
          interviewCandidate
            ? `${interviewCandidate.fullName} · ${interviewCandidate.placementCompany ?? "Mitra Kuwait"}`
            : undefined
        }
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tanggal Interview <span className="text-[#DC2626]">*</span>
            </label>
            <input
              type="date"
              value={interviewData.date}
              onChange={(e) => setInterviewData((p) => ({ ...p, date: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jam Interview (WIB) <span className="text-[#DC2626]">*</span>
            </label>
            <input
              type="time"
              value={interviewData.time}
              onChange={(e) => setInterviewData((p) => ({ ...p, time: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Keterangan &amp; Persiapan
            </label>
            <textarea
              rows={3}
              value={interviewData.notes}
              onChange={(e) => setInterviewData((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Contoh: Video call via Zoom – mohon siapkan paspor dan ijazah asli."
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A] resize-none"
            />
          </div>
          <button
            type="button"
            onClick={handleScheduleInterview}
            disabled={!interviewData.date || !interviewData.time}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm disabled:opacity-40 active:scale-[0.98] transition-all"
          >
            Simpan Jadwal Interview
          </button>
        </div>
      </Modal>
    </div>
  );
}
