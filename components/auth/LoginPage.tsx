"use client";

import { useState } from "react";
import Image from "next/image";
import { useAuth, useCandidates, useAppUI, generateCandidateId } from "@/lib/store";
import { STAFF_ACCOUNTS } from "@/lib/auth";
import type { Candidate, UserRole } from "@/lib/types";
import { CandidateBiodataForm, type BiodataFormOutput } from "@/components/forms/CandidateBiodataForm";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  FileText,
  LogIn,
  MapPin,
  PlaneTakeoff,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";

interface QuickRoleItem {
  role: UserRole;
  label: string;
  desc: string;
  icon: React.ReactNode;
}

const QUICK_ROLES: QuickRoleItem[] = [
  {
    role: "kandidat",
    label: "Kandidat CPMI",
    desc: "Ahmad Fauzi · Tahap 1",
    icon: <UserCheck className="w-4 h-4" />,
  },
  {
    role: "admin",
    label: "Admin Pendaftaran",
    desc: "Kelola & Buat CV",
    icon: <Users className="w-4 h-4" />,
  },
  {
    role: "keuangan",
    label: "Staf Keuangan",
    desc: "Verifikasi Deposit",
    icon: <Wallet className="w-4 h-4" />,
  },
  {
    role: "penempatan",
    label: "Divisi Penempatan",
    desc: "Promosi & Interview",
    icon: <PlaneTakeoff className="w-4 h-4" />,
  },
  {
    role: "eksekutif",
    label: "Ringkasan Eksekutif",
    desc: "Pipeline & Rekap",
    icon: <ShieldCheck className="w-4 h-4" />,
  },
];

const WORKFLOW_STEPS = [
  { step: "1", label: "Daftar", icon: <UserPlus className="w-4 h-4" /> },
  { step: "2", label: "Bayar", icon: <Wallet className="w-4 h-4" /> },
  { step: "3", label: "Buat CV", icon: <FileText className="w-4 h-4" /> },
  { step: "4", label: "Penyaluran", icon: <PlaneTakeoff className="w-4 h-4" /> },
];

export function LoginPage() {
  const {
    login,
    loginAsRole,
    registerAndLoginCandidate,
    preferredLoginTab,
    setPreferredLoginTab,
  } = useAuth();
  const { candidates } = useCandidates();
  const { showToast } = useAppUI();

  const tab = preferredLoginTab;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const switchTab = (next: "login" | "register") => {
    setPreferredLoginTab(next);
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      const result = login(username.trim(), password);
      if (!result.success) {
        setError(result.error ?? "Username atau password tidak sesuai.");
      } else {
        showToast({
          title: "Berhasil masuk",
          description: "Sesi aktif pada SIM CPMI LPK Delta Abadi International.",
          variant: "success",
        });
      }
      setLoading(false);
    }, 250);
  };

  const handleQuickLogin = (item: QuickRoleItem) => {
    loginAsRole(item.role);
    showToast({
      title: `Masuk sebagai ${item.label}`,
      description: item.desc,
      variant: "info",
    });
  };

  const handleRegisterSubmit = (data: BiodataFormOutput) => {
    const newId = generateCandidateId(candidates.map((c) => c.id));
    const newCandidate: Candidate = {
      ...data,
      id: newId,
      currentStep: 1,
      depositStatus: "BELUM_BAYAR",
      cvStatus: "BELUM_DIBUAT",
      placementStatus: "BELUM_DIPROMOSIKAN",
      registeredAt: new Date().toISOString(),
    };
    registerAndLoginCandidate(newCandidate);
  };

  const existingUsernames = [
    ...STAFF_ACCOUNTS.map((s) => s.username),
    ...candidates.map((c) => c.username),
  ];
  const nextCandidateId = generateCandidateId(candidates.map((c) => c.id));

  return (
    <div className="min-h-[100dvh] flex flex-col lg:flex-row bg-[#F8FAFC]">
      {/* Left Panel - Corporate Navy Branding */}
      <div className="hidden lg:flex lg:w-[42%] xl:w-[40%] bg-[#1E3A8A] flex-col justify-between px-10 py-10 text-white relative overflow-hidden shrink-0">
        {/* Subtle architectural circles */}
        <div className="absolute inset-0 pointer-events-none opacity-10" aria-hidden="true">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full border-2 border-white" />
          <div className="absolute bottom-16 -left-24 w-72 h-72 rounded-full border border-white" />
        </div>

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-md p-1.5 shrink-0">
            <Image
              src="/logo_delta_abadi.png"
              alt="Logo LPK Delta Abadi International"
              width={48}
              height={48}
              className="object-contain"
              priority
            />
          </div>
          <div>
            <p className="font-extrabold text-base leading-tight tracking-tight">
              LPK Delta Abadi International
            </p>
            <p className="text-blue-200 text-xs font-medium mt-0.5">
              Sistem Informasi Rekrutmen &amp; Penempatan CPMI
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-6 my-auto py-8">
          <div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
              Manajemen Kandidat CPMI Terintegrasi ke Negara Kuwait
            </h1>
            <p className="text-blue-100/90 text-sm leading-relaxed mt-3 max-w-md">
              Platform digital terpadu dari pendaftaran biodata mandiri maupun sponsor,
              verifikasi deposit keseriusan, pembuatan CV standar P3MI, hingga jadwal interview.
            </p>
          </div>

          {/* 4-Step Pipeline Preview */}
          <div className="bg-white/10 border border-white/15 rounded-2xl p-4 space-y-3">
            <p className="text-xs font-semibold text-blue-100">Alur Penempatan Resmi (4 Tahap)</p>
            <div className="grid grid-cols-4 gap-2">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="bg-white/10 rounded-xl p-2.5 flex flex-col items-center text-center gap-1.5 border border-white/10"
                >
                  <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center text-white">
                    {item.icon}
                  </div>
                  <span className="text-[11px] font-semibold text-white leading-tight">
                    {item.step}. {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-3 text-xs">
          <div className="bg-white/10 border border-white/15 rounded-xl p-3.5 flex items-start gap-3">
            <Building2 className="w-4 h-4 text-blue-200 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Mitra P3MI: PT. Dwi Tunggal Jaya Abadi</p>
              <p className="text-blue-200 mt-0.5">Penempatan Resmi Sektor Formal &amp; Domestik — Kuwait</p>
            </div>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-xl p-3.5 flex items-start gap-3">
            <MapPin className="w-4 h-4 text-blue-200 shrink-0 mt-0.5" />
            <p className="text-blue-100 leading-relaxed">
              Jl. Sarasa No.2 RT 001/01, Limusnunggal, Kec. Cibeureum, Kota Sukabumi, Jawa Barat 43165
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Auth & Registration Workspace */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-8 lg:py-10 overflow-y-auto">
        {/* Mobile Header Brand */}
        <div className="lg:hidden flex items-center gap-3 mb-6 w-full max-w-md">
          <div className="w-12 h-12 bg-white border border-slate-200 rounded-xl flex items-center justify-center shadow-xs p-1 shrink-0">
            <Image
              src="/logo_delta_abadi.png"
              alt="Logo LPK Delta Abadi International"
              width={40}
              height={40}
              className="object-contain"
            />
          </div>
          <div>
            <p className="font-bold text-[#1E3A8A] text-sm leading-tight">
              LPK Delta Abadi International
            </p>
            <p className="text-xs text-slate-500">SIM Rekrutmen &amp; Penempatan CPMI Kuwait</p>
          </div>
        </div>

        <div className={`w-full transition-all duration-150 ${tab === "register" ? "max-w-2xl" : "max-w-md"}`}>
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200/90 overflow-hidden">
            {/* Top Mode Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/70 p-1.5 gap-1.5">
              <button
                type="button"
                onClick={() => switchTab("login")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  tab === "login"
                    ? "bg-[#1E3A8A] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white"
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk ke Sistem</span>
              </button>
              <button
                type="button"
                onClick={() => switchTab("register")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  tab === "register"
                    ? "bg-[#DC2626] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white"
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Daftar Akun Kandidat</span>
              </button>
            </div>

            {tab === "login" ? (
              <div className="p-6 sm:p-7 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Masuk ke Portal SIM CPMI</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Gunakan akun kandidat atau akun staf internal LPK Delta Abadi International.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Username
                    </label>
                    <input
                      id="login-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan username..."
                      required
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A] transition"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan password..."
                        required
                        className="w-full border border-slate-300 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A] transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                        aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-[#DC2626] text-xs rounded-xl px-3.5 py-2.5 font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#1E3A8A] hover:bg-[#152C6B] text-white font-semibold py-2.5 px-4 rounded-xl active:scale-[0.98] transition-all disabled:opacity-60 text-sm shadow-xs"
                  >
                    <span>{loading ? "Memverifikasi..." : "Masuk ke Sistem"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Direct 1-Click Quick Login Panel */}
                <div className="pt-5 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      Akses Cepat Pengujian SUS (1-Klik Masuk)
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">5 Peran</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {QUICK_ROLES.map((item) => (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => handleQuickLogin(item)}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/70 hover:border-[#1E3A8A]/40 text-left active:scale-[0.98] transition-all group last:sm:col-span-2"
                      >
                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#1E3A8A] group-hover:bg-[#1E3A8A] group-hover:text-white transition-colors shrink-0">
                          {item.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-800 truncate">{item.label}</p>
                          <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1E3A8A] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Formulir Pendaftaran CPMI Baru</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Lengkapi biodata di bawah ini untuk membuat akun dan memantau proses penempatan Kuwait.
                    </p>
                  </div>
                  <span className="inline-flex items-center self-start px-2.5 py-1 rounded-lg bg-red-50 text-[#DC2626] text-xs font-semibold border border-red-200">
                    Skenario TS-01
                  </span>
                </div>

                <CandidateBiodataForm
                  mode="register"
                  nextCandidateId={nextCandidateId}
                  existingUsernames={existingUsernames}
                  onSubmit={handleRegisterSubmit}
                  onCancel={() => switchTab("login")}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
