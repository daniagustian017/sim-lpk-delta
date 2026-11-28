"use client";

import Image from "next/image";
import { useAuth, useCandidates, useAppUI } from "@/lib/store";
import { LoginPage } from "@/components/auth/LoginPage";
import { DemoBar } from "@/components/layout/DemoBar";
import { KandidatDashboard } from "@/components/dashboards/KandidatDashboard";
import { AdminDashboard } from "@/components/dashboards/AdminDashboard";
import { KeuanganDashboard } from "@/components/dashboards/KeuanganDashboard";
import { PenempatanDashboard } from "@/components/dashboards/PenempatanDashboard";
import { EksekutifDashboard } from "@/components/dashboards/EksekutifDashboard";
import { CvDocument } from "@/components/cv/CvDocument";
import {
  AppSkeleton,
  ConfirmDialog,
  Modal,
  ToastViewport,
} from "@/components/ui/Modal";
import type { UserRole } from "@/lib/types";
import { Download, Globe, Send } from "lucide-react";

export default function Home() {
  const { user, authLoaded, loginAsRole, logout } = useAuth();
  const { candidates, loaded, updateCandidate } = useCandidates();
  const { activeCvModal, closeCvModal, confirmAction, showToast } = useAppUI();

  if (!authLoaded || !loaded) {
    return <AppSkeleton />;
  }

  const activeCvCandidate = activeCvModal
    ? candidates.find((c) => c.id === activeCvModal.candidateId) ?? null
    : null;

  const handleForwardFromCvModal = () => {
    if (!activeCvCandidate) return;
    confirmAction({
      title: "Selesaikan CV & Teruskan ke Penempatan",
      message: `CV standar PT. Dwi Tunggal Jaya Abadi untuk ${activeCvCandidate.fullName} (${activeCvCandidate.id}) akan diteruskan ke Divisi Penempatan. Lanjutkan?`,
      confirmLabel: "Ya, Teruskan Sekarang",
      variant: "primary",
      onConfirm: () => {
        updateCandidate(activeCvCandidate.id, {
          cvStatus: "SIAP_SALUR",
          currentStep: 4,
          placementStatus: "BELUM_DIPROMOSIKAN",
        });
        closeCvModal();
        showToast({
          title: "CV selesai & diteruskan",
          description: `${activeCvCandidate.fullName} kini tersedia di Dashboard Divisi Penempatan.`,
          variant: "success",
        });
      },
    });
  };

  if (!user) {
    return (
      <>
        <LoginPage />
        <ToastViewport />
        <ConfirmDialog />
      </>
    );
  }

  const handleSwitchRole = (newRole: UserRole) => {
    loginAsRole(newRole);
  };

  const dashboards: Record<UserRole, React.ReactNode> = {
    kandidat: <KandidatDashboard candidateId={user.candidateId} />,
    admin: <AdminDashboard />,
    keuangan: <KeuanganDashboard />,
    penempatan: <PenempatanDashboard />,
    eksekutif: <EksekutifDashboard />,
  };

  return (
    <>
      <main className="min-h-[100dvh] flex flex-col bg-[#F8FAFC] print:hidden">
        {/* Top Demo & SUS Testing Bar */}
        <DemoBar user={user} onLogout={logout} onSwitchRole={handleSwitchRole} />

        {/* Corporate Navy Navbar */}
        <nav className="bg-[#1E3A8A] text-white px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center overflow-hidden shrink-0 shadow-xs p-1">
              <Image
                src="/logo_delta_abadi.png"
                alt="Logo LPK Delta Abadi International"
                width={34}
                height={34}
                className="object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-sm leading-tight tracking-tight truncate">
                LPK Delta Abadi International
              </p>
              <p className="text-blue-200 text-xs truncate">
                SIM Rekrutmen &amp; Penempatan CPMI &mdash; Negara Kuwait
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15 text-xs text-blue-100 font-medium shrink-0">
            <span>
              Mitra: <strong className="text-white">PT. Dwi Tunggal Jaya Abadi</strong>
            </span>
            <span className="text-blue-300">|</span>
            <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
              <Globe className="w-3.5 h-3.5" />
              <span>Kuwait</span>
            </span>
          </div>
        </nav>

        {/* Active Dashboard Workspace */}
        <div className="flex-1 py-6 px-3 sm:px-6">{dashboards[user.role]}</div>

        {/* Standard Footer */}
        <footer className="text-center py-4 px-4 text-xs text-slate-500 border-t border-slate-200 bg-white">
          <p className="font-semibold text-slate-700">
            LPK Delta Abadi International &bull; Mitra P3MI PT. Dwi Tunggal Jaya Abadi
          </p>
          <p className="text-slate-400 mt-0.5">
            Jl. Sarasa No.2 RT 001/01, Limusnunggal, Kec. Cibeureum, Kota Sukabumi, Jawa Barat 43165
          </p>
        </footer>
      </main>

      {/* Global Interactive CV Preview Modal */}
      <Modal
        open={!!activeCvCandidate}
        onClose={closeCvModal}
        title={
          activeCvCandidate
            ? `Pratinjau CV Standar — ${activeCvCandidate.fullName}`
            : "Pratinjau CV"
        }
        subtitle="Format Resmi Bahasa Inggris — PT. Dwi Tunggal Jaya Abadi (Ukuran Cetak A4)"
        size="cv"
        footer={
          activeCvCandidate ? (
            <>
              <button
                type="button"
                onClick={closeCvModal}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition-all"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#1E3A8A] hover:bg-[#152C6B] text-white rounded-xl text-sm font-semibold active:scale-[0.98] transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Unduh / Cetak PDF (A4)</span>
              </button>
              {activeCvModal?.allowAdminForward &&
                activeCvCandidate.cvStatus === "SUDAH_DIBUAT" && (
                  <button
                    type="button"
                    onClick={handleForwardFromCvModal}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold active:scale-[0.98] transition-all"
                  >
                    <Send className="w-4 h-4" />
                    <span>Selesaikan CV &amp; Teruskan ke Penempatan</span>
                  </button>
                )}
            </>
          ) : undefined
        }
      >
        {activeCvCandidate && (
          <div className="space-y-2">
            <p className="md:hidden text-[11px] text-slate-500 text-center">
              Geser ke samping untuk meninjau seluruh bidang dokumen CV ukuran A4.
            </p>
            <div className="overflow-x-auto scrollbar-thin pb-2 -mx-2 px-2">
              <CvDocument candidate={activeCvCandidate} />
            </div>
          </div>
        )}
      </Modal>

      {/* Dedicated Clean A4 Print Target */}
      <div className="hidden print:block">
        {activeCvCandidate && <CvDocument candidate={activeCvCandidate} />}
      </div>

      {/* Global Toast & Confirm Dialog */}
      <ToastViewport />
      <ConfirmDialog />
    </>
  );
}
