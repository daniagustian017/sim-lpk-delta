// Core data types for CPMI Recruitment Management System
// LPK Delta Abadi International - Kuwait Placement

export type RegistrationType = "MANDIRI" | "SPONSOR";

export type CandidateStep = 1 | 2 | 3 | 4;

export type DepositStatus =
  | "BELUM_BAYAR"
  | "MENUNGGU_VERIFIKASI"
  | "TERVERIFIKASI"
  | "DITOLAK";

export type CvStatus = "BELUM_DIBUAT" | "SUDAH_DIBUAT" | "SIAP_SALUR";

export type PlacementStatus =
  | "BELUM_DIPROMOSIKAN"
  | "DIPROMOSIKAN"
  | "TERJADWAL_INTERVIEW";

export type UserRole =
  | "kandidat"
  | "admin"
  | "keuangan"
  | "penempatan"
  | "eksekutif";

export type EducationLevel = "SD" | "SMP" | "SMA/SMK" | "D3" | "S1";
export type MaritalStatus = "Belum Menikah" | "Menikah" | "Cerai";
export type Religion =
  | "Islam"
  | "Kristen"
  | "Katolik"
  | "Hindu"
  | "Buddha"
  | "Konghucu";

export type JobInterest =
  | "Barista - Kuwait"
  | "SPA Therapist - Kuwait"
  | "Crew Service - Kuwait"
  | "Tailor - Kuwait"
  | "Waiter - Kuwait"
  | "Waitress - Kuwait"
  | "Housekeeping - Kuwait"
  | "Public Area - Kuwait"
  | "Room Attendant - Kuwait"
  | "Cashier - Kuwait"
  | "Hospitality & Restoran - Kuwait"
  | "Caregiver & Asisten Perawat - Kuwait"
  | "Building Cleaning & Maintenance - Kuwait"
  | "Logistik & Pergudangan - Kuwait"
  | "Manufaktur Fasilitas - Kuwait"
  | "Domestic Worker (Housemaid) - Kuwait";

export interface Candidate {
  id: string; // CPMI-2026-XXX
  username: string;
  password: string;
  fullName: string;
  birthDate: string; // ISO date string
  heightCm: number;
  weightKg: number;
  maritalStatus: MaritalStatus;
  religion: Religion;
  education: EducationLevel;
  workPosition?: string;
  workPlace?: string;
  workDuration?: string;
  workExperience: string;
  workExperienceEn?: string;
  jobInterest: JobInterest;
  registrationType: RegistrationType;
  sponsorName?: string;
  photoDataUrl?: string;
  // Progress state
  currentStep: CandidateStep;
  depositStatus: DepositStatus;
  depositRejectReason?: string;
  depositUploadDate?: string;
  depositReceiptDataUrl?: string;
  depositRefNumber?: string;
  cvStatus: CvStatus;
  placementStatus: PlacementStatus;
  placementCompany?: string;
  interviewDate?: string;
  interviewTime?: string;
  interviewLink?: string;
  interviewNotes?: string;
  registeredAt: string;
}

export interface KpiStats {
  totalCandidates: number;
  mandiriCount: number;
  sponsorCount: number;
  readyCvCount: number;
  pendingVerification: number;
  totalVerifiedDeposit: number;
  rejectedCount: number;
  readyPlacementCount: number;
  promotedCount: number;
  interviewScheduledCount: number;
}
