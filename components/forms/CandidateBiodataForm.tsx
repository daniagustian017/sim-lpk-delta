"use client";

import { useState } from "react";
import type {
  Candidate,
  EducationLevel,
  JobInterest,
  MaritalStatus,
  RegistrationType,
  Religion,
} from "@/lib/types";
import { JOB_INTERESTS } from "@/lib/mockData";
import { extractWorkComponents } from "@/lib/cvTranslations";
import { calculateAge, compressImageToDataUrl } from "@/lib/utils";
import { Camera, Trash2, UserCheck, AlertCircle } from "lucide-react";

export type BiodataFormOutput = Omit<
  Candidate,
  | "id"
  | "currentStep"
  | "depositStatus"
  | "depositRejectReason"
  | "depositUploadDate"
  | "depositReceiptDataUrl"
  | "depositRefNumber"
  | "cvStatus"
  | "placementStatus"
  | "placementCompany"
  | "interviewDate"
  | "interviewTime"
  | "interviewLink"
  | "interviewNotes"
  | "registeredAt"
>;

interface CandidateBiodataFormProps {
  mode: "register" | "admin-create" | "admin-edit";
  initialCandidate?: Candidate;
  nextCandidateId: string;
  existingUsernames: string[];
  onSubmit: (data: BiodataFormOutput) => void;
  onCancel?: () => void;
}

interface FormState {
  fullName: string;
  birthDate: string;
  heightCm: string;
  weightKg: string;
  maritalStatus: MaritalStatus;
  religion: Religion;
  education: EducationLevel;
  workPosition: string;
  workPlace: string;
  workDuration: string;
  workNotes: string;
  workExperienceEn: string;
  jobInterest: JobInterest;
  registrationType: RegistrationType;
  sponsorName: string;
  username: string;
  password: string;
  photoDataUrl: string;
}

const JOB_POSITION_SUGGESTIONS = [
  "Barista",
  "SPA Therapist",
  "Crew Service",
  "Tailor",
  "Waiter",
  "Waitress",
  "Housekeeping",
  "Public Area",
  "Room Attendant",
  "Cashier",
  "Cook",
  "Caregiver",
  "Operator Produksi",
  "Warehouse Staff",
  "Housemaid",
];

const MARITAL_OPTIONS: MaritalStatus[] = ["Belum Menikah", "Menikah", "Cerai"];
const RELIGION_OPTIONS: Religion[] = ["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Konghucu"];
const EDUCATION_OPTIONS: EducationLevel[] = ["SD", "SMP", "SMA/SMK", "D3", "S1"];

export function CandidateBiodataForm({
  mode,
  initialCandidate,
  nextCandidateId,
  existingUsernames,
  onSubmit,
  onCancel,
}: CandidateBiodataFormProps) {
  const displayId = initialCandidate?.id ?? nextCandidateId;
  const extractedWork = extractWorkComponents(initialCandidate);

  const [form, setForm] = useState<FormState>({
    fullName: initialCandidate?.fullName ?? "",
    birthDate: initialCandidate?.birthDate ?? "",
    heightCm: initialCandidate ? String(initialCandidate.heightCm) : "",
    weightKg: initialCandidate ? String(initialCandidate.weightKg) : "",
    maritalStatus: initialCandidate?.maritalStatus ?? "Belum Menikah",
    religion: initialCandidate?.religion ?? "Islam",
    education: initialCandidate?.education ?? "SMA/SMK",
    workPosition: extractedWork.position,
    workPlace: extractedWork.place,
    workDuration: extractedWork.duration,
    workNotes: extractedWork.notes,
    workExperienceEn: initialCandidate?.workExperienceEn ?? "",
    jobInterest: initialCandidate?.jobInterest ?? (JOB_INTERESTS[0] as JobInterest),
    registrationType: initialCandidate?.registrationType ?? "MANDIRI",
    sponsorName: initialCandidate?.sponsorName ?? "",
    username: initialCandidate?.username ?? "",
    password: initialCandidate?.password ?? "",
    photoDataUrl: initialCandidate?.photoDataUrl ?? "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [photoBusy, setPhotoBusy] = useState(false);

  const computedAge = calculateAge(form.birthDate);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateField = (key: keyof FormState, current: FormState): string | null => {
    switch (key) {
      case "fullName":
        return current.fullName.trim().length >= 3
          ? null
          : "Nama lengkap minimal 3 karakter.";
      case "birthDate": {
        if (!current.birthDate) return "Tanggal lahir wajib diisi.";
        const age = calculateAge(current.birthDate);
        if (age === null || age < 21 || age > 55) {
          return "Usia kandidat CPMI minimal 21 tahun (maksimal 55 tahun).";
        }
        return null;
      }
      case "heightCm": {
        const val = Number(current.heightCm);
        if (!current.heightCm || Number.isNaN(val) || val < 135 || val > 220) {
          return "Tinggi badan harus di antara 135–220 cm.";
        }
        return null;
      }
      case "weightKg": {
        const val = Number(current.weightKg);
        if (!current.weightKg || Number.isNaN(val) || val < 35 || val > 160) {
          return "Berat badan harus di antara 35–160 kg.";
        }
        return null;
      }
      case "username": {
        const trimmed = current.username.trim();
        if (trimmed.length < 4) return "Username minimal 4 karakter tanpa spasi.";
        if (/\s/.test(trimmed)) return "Username tidak boleh mengandung spasi.";
        const conflict = existingUsernames.some(
          (u) =>
            u.toLowerCase() === trimmed.toLowerCase() &&
            u.toLowerCase() !== (initialCandidate?.username ?? "").toLowerCase()
        );
        if (conflict) return "Username sudah terdaftar, gunakan username lain.";
        return null;
      }
      case "password":
        if (current.password.length < 6) return "Password minimal 6 karakter.";
        return null;
      case "workPosition":
        if (current.workPosition.trim().length < 2) {
          return "Tuliskan posisi atau pekerjaan sebelumnya (atau pilih Fresh Graduate).";
        }
        return null;
      case "workPlace":
        if (current.workPlace.trim().length < 2) {
          return "Tuliskan nama tempat kerja / perusahaan sebelumnya.";
        }
        return null;
      case "sponsorName":
        if (current.registrationType === "SPONSOR" && current.sponsorName.trim().length < 2) {
          return "Masukkan nama Sponsor / Agency pengirim.";
        }
        return null;
      default:
        return null;
    }
  };

  const handleBlur = (key: keyof FormState) => {
    const err = validateField(key, form);
    setErrors((prev) => {
      const next = { ...prev };
      if (err) next[key] = err;
      else delete next[key];
      return next;
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 420, 0.8);
      updateField("photoDataUrl", dataUrl);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        photoDataUrl: err instanceof Error ? err.message : "Gagal memproses foto.",
      }));
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fieldsToCheck: (keyof FormState)[] = [
      "fullName",
      "birthDate",
      "heightCm",
      "weightKg",
      "username",
      "password",
      "workPosition",
      "workPlace",
      "sponsorName",
    ];
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    for (const f of fieldsToCheck) {
      const msg = validateField(f, form);
      if (msg) nextErrors[f] = msg;
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const pos = form.workPosition.trim();
    const place = form.workPlace.trim();
    const dur = form.workDuration.trim();
    const notes = form.workNotes.trim();
    const composedWorkExperience = `${pos} di ${place}${dur ? ` (${dur})` : ""}${
      notes ? ` — ${notes}` : ""
    }`;

    onSubmit({
      username: form.username.trim(),
      password: form.password,
      fullName: form.fullName.trim(),
      birthDate: form.birthDate,
      heightCm: Math.round(Number(form.heightCm)),
      weightKg: Math.round(Number(form.weightKg)),
      maritalStatus: form.maritalStatus,
      religion: form.religion,
      education: form.education,
      workPosition: pos,
      workPlace: place,
      workDuration: dur || undefined,
      workExperience: composedWorkExperience,
      workExperienceEn: form.workExperienceEn.trim() || undefined,
      jobInterest: form.jobInterest,
      registrationType: form.registrationType,
      sponsorName:
        form.registrationType === "SPONSOR" ? form.sponsorName.trim() : undefined,
      photoDataUrl: form.photoDataUrl || undefined,
    });
  };

  const inputCls = (hasError?: string) =>
    `w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
      hasError
        ? "border-red-300 focus:ring-red-200 focus:border-[#DC2626]"
        : "border-slate-300 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
    }`;

  const submitLabel =
    mode === "register"
      ? "Daftar & Masuk ke Dashboard"
      : mode === "admin-edit"
      ? "Simpan Perubahan Biodata"
      : "Daftarkan Kandidat";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Auto ID & Optional Pasfoto Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
        <div>
          <span className="text-xs font-medium text-slate-500 block">ID Kandidat (Otomatis)</span>
          <span className="text-sm font-bold font-mono tabular-nums text-[#1E3A8A]">
            {displayId}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {form.photoDataUrl ? (
            <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-300 bg-white shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.photoDataUrl}
                alt="Pratinjau Pasfoto"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-full bg-slate-200/70 border border-slate-300 flex items-center justify-center text-slate-500 shrink-0">
              <Camera className="w-5 h-5" />
            </div>
          )}

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors">
              <Camera className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>{photoBusy ? "Memproses..." : form.photoDataUrl ? "Ganti Pasfoto" : "Unggah Pasfoto"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </label>
            {form.photoDataUrl && (
              <button
                type="button"
                onClick={() => updateField("photoDataUrl", "")}
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 transition-colors"
                aria-label="Hapus pasfoto"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
      {errors.photoDataUrl && <FieldError message={errors.photoDataUrl} />}

      {/* Identity + Birthdate + Measurements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Nama Lengkap <span className="text-[#DC2626]">*</span>
          </label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            onBlur={() => handleBlur("fullName")}
            placeholder="Contoh: Siti Rahmawati"
            className={inputCls(errors.fullName)}
          />
          {errors.fullName && <FieldError message={errors.fullName} />}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-700">
              Tanggal Lahir <span className="text-slate-400 font-normal">(Min. 21 thn)</span>{" "}
              <span className="text-[#DC2626]">*</span>
            </label>
            {computedAge !== null && (
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                  computedAge < 21 || computedAge > 55
                    ? "text-[#DC2626] bg-red-50 border border-red-200"
                    : "text-[#1E3A8A] bg-blue-50"
                }`}
              >
                {computedAge < 21
                  ? `Usia: ${computedAge} thn (Min. 21)`
                  : computedAge > 55
                  ? `Usia: ${computedAge} thn (Maks. 55)`
                  : `Usia: ${computedAge} tahun`}
              </span>
            )}
          </div>
          <input
            type="date"
            value={form.birthDate}
            onChange={(e) => updateField("birthDate", e.target.value)}
            onBlur={() => handleBlur("birthDate")}
            className={inputCls(errors.birthDate)}
          />
          {errors.birthDate && <FieldError message={errors.birthDate} />}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tinggi Badan (cm) <span className="text-[#DC2626]">*</span>
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={135}
            max={220}
            value={form.heightCm}
            onChange={(e) => updateField("heightCm", e.target.value)}
            onBlur={() => handleBlur("heightCm")}
            placeholder="Contoh: 165"
            className={`${inputCls(errors.heightCm)} tabular-nums`}
          />
          {errors.heightCm && <FieldError message={errors.heightCm} />}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Berat Badan (kg) <span className="text-[#DC2626]">*</span>
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={35}
            max={160}
            value={form.weightKg}
            onChange={(e) => updateField("weightKg", e.target.value)}
            onBlur={() => handleBlur("weightKg")}
            placeholder="Contoh: 58"
            className={`${inputCls(errors.weightKg)} tabular-nums`}
          />
          {errors.weightKg && <FieldError message={errors.weightKg} />}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Username Akun <span className="text-[#DC2626]">*</span>
          </label>
          <input
            type="text"
            value={form.username}
            onChange={(e) => updateField("username", e.target.value)}
            onBlur={() => handleBlur("username")}
            placeholder="Contoh: ahmad.fauzi"
            className={inputCls(errors.username)}
          />
          {errors.username && <FieldError message={errors.username} />}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Password Akun <span className="text-[#DC2626]">*</span>
          </label>
          <input
            type="text"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            onBlur={() => handleBlur("password")}
            placeholder="Minimal 6 karakter"
            className={inputCls(errors.password)}
          />
          {errors.password && <FieldError message={errors.password} />}
        </div>
      </div>

      {/* Dropdown Attributes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Status Pernikahan</label>
          <select
            value={form.maritalStatus}
            onChange={(e) => updateField("maritalStatus", e.target.value as MaritalStatus)}
            className={inputCls()}
          >
            {MARITAL_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Agama</label>
          <select
            value={form.religion}
            onChange={(e) => updateField("religion", e.target.value as Religion)}
            className={inputCls()}
          >
            {RELIGION_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Pendidikan Terakhir</label>
          <select
            value={form.education}
            onChange={(e) => updateField("education", e.target.value as EducationLevel)}
            className={inputCls()}
          >
            {EDUCATION_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Minat Job */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Minat Job &amp; Negara Tujuan
        </label>
        <select
          value={form.jobInterest}
          onChange={(e) => updateField("jobInterest", e.target.value as JobInterest)}
          className={inputCls()}
        >
          {JOB_INTERESTS.map((j) => (
            <option key={j} value={j}>
              {j}
            </option>
          ))}
        </select>
      </div>

      {/* Pengalaman Kerja Terstruktur */}
      <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800">
            Riwayat Pengalaman Kerja <span className="text-[#DC2626]">*</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setForm((prev) => ({
                ...prev,
                workPosition: "Fresh Graduate",
                workPlace: "LPK Delta Abadi International",
                workDuration: "Pelatihan Siap Kerja",
              }));
              setErrors((prev) => {
                const next = { ...prev };
                delete next.workPosition;
                delete next.workPlace;
                return next;
              });
            }}
            className="text-[11px] font-semibold text-[#1E3A8A] hover:underline"
          >
            Belum Pengalaman (Fresh Graduate)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Posisi / Pekerjaan (Job) <span className="text-[#DC2626]">*</span>
            </label>
            <input
              type="text"
              list="job-position-suggestions"
              value={form.workPosition}
              onChange={(e) => updateField("workPosition", e.target.value)}
              onBlur={() => handleBlur("workPosition")}
              placeholder="Contoh: Barista, Waiter, Room Attendant"
              className={inputCls(errors.workPosition)}
            />
            <datalist id="job-position-suggestions">
              {JOB_POSITION_SUGGESTIONS.map((pos) => (
                <option key={pos} value={pos} />
              ))}
            </datalist>
            {errors.workPosition && <FieldError message={errors.workPosition} />}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tempat Bekerja / Perusahaan <span className="text-[#DC2626]">*</span>
            </label>
            <input
              type="text"
              value={form.workPlace}
              onChange={(e) => updateField("workPlace", e.target.value)}
              onBlur={() => handleBlur("workPlace")}
              placeholder="Contoh: Red Brick Cafe, Hotel Santika"
              className={inputCls(errors.workPlace)}
            />
            {errors.workPlace && <FieldError message={errors.workPlace} />}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Lama Bekerja
            </label>
            <input
              type="text"
              value={form.workDuration}
              onChange={(e) => updateField("workDuration", e.target.value)}
              placeholder="Contoh: 2 Tahun / 6 Bulan"
              className={inputCls()}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Catatan Tambahan Pengalaman (Opsional)
          </label>
          <textarea
            rows={2}
            value={form.workNotes}
            onChange={(e) => updateField("workNotes", e.target.value)}
            placeholder="Contoh: Terbiasa melayani tamu mancanegara atau mengoperasikan mesin espresso..."
            className={`${inputCls()} resize-none`}
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Deskripsi tugas kerja Bahasa Inggris pada CV akan disusun otomatis sesuai Posisi &amp; Tempat Bekerja.
          </p>
        </div>

        {(mode === "admin-edit" || mode === "admin-create") && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ringkasan Pengalaman Kerja untuk CV (Bahasa Inggris – Opsional)
            </label>
            <textarea
              rows={2}
              value={form.workExperienceEn}
              onChange={(e) => updateField("workExperienceEn", e.target.value)}
              placeholder="Kosongkan untuk deskripsi otomatis sesuai posisi & tempat kerja, atau tulis poin manual per baris..."
              className={`${inputCls()} resize-none`}
            />
          </div>
        )}
      </div>

      {/* Registration Type */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">
          Tipe Pendaftaran <span className="text-[#DC2626]">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(["MANDIRI", "SPONSOR"] as const).map((t) => {
            const active = form.registrationType === t;
            return (
              <label
                key={t}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                  active
                    ? "border-[#1E3A8A] bg-blue-50/70 text-[#1E3A8A]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name={`regType-${mode}`}
                  value={t}
                  checked={active}
                  onChange={() => updateField("registrationType", t)}
                  className="accent-[#1E3A8A]"
                />
                <span className="text-sm font-medium">
                  {t === "MANDIRI" ? "Mandiri (Media Sosial)" : "Sponsor / Agency"}
                </span>
              </label>
            );
          })}
        </div>

        {form.registrationType === "SPONSOR" && (
          <div className="mt-2.5">
            <input
              type="text"
              value={form.sponsorName}
              onChange={(e) => updateField("sponsorName", e.target.value)}
              onBlur={() => handleBlur("sponsorName")}
              placeholder="Nama Sponsor / Agency (wajib diisi)"
              className={inputCls(errors.sponsorName)}
            />
            {errors.sponsorName && <FieldError message={errors.sponsorName} />}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2.5 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition-all"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1E3A8A] hover:bg-[#152C6B] text-white rounded-xl font-semibold text-sm active:scale-[0.98] transition-all shadow-xs"
        >
          <UserCheck className="w-4 h-4" />
          <span>{submitLabel}</span>
        </button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message: string }) {
  return (
    <p className="mt-1 flex items-center gap-1 text-xs text-[#DC2626] font-medium">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}
