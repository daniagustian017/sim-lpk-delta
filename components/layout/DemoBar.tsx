"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth, useCandidates, useAppUI } from "@/lib/store";
import { SUS_SCENARIOS, type SusScenario } from "@/lib/mockData";
import type { UserRole } from "@/lib/types";
import type { AuthUser } from "@/lib/auth";
import { Modal } from "@/components/ui/Modal";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardList,
  LogOut,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

const ROLES: { value: UserRole; label: string }[] = [
  { value: "kandidat", label: "Kandidat CPMI" },
  { value: "admin", label: "Admin Pendaftaran" },
  { value: "keuangan", label: "Staf Keuangan" },
  { value: "penempatan", label: "Divisi Penempatan" },
  { value: "eksekutif", label: "Ringkasan Eksekutif" },
];

interface DemoBarProps {
  user: AuthUser;
  onLogout: (targetTab?: "login" | "register") => void;
  onSwitchRole: (role: UserRole) => void;
}

export function DemoBar({ user, onLogout, onSwitchRole }: DemoBarProps) {
  const { candidates, resetData } = useCandidates();
  const { switchActiveCandidate, loginAsRole } = useAuth();
  const { confirmAction, showToast } = useAppUI();

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [candMenuOpen, setCandMenuOpen] = useState(false);
  const [susGuideOpen, setSusGuideOpen] = useState(false);

  const roleRef = useRef<HTMLDivElement>(null);
  const candRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
      if (candRef.current && !candRef.current.contains(e.target as Node)) {
        setCandMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const currentRole = ROLES.find((r) => r.value === user.role) ?? ROLES[0];
  const activeCandidate =
    user.role === "kandidat"
      ? candidates.find((c) => c.id === user.candidateId) ?? candidates[0]
      : null;

  const handleRoleChange = (newRole: UserRole) => {
    onSwitchRole(newRole);
    setRoleMenuOpen(false);
    const label = ROLES.find((r) => r.value === newRole)?.label ?? newRole;
    showToast({
      title: `Berpindah ke ${label}`,
      variant: "info",
    });
  };

  const handleResetClick = () => {
    confirmAction({
      title: "Reset Data Simulasi",
      message:
        "Seluruh perubahan kandidat, unggahan bukti transfer, CV, dan jadwal interview akan dikembalikan ke 5 data awal simulasi. Lanjutkan?",
      confirmLabel: "Ya, Reset Data",
      variant: "danger",
      onConfirm: () => resetData(),
    });
  };

  const handleRunScenario = (scenario: SusScenario) => {
    setSusGuideOpen(false);
    if (scenario.requiresLogoutToRegister) {
      onLogout("register");
      showToast({
        title: `${scenario.code} Siap Dijalankan`,
        description: "Lengkapi formulir pendaftaran kandidat baru di bawah ini.",
        variant: "info",
      });
      return;
    }
    loginAsRole(scenario.targetRole);
    showToast({
      title: `Memulai ${scenario.code}`,
      description: scenario.title,
      variant: "info",
    });
  };

  return (
    <>
      <div className="sticky top-0 z-40 bg-slate-900 text-white px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 shadow-md print:hidden">
        {/* Left: Mode label & current user */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="hidden md:inline">Panel Pengujian SUS</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs max-w-[220px] sm:max-w-xs truncate">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="font-semibold text-white truncate">{user.name}</span>
          </div>
        </div>

        {/* Right: Candidate selector (if kandidat), Role switcher, SUS Guide, Reset, Logout */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {user.role === "kandidat" && activeCandidate && (
            <div className="relative" ref={candRef}>
              <button
                type="button"
                onClick={() => setCandMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 active:scale-[0.98] transition-all"
                title="Pilih profil kandidat yang sedang dilihat"
              >
                <Users className="w-3.5 h-3.5 text-blue-300" />
                <span className="max-w-[140px] sm:max-w-[180px] truncate">
                  {activeCandidate.fullName}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700 text-blue-200 tabular-nums">
                  T{activeCandidate.currentStep}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${candMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {candMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 w-72 text-slate-800">
                  <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                    Lihat sebagai Kandidat ({candidates.length})
                  </div>
                  <div className="max-h-72 overflow-y-auto scrollbar-thin divide-y divide-slate-100">
                    {candidates.map((c) => {
                      const selected = c.id === activeCandidate.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            switchActiveCandidate(c.id);
                            setCandMenuOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors flex items-center justify-between gap-2 hover:bg-slate-50 ${
                            selected ? "bg-blue-50/70 text-[#1E3A8A]" : "text-slate-700"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-semibold truncate">{c.fullName}</p>
                            <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                              {c.id} · Tahap {c.currentStep}/4
                            </p>
                          </div>
                          {selected && <Check className="w-4 h-4 text-[#1E3A8A] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Switch Role Dropdown */}
          <div className="relative" ref={roleRef}>
            <button
              type="button"
              onClick={() => setRoleMenuOpen((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1E3A8A] hover:bg-blue-800 border border-blue-700 text-white active:scale-[0.98] transition-all"
              title="Ganti peran pengguna untuk pengujian"
            >
              <span>Peran: {currentRole.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${roleMenuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 top-full mt-1.5 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 w-56 text-slate-800">
                <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                  Ganti Peran Demo
                </div>
                <div className="divide-y divide-slate-100">
                  {ROLES.map((r) => {
                    const selected = user.role === r.value;
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => handleRoleChange(r.value)}
                        className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold transition-colors flex items-center justify-between hover:bg-slate-50 ${
                          selected ? "text-[#1E3A8A] bg-blue-50/70" : "text-slate-700"
                        }`}
                      >
                        <span>{r.label}</span>
                        {selected && <Check className="w-4 h-4 text-[#1E3A8A]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* SUS Scenario Helper */}
          <button
            type="button"
            onClick={() => setSusGuideOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 active:scale-[0.98] transition-all"
            title="Panduan skenario pengujian SUS (TS-01 hingga TS-04)"
          >
            <ClipboardList className="w-3.5 h-3.5 text-amber-300" />
            <span className="sm:hidden">SUS</span>
            <span className="hidden sm:inline">Skenario Uji SUS</span>
          </button>

          {/* Reset Data */}
          <button
            type="button"
            onClick={handleResetClick}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 active:scale-[0.98] transition-all"
            title="Kembalikan semua data ke kondisi awal simulasi"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Data</span>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={() => onLogout("login")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#DC2626] hover:bg-red-700 text-white active:scale-[0.98] transition-all"
            title="Keluar dari sesi aktif"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* SUS Scenario Guide Modal */}
      <Modal
        open={susGuideOpen}
        onClose={() => setSusGuideOpen(false)}
        title="Panduan Skenario Pengujian SUS (TS-01 – TS-04)"
        subtitle="Pilih skenario di bawah untuk langsung menuju peran atau formulir terkait."
        size="lg"
      >
        <div className="space-y-3">
          {SUS_SCENARIOS.map((sc) => (
            <div
              key={sc.code}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[#1E3A8A] text-white text-xs font-bold tabular-nums">
                    {sc.code}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{sc.title}</h3>
                </div>
                <span className="text-xs font-medium text-slate-500">{sc.actor}</span>
              </div>

              <ol className="list-decimal list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
                {sc.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleRunScenario(sc)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#1E3A8A] text-slate-800 hover:text-white text-xs font-semibold transition-colors"
                >
                  <span>Mulai Skenario Ini</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
}
