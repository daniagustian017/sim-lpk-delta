"use client";

import type { Candidate } from "@/lib/types";
import {
  buildStructuredWorkExperienceEn,
  translateEducationToEn,
  translateJobInterestToEn,
  translateMaritalStatusToEn,
  translateReligionToEn,
} from "@/lib/cvTranslations";
import { calculateAge, formatDateEn, getInitials } from "@/lib/utils";

interface CvDocumentProps {
  candidate: Candidate;
}

/**
 * Standard English CV for PT. Dwi Tunggal Jaya Abadi — aligned with
 * template_cv_preview.png and optimized for 1-page A4 print (210mm x 297mm).
 */
export function CvDocument({ candidate }: CvDocumentProps) {
  const jobLabelEn = translateJobInterestToEn(candidate.jobInterest);
  const age = calculateAge(candidate.birthDate);
  const workExp = buildStructuredWorkExperienceEn(candidate);
  const skills = deriveSkills(candidate, workExp.roleTitle);
  const educationEn = translateEducationToEn(candidate.education);
  const maritalEn = translateMaritalStatusToEn(candidate.maritalStatus);
  const religionEn = translateReligionToEn(candidate.religion);

  const dobFormatted = formatDateEn(candidate.birthDate);
  const dobDisplay =
    age !== null ? `${dobFormatted} (${age} Years Old)` : dobFormatted;

  return (
    <div
      className="font-sans bg-white overflow-hidden mx-auto shadow-sm print:shadow-none print:w-[210mm] print:min-w-0"
      style={{
        width: "210mm",
        minWidth: "720px",
        maxWidth: "210mm",
        minHeight: "297mm",
        display: "flex",
        flexDirection: "row",
      }}
    >
      {/* ═══════════════ LEFT COLUMN (#12344D dark slate-navy) ═══════════════ */}
      <div
        className="shrink-0 flex flex-col"
        style={{
          width: "36%",
          backgroundColor: "#12344D",
          color: "#FFFFFF",
        }}
      >
        {/* Circular Candidate Photo */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            paddingTop: "32px",
            paddingBottom: "18px",
          }}
        >
          <div
            style={{
              width: "144px",
              height: "144px",
              borderRadius: "50%",
              overflow: "hidden",
              border: "4px solid rgba(255,255,255,0.28)",
              backgroundColor: "#DCEAF7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {candidate.photoDataUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={candidate.photoDataUrl}
                alt={candidate.fullName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(180deg, #E2EFFB 0%, #C6D9EC 100%)",
                  color: "#12344D",
                }}
              >
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle cx="32" cy="22" r="11" fill="#12344D" fillOpacity="0.82" />
                  <path
                    d="M12 54C12 42.954 20.954 34 32 34C43.046 34 52 42.954 52 54"
                    fill="#12344D"
                    fillOpacity="0.82"
                  />
                </svg>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 800,
                    letterSpacing: "1px",
                    color: "#12344D",
                    marginTop: "2px",
                  }}
                >
                  {getInitials(candidate.fullName)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Candidate Name & Target Job */}
        <div
          style={{
            textAlign: "center",
            fontWeight: 800,
            fontSize: "17px",
            letterSpacing: "0.04em",
            padding: "0 16px 6px",
            textTransform: "uppercase",
            lineHeight: 1.25,
          }}
        >
          {candidate.fullName}
        </div>
        <div
          style={{
            textAlign: "center",
            fontWeight: 600,
            fontSize: "11px",
            letterSpacing: "0.08em",
            padding: "0 16px 24px",
            color: "#CBD5E1",
            textTransform: "uppercase",
            lineHeight: 1.4,
          }}
        >
          {jobLabelEn}
        </div>

        {/* SKILLS section */}
        <SectionHeaderLeft>SKILLS</SectionHeaderLeft>
        <div style={{ padding: "14px 20px 24px" }}>
          {skills.map((skill, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              <span style={{ fontSize: "13px", lineHeight: "1.35", color: "#FFFFFF" }}>•</span>
              <span style={{ fontSize: "11.5px", lineHeight: "1.45", color: "#F1F5F9" }}>
                {skill}
              </span>
            </div>
          ))}
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* EDUCATION section */}
        <SectionHeaderLeft>EDUCATION</SectionHeaderLeft>
        <div style={{ padding: "14px 20px 28px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: "8px" }}>
            <span style={{ fontSize: "13px", lineHeight: "1.35", color: "#FFFFFF" }}>•</span>
            <span style={{ fontSize: "11.5px", lineHeight: "1.45", color: "#F1F5F9", fontWeight: 600 }}>
              {educationEn.fullBullet}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
            <span style={{ fontSize: "13px", lineHeight: "1.35", color: "#FFFFFF" }}>•</span>
            <span style={{ fontSize: "11px", lineHeight: "1.45", color: "#CBD5E1" }}>
              Pre-Departure Competency &amp; Language Training &mdash; LPK Delta Abadi International
            </span>
          </div>
        </div>
      </div>

      {/* ═══════════════ RIGHT COLUMN (white) ═══════════════ */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* PT. DWI TUNGGAL header row */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            padding: "18px 22px 14px",
            gap: "12px",
          }}
        >
          <div
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontWeight: 800,
              fontSize: "14px",
              color: "#111827",
              letterSpacing: "0.4px",
              textAlign: "right",
            }}
          >
            PT. DWI TUNGGAL JAYA ABADI
          </div>
          <DwiTunggalOriginalLogo size={52} />
        </div>

        {/* Candidate Name Header Strip */}
        <SectionHeaderRight rightNote={`ID: ${candidate.id}`}>
          {candidate.fullName}
        </SectionHeaderRight>

        {/* Personal info block */}
        <div style={{ padding: "14px 22px 12px" }}>
          <InfoRow label="Date of Birth" value={dobDisplay} />
          <InfoRow
            label="Height & Weight"
            value={`${candidate.heightCm} cm / ${candidate.weightKg} kg`}
          />
          <InfoRow label="Marital Status" value={maritalEn} />
          <InfoRow label="Nationality" value="Indonesian" />
          <InfoRow label="Religion" value={religionEn} />
        </div>

        {/* ABOUT ME section */}
        <SectionHeaderRight>ABOUT ME</SectionHeaderRight>
        <div
          style={{
            padding: "14px 22px 16px",
            fontSize: "11.5px",
            color: "#1F2937",
            lineHeight: "1.65",
          }}
        >
          Dedicated and disciplined Indonesian Migrant Worker Candidate with a{" "}
          <strong>{educationEn.short}</strong> educational background, prepared for overseas
          placement in <strong>{jobLabelEn}</strong> in the <strong>State of Kuwait</strong>{" "}
          through LPK Delta Abadi International in official partnership with{" "}
          <strong>PT. Dwi Tunggal Jaya Abadi</strong>. Committed to strong work ethics, workplace
          safety, adaptability, and international service standards.
        </div>

        {/* WORK EXPERIENCE section */}
        <SectionHeaderRight>WORK EXPERIENCE</SectionHeaderRight>
        <div
          style={{
            padding: "14px 22px 28px",
            fontSize: "11.5px",
            color: "#1F2937",
            lineHeight: "1.55",
            flex: 1,
            position: "relative",
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: "8px",
              marginBottom: "2px",
            }}
          >
            <div
              style={{
                fontWeight: 800,
                fontSize: "12.5px",
                color: "#0F172A",
                textTransform: "uppercase",
                letterSpacing: "0.02em",
              }}
            >
              {workExp.roleTitle}
            </div>
            {workExp.duration && (
              <span
                style={{
                  fontWeight: 700,
                  fontSize: "10.5px",
                  color: "#1E3A8A",
                  backgroundColor: "#EFF6FF",
                  border: "1px solid #BFDBFE",
                  borderRadius: "4px",
                  padding: "1px 6px",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {workExp.duration}
              </span>
            )}
          </div>

          {workExp.workplace && (
            <div
              style={{
                fontWeight: 600,
                fontSize: "11.5px",
                color: "#334155",
                marginBottom: "8px",
              }}
            >
              {workExp.workplace}
            </div>
          )}

          {workExp.customNoteEn && (
            <p
              style={{
                margin: "0 0 8px 0",
                fontSize: "11px",
                color: "#374151",
                fontStyle: "italic",
              }}
            >
              {workExp.customNoteEn}
            </p>
          )}

          <div style={{ color: "#1F2937", fontSize: "11px", marginTop: "6px" }}>
            {workExp.responsibilities.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "6px",
                  marginBottom: "5px",
                }}
              >
                <span style={{ color: "#12344D", fontWeight: 700 }}>•</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Faint Watermark bottom-right matching template */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: "-18px",
            right: "-22px",
            opacity: 0.13,
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          <DwiTunggalOriginalLogo size={240} />
        </div>
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */

function SectionHeaderLeft({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: "#7B93A8",
        color: "#12344D",
        fontWeight: 800,
        fontSize: "13px",
        letterSpacing: "1.6px",
        padding: "8px 18px",
        marginLeft: "10px",
        textTransform: "uppercase",
      }}
    >
      {children}
    </div>
  );
}

function SectionHeaderRight({
  children,
  rightNote,
}: {
  children: React.ReactNode;
  rightNote?: string;
}) {
  return (
    <div
      style={{
        backgroundColor: "#C6D9EC",
        color: "#0F172A",
        fontWeight: 800,
        fontSize: "13.5px",
        letterSpacing: "0.8px",
        padding: "9px 22px",
        textTransform: "uppercase",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "8px",
      }}
    >
      <span>{children}</span>
      {rightNote && (
        <span
          style={{
            fontSize: "10px",
            fontWeight: 700,
            color: "#334155",
            fontFamily: "monospace",
            letterSpacing: "0.4px",
          }}
        >
          {rightNote}
        </span>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        marginBottom: "7px",
        fontSize: "11.5px",
      }}
    >
      <span
        style={{
          fontWeight: 700,
          color: "#111827",
          width: "130px",
          flexShrink: 0,
        }}
      >
        {label}
      </span>
      <span style={{ color: "#374151", marginRight: "8px", fontWeight: 600 }}>:</span>
      <span style={{ color: "#1F2937" }}>{value}</span>
    </div>
  );
}

/** Authentic PT. Dwi Tunggal Jaya Abadi logo asset (transparent PNG) */
function DwiTunggalOriginalLogo({ size }: { size: number }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/logo_dwi_tunggal.png"
      alt="PT. Dwi Tunggal Jaya Abadi Logo"
      width={size}
      height={size}
      loading="eager"
      decoding="sync"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        objectFit: "contain",
        flexShrink: 0,
      }}
    />
  );
}

function deriveSkills(candidate: Candidate, roleTitleEn = ""): string[] {
  const job = candidate.jobInterest.toLowerCase();
  const role = `${roleTitleEn} ${candidate.workPosition ?? ""} ${candidate.workExperience}`.toLowerCase();
  const baseSkills: string[] = [];

  if (job.includes("barista") || /\b(barista|coffee|espresso)\b/.test(role)) {
    baseSkills.push(
      "Espresso & Coffee Art Preparation",
      "Beverage Recipe Consistency",
      "Bar Hygiene & Customer Service"
    );
  } else if (job.includes("spa therapist") || /\b(spa|therapist|terapis|massage)\b/.test(role)) {
    baseSkills.push(
      "Body Massage & Spa Therapy",
      "Treatment Room Hygiene & Prep",
      "Client Care & Relaxation Etiquette"
    );
  } else if (job.includes("tailor") || /\b(tailor|penjahit|sewing|seamstress)\b/.test(role)) {
    baseSkills.push(
      "Garment Cutting, Sewing & Alteration",
      "Industrial Sewing Machine Operation",
      "Pattern Accuracy & Quality Finishing"
    );
  } else if (job.includes("crew service") || /\b(crew\s*service|service\s*crew|qsr)\b/.test(role)) {
    baseSkills.push(
      "Fast-Paced Counter & Dining Service",
      "Order Assembly & Food Safety",
      "Customer Hospitality & Teamwork"
    );
  } else if (job.includes("waiter") || job.includes("waitress") || /\b(waiter|waitress|pramusaji)\b/.test(role)) {
    baseSkills.push(
      "Table Service & Order Accuracy",
      "Guest Relations & Menu Presentation",
      "Dining Area Hygiene & Setup"
    );
  } else if (job.includes("room attendant") || /\b(room\s*attendant)\b/.test(role)) {
    baseSkills.push(
      "Guest Room Make-Up & Bed Styling",
      "Bathroom Sanitization & Amenity Setup",
      "Hotel Housekeeping Standards"
    );
  } else if (job.includes("public area") || /\b(public\s*area)\b/.test(role)) {
    baseSkills.push(
      "Lobby & Public Area Sanitization",
      "Floor Care & Polishing Equipment",
      "Chemical Safety & Hygiene SOPs"
    );
  } else if (job.includes("housekeeping") || /\b(housekeeping|housekeeper)\b/.test(role)) {
    baseSkills.push(
      "Hospitality Housekeeping & Laundry",
      "Sanitization & Chemical Safety",
      "Room & Facility Inspection"
    );
  } else if (job.includes("cashier") || /\b(cashier|kasir|pos)\b/.test(role)) {
    baseSkills.push(
      "POS Operation & Payment Handling",
      "Cash Drawer Balancing & Accuracy",
      "Courteous Customer Checkout"
    );
  } else if (job.includes("hospitality") || job.includes("restoran")) {
    if (/\b(cook|chef|kitchen|koki|baker|pastry)\b/.test(role)) {
      baseSkills.push("Culinary Prep & Food Plating");
    }
    baseSkills.push("Food & Beverage Service", "Customer Service", "Hygiene & Kitchen Sanitation");
  } else if (job.includes("caregiver") || job.includes("perawat")) {
    baseSkills.push("Elderly & Patient Care", "Basic First Aid", "Empathetic Communication");
  } else if (job.includes("cleaning") || job.includes("maintenance")) {
    baseSkills.push("Industrial & Building Cleaning", "Chemical Safety", "Facility Maintenance");
  } else if (job.includes("logistik") || job.includes("gudang")) {
    baseSkills.push("Warehouse Operations", "Inventory Control", "Packing & Dispatch");
  } else if (job.includes("manufaktur") || job.includes("fasilitas")) {
    baseSkills.push("Production Line Operations", "Quality Control", "Shift Endurance & Safety");
  } else if (job.includes("domestic") || job.includes("housemaid")) {
    baseSkills.push("Housekeeping & Laundry", "Home Cooking", "Child & Home Care");
  } else {
    baseSkills.push("Hardworking & Disciplined", "Team Collaboration", "Time Management");
  }

  baseSkills.push("Cross-Cultural Adaptation", "Basic English & Arabic Phrases");
  return baseSkills.slice(0, 6);
}
