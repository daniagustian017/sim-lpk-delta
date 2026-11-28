import type { Candidate, EducationLevel, MaritalStatus, Religion } from "./types";

const JOB_INTEREST_EN_MAP: Record<string, string> = {
  "Barista - Kuwait": "Barista",
  "SPA Therapist - Kuwait": "SPA Therapist",
  "Crew Service - Kuwait": "Crew Service",
  "Tailor - Kuwait": "Tailor",
  "Waiter - Kuwait": "Waiter",
  "Waitress - Kuwait": "Waitress",
  "Housekeeping - Kuwait": "Housekeeping",
  "Public Area - Kuwait": "Public Area",
  "Room Attendant - Kuwait": "Room Attendant",
  "Cashier - Kuwait": "Cashier",
  "Hospitality & Restoran - Kuwait": "Hospitality & Restaurant",
  "Caregiver & Asisten Perawat - Kuwait": "Caregiver & Nursing Assistant",
  "Building Cleaning & Maintenance - Kuwait": "Building Cleaning & Maintenance",
  "Logistik & Pergudangan - Kuwait": "Logistics & Warehousing",
  "Manufaktur Fasilitas - Kuwait": "Manufacturing & Facility Operations",
  "Domestic Worker (Housemaid) - Kuwait": "Domestic Worker (Housemaid)",
};

export function translateJobInterestToEn(jobInterest: string): string {
  const exact = JOB_INTEREST_EN_MAP[jobInterest];
  if (exact) return exact;

  return jobInterest
    .replace(/\s*-\s*Kuwait$/i, "")
    .replace(/\bRestoran\b/gi, "Restaurant")
    .replace(/\bAsisten Perawat\b/gi, "Nursing Assistant")
    .replace(/\bPerawat\b/gi, "Nurse")
    .replace(/\bLogistik\b/gi, "Logistics")
    .replace(/\bPergudangan\b/gi, "Warehousing")
    .replace(/\bManufaktur\b/gi, "Manufacturing")
    .replace(/\bFasilitas\b/gi, "Facility Operations")
    .trim();
}

const MARITAL_EN_MAP: Record<MaritalStatus, string> = {
  "Belum Menikah": "Single",
  Menikah: "Married",
  Cerai: "Divorced",
};

export function translateMaritalStatusToEn(status: MaritalStatus): string {
  return MARITAL_EN_MAP[status] ?? status;
}

const RELIGION_EN_MAP: Record<Religion, string> = {
  Islam: "Islam",
  Kristen: "Christian",
  Katolik: "Catholic",
  Hindu: "Hindu",
  Buddha: "Buddhist",
  Konghucu: "Confucian",
};

export function translateReligionToEn(religion: Religion): string {
  return RELIGION_EN_MAP[religion] ?? religion;
}

const EDUCATION_EN_MAP: Record<EducationLevel, { short: string; fullBullet: string }> = {
  SD: {
    short: "Primary School",
    fullBullet: "Primary School Graduate (Formal Education, Indonesia)",
  },
  SMP: {
    short: "Junior High School",
    fullBullet: "Junior High School Graduate (Secondary Education, Indonesia)",
  },
  "SMA/SMK": {
    short: "Senior High / Vocational School",
    fullBullet: "Senior High / Vocational School Graduate (Indonesia)",
  },
  D3: {
    short: "Associate Degree (Diploma III)",
    fullBullet: "Associate Degree / Diploma III Graduate (Indonesia)",
  },
  S1: {
    short: "Bachelor's Degree",
    fullBullet: "Bachelor's Degree Graduate (Higher Education, Indonesia)",
  },
};

export function translateEducationToEn(education: EducationLevel): {
  short: string;
  fullBullet: string;
} {
  return (
    EDUCATION_EN_MAP[education] ?? {
      short: education,
      fullBullet: `${education} Graduate (Indonesia)`,
    }
  );
}

/* ─── Structured Work Experience Extraction & Tailored English Bullets ─── */

export interface ExtractedWorkComponents {
  position: string;
  place: string;
  duration: string;
  notes: string;
}

export interface StructuredWorkExperienceEn {
  roleTitle: string;
  workplace: string;
  duration?: string;
  customNoteEn?: string;
  responsibilities: string[];
}

const MINOR_TITLE_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "of",
  "at",
  "in",
  "on",
  "for",
  "to",
  "with",
  "di",
  "dan",
  "atau",
]);

function smartTitleCase(text: string): string {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  const words = cleaned.split(" ");
  return words
    .map((word, idx) => {
      if (!word) return word;
      // Preserve explicit acronyms/abbreviations like PT., CV., QC, POS, VIP, SPA, QSR
      if (/^(PT\.?|CV\.?|UD\.?|RS\.?|QC|POS|VIP|HSE|5S|SPA|QSR|II|III|IV)$/i.test(word)) {
        return word.toUpperCase();
      }
      const lower = word.toLowerCase();
      if (idx > 0 && idx < words.length - 1 && MINOR_TITLE_WORDS.has(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

const ROLE_KEYWORD_RE =
  /\b(barista|bartender|spa|therapist|terapis|crew\s*service|tailor|penjahit|jahit|seamstress|waiter|waitress|server|helper|cook|chef|baker|pastry|kitchen|steward|cashier|kasir|sales|caregiver|nurse|perawat|janitor|cleaner|cleaning|housekeeping|housekeeper|public\s*area|room\s*attendant|housemaid|maid|art|driver|sopir|chauffeur|courier|kurir|operator|technician|teknisi|mechanic|mekanik|welder|las|admin|staff|staf|intern|magang|packer|warehouse|gudang|logistik|logistics|security|satpam|receptionist|resepsionis|pramusaji|pelayan|koki)\b/i;

const PLACE_KEYWORD_RE =
  /\b(cafe|coffee|kedai|resto|restaurant|restoran|hotel|villa|resort|panti|hospital|klinik|clinic|rumah\s+sakit|toko|store|shop|mart|supermarket|mall|pabrik|factory|plant|pt\.?|cv\.?|ud\.?|perusahaan|company|ekspedisi|gudang|warehouse|bengkel|workshop|brick|bakery|kitchen|catering)\b/i;

export function extractWorkComponents(
  candidate?: Pick<
    Candidate,
    "workPosition" | "workPlace" | "workDuration" | "workExperience" | "jobInterest"
  >
): ExtractedWorkComponents {
  if (!candidate) {
    return { position: "", place: "", duration: "", notes: "" };
  }

  const explicitPos = candidate.workPosition?.trim() ?? "";
  const explicitPlace = candidate.workPlace?.trim() ?? "";
  const explicitDur = candidate.workDuration?.trim() ?? "";

  if (explicitPos || explicitPlace) {
    let notes = "";
    const raw = candidate.workExperience?.trim() ?? "";
    const dashIdx = raw.indexOf(" — ");
    if (dashIdx !== -1) {
      notes = raw.slice(dashIdx + 3).trim();
    }
    return {
      position: explicitPos,
      place: explicitPlace,
      duration: explicitDur,
      notes,
    };
  }

  const rawOriginal = candidate.workExperience?.trim() ?? "";
  if (!rawOriginal) {
    return { position: "", place: "", duration: "", notes: "" };
  }

  if (/\bbelum (ada|memiliki|pernah)\s+(pengalaman(\s+kerja)?|bekerja)\b/i.test(rawOriginal)) {
    return {
      position: "Fresh Graduate",
      place: "LPK Delta Abadi International",
      duration: "Pelatihan Siap Kerja",
      notes: "",
    };
  }

  // Extract duration if present
  let duration = "";
  let working = rawOriginal;

  const yearRangeMatch = /\b(20\d{2}\s*[-–]\s*(?:20\d{2}|sekarang|present))\b/i.exec(working);
  if (yearRangeMatch) {
    duration = yearRangeMatch[1].replace(/\s+/g, " ").trim();
    working = working.replace(yearRangeMatch[0], " ");
  } else {
    const durWithPrepMatch =
      /(?:selama|for)?\s*\b(\d+\s*(?:tahun|thn|bulan|bln|years?|yrs?|months?|mos?))\b/i.exec(
        working
      );
    if (durWithPrepMatch) {
      duration = durWithPrepMatch[1].replace(/\s+/g, " ").trim();
      working = working.replace(durWithPrepMatch[0], " ");
    }
  }

  working = working
    .replace(/[.,;]+$/g, "")
    .replace(/\s*,\s*(terbiasa|accustomed).*$/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  // Pattern 1: "pernah bekerja sebagai <role> di/at <place>"
  const p1 =
    /^(?:pernah\s+)?(?:bekerja|worked|working|pengalaman(?:\s+kerja)?)\s+(?:sebagai|as(?:\s+(?:a|an))?)\s+(.+?)\s+(?:di|pada|at|in)\s+(.+)$/i.exec(
      working
    );
  if (p1) {
    return {
      position: p1[1].trim(),
      place: p1[2].trim(),
      duration,
      notes: "",
    };
  }

  // Pattern 2: "merawat lansia di <place>"
  const p2 = /^(?:pengalaman\s+)?merawat\s+lansia\s+(?:di|pada|at|in)\s+(.+)$/i.exec(working);
  if (p2) {
    return {
      position: "Elderly Caregiver",
      place: p2[1].trim(),
      duration,
      notes: "",
    };
  }

  // Pattern 3: "lulusan ..., pengalaman magang <role> di <place>"
  const p3 =
    /(?:pengalaman\s+)?(?:magang|intern(?:ship)?)\s+(.+?)\s+(?:di|pada|at|in)\s+(.+)$/i.exec(
      working
    );
  if (p3) {
    const posRaw = p3[1].trim();
    return {
      position: /intern|magang/i.test(posRaw) ? posRaw : `Staf Magang ${posRaw}`,
      place: p3[2].trim(),
      duration,
      notes: "",
    };
  }

  // Pattern 4: "<role> di/at/pada <place>"
  const p4 = /^(.+?)\s+(?:di|pada|at)\s+(.+)$/i.exec(working);
  if (p4) {
    const left = p4[1].replace(/^(?:bekerja|worked|working|pengalaman)\s+/i, "").trim();
    const right = p4[2].trim();
    const leftWords = left.split(/\s+/).length;
    if (left && right && (leftWords <= 5 || ROLE_KEYWORD_RE.test(left))) {
      return {
        position: left,
        place: right,
        duration,
        notes: "",
      };
    }
  }

  // Pattern 5: "<place> as (a/an) <role>" or "<place> sebagai <role>"
  // Handles e.g. "red brick as a barista" -> position: "barista", place: "red brick"
  const p5 = /^(.+?)\s+(?:as(?:\s+(?:a|an))?|sebagai)\s+(.+)$/i.exec(working);
  if (p5) {
    const left = p5[1].trim();
    const right = p5[2].trim();
    const isVerbOnlyLeft =
      /^(?:pernah\s+)?(?:bekerja|worked|working|pengalaman(?:\s+kerja)?)$/i.test(left);
    if (!isVerbOnlyLeft && left && right) {
      return {
        position: right,
        place: left,
        duration,
        notes: "",
      };
    }
  }

  // Pattern 6: "<a > - <b >" or "<a > @ <b >"
  const p6 = /^(.+?)\s*(?:@|\||[-–])\s*(.+)$/.exec(working);
  if (p6) {
    const a = p6[1].trim();
    const b = p6[2].trim();
    const aIsPlace = PLACE_KEYWORD_RE.test(a) && !ROLE_KEYWORD_RE.test(a);
    const bIsRole = ROLE_KEYWORD_RE.test(b) && !PLACE_KEYWORD_RE.test(b);
    if (aIsPlace || bIsRole) {
      return { position: b, place: a, duration, notes: "" };
    }
    return { position: a, place: b, duration, notes: "" };
  }

  // Fallback: unparsed single string
  if (ROLE_KEYWORD_RE.test(working) && !PLACE_KEYWORD_RE.test(working)) {
    return { position: working, place: "", duration, notes: "" };
  }

  return {
    position: translateJobInterestToEn(candidate.jobInterest),
    place: working,
    duration,
    notes: "",
  };
}

const ROLE_EN_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bfresh\s*graduate\b/gi, "Vocational Trainee"],
  [/\brestaurant\s+helper\b/gi, "Restaurant & Kitchen Helper"],
  [/\bhelper(\s+restoran)?\b/gi, "Restaurant & Kitchen Helper"],
  [/\bcaregiver\s+lansia\b/gi, "Elderly Caregiver"],
  [/\bperawat\s+lansia\b/gi, "Elderly Caregiver"],
  [/\basisten\s+perawat\b/gi, "Nursing Assistant"],
  [/\bperawat\b/gi, "Caregiver / Nursing Assistant"],
  [/\bjanitor\s*(?:&|dan)\s*cleaning\s*service\b/gi, "Janitor & Cleaning Staff"],
  [/\bcleaning\s*service\b/gi, "Cleaning & Housekeeping Staff"],
  [/\bpetugas\s+kebersihan\b/gi, "Cleaning & Housekeeping Staff"],
  [/\bstaf\s+magang\s+logistik\b/gi, "Logistics & Dispatch Intern"],
  [/\bmagang\s+logistik\b/gi, "Logistics & Dispatch Intern"],
  [/\boperator\s+manufaktur\s+otomotif\b/gi, "Automotive Manufacturing Operator"],
  [/\boperator\s+produksi\b/gi, "Production Operator"],
  [/\bpramusaji\b/gi, "Food & Beverage Server"],
  [/\bterapis\s*spa\b/gi, "SPA Therapist"],
  [/\bpenjahit\b/gi, "Tailor"],
  [/\bpublic\s*area\b/gi, "Public Area Attendant"],
  [/\bpelayan\b/gi, "Waiter / Server"],
  [/\bkoki\b/gi, "Cook"],
  [/\bkasir\b/gi, "Cashier"],
  [/\bsopir\b/gi, "Driver"],
  [/\basisten\s+rumah\s+tangga\b/gi, "Domestic Helper"],
  [/\bkurir\b/gi, "Delivery Courier"],
  [/\bteknisi\b/gi, "Technician"],
  [/\bmekanik\b/gi, "Mechanic"],
  [/\bstaf\b/gi, "Staff"],
];

function formatRoleTitleEn(rawRole: string, fallbackJobInterest: string): string {
  let role = rawRole.trim().replace(/^(a|an|the)\s+/i, "");
  if (!role) {
    return `${translateJobInterestToEn(fallbackJobInterest)} Staff`;
  }
  for (const [pattern, replacement] of ROLE_EN_REPLACEMENTS) {
    role = role.replace(pattern, replacement);
  }
  return smartTitleCase(role);
}

const PLACE_EN_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\brestoran\s+lokal\s+sukabumi\b/gi, "Local Restaurant, Sukabumi"],
  [/\brestoran\s+lokal\b/gi, "Local Restaurant"],
  [/\brestoran\b/gi, "Restaurant"],
  [/\bpanti\s+jompo\s+sukabumi\b/gi, "Nursing Care Facility, Sukabumi"],
  [/\bpanti\s+jompo\b/gi, "Nursing Care Facility"],
  [/\bhotel\s+bintang\s+(\d+)\b/gi, "$1-Star Hotel"],
  [/\bperusahaan\s+ekspedisi\b/gi, "Freight Forwarding Company"],
  [/\bsektor\s+manufaktur\s+otomotif\b/gi, "Automotive Manufacturing Plant"],
  [/\bpabrik\s+otomotif\b/gi, "Automotive Manufacturing Plant"],
  [/\bpabrik\b/gi, "Manufacturing Plant"],
  [/\bgudang\b/gi, "Logistics Warehouse"],
  [/\brumah\s+sakit\b/gi, "Hospital"],
  [/\brumah\s+tangga\b/gi, "Private Household"],
  [/\bperusahaan\b/gi, "Company"],
];

function formatWorkplaceEn(rawPlace: string): string {
  let place = rawPlace.trim();
  if (!place) return "";
  for (const [pattern, replacement] of PLACE_EN_REPLACEMENTS) {
    place = place.replace(pattern, replacement);
  }
  return smartTitleCase(place);
}

function formatDurationEn(rawDuration: string): string | undefined {
  const dur = rawDuration.trim();
  if (!dur) return undefined;
  if (/pelatihan\s+siap\s+kerja/i.test(dur)) {
    return "Pre-Deployment Training";
  }
  const translated = dur
    .replace(/\b(\d+)\s*(?:tahun|thn|yrs?|years?)\b/gi, (_, n: string) =>
      `${n} ${Number(n) === 1 ? "Year" : "Years"}`
    )
    .replace(/\b(\d+)\s*(?:bulan|bln|mos?|months?)\b/gi, (_, n: string) =>
      `${n} ${Number(n) === 1 ? "Month" : "Months"}`
    )
    .replace(/\bsekarang\b/gi, "Present");
  return smartTitleCase(translated);
}

function buildAtPlacePhrase(workplaceEn: string): string {
  if (!workplaceEn) return "";
  const needsArticle = /^(Local Restaurant|3-Star Hotel|[0-9]+-Star Hotel|Freight Forwarding Company|Automotive Manufacturing Plant|Nursing Care Facility)$/i.test(
    workplaceEn
  );
  return needsArticle ? ` at a ${workplaceEn}` : ` at ${workplaceEn}`;
}

function generateTailoredResponsibilities(
  roleTitleEn: string,
  workplaceEn: string,
  jobInterest: string
): string[] {
  const roleLower = roleTitleEn.toLowerCase();
  const jobLower = jobInterest.toLowerCase();
  const atPlace = buildAtPlacePhrase(workplaceEn);
  const jobEn = translateJobInterestToEn(jobInterest);

  if (/\b(trainee|fresh\s*graduate|vocational)\b/i.test(roleLower)) {
    return [
      `Completed practical vocational and job-readiness training in ${jobEn} at LPK Delta Abadi International.`,
      "Practiced workplace hygiene, safety protocols, and service discipline aligned with Kuwait employer standards.",
      "Demonstrated strong work ethic, adaptability, teamwork, and basic English & Arabic workplace communication.",
    ];
  }

  const pickRoleOrJob = (re: RegExp) => re.test(roleLower) || re.test(jobLower);

  if (pickRoleOrJob(/\b(barista|coffee|espresso|bartender|beverage)\b/)) {
    return [
      `Prepared and served espresso-based drinks, coffee, and specialty beverages consistently according to recipe and quality standards${atPlace}.`,
      "Delivered friendly, attentive customer service, processed orders accurately, and maintained a clean, sanitized bar counter.",
      "Operated, calibrated, and cleaned espresso machines and grinders while monitoring daily beverage and ingredient stock.",
    ];
  }

  if (pickRoleOrJob(/\b(spa|therapist|terapis|massage|wellness|reflexology)\b/)) {
    return [
      `Performed professional body massage, spa treatments, and wellness therapies tailored to guest comfort and relaxation needs${atPlace}.`,
      "Prepared treatment rooms, sanitized spa tools, and maintained fresh linens, oils, and strict hygiene standards.",
      "Welcomed clients courteously, conducted pre-treatment consultations, and ensured a calm, high-standard spa experience.",
    ];
  }

  if (pickRoleOrJob(/\b(tailor|penjahit|sewing|seamstress|garment|alteration)\b/)) {
    return [
      `Measured, cut, sewed, and altered garments accurately according to client specifications and pattern designs${atPlace}.`,
      "Operated industrial and standard sewing, overlock, and finishing machines safely while maintaining neat stitching quality.",
      "Inspected finished apparel, performed garment fittings/repairs, and met daily order deadlines reliably.",
    ];
  }

  if (pickRoleOrJob(/\b(crew\s*service|service\s*crew|qsr|fast\s*food)\b/)) {
    return [
      `Handled front-counter and dining operations, took customer orders accurately, and assembled food & beverage items promptly${atPlace}.`,
      "Maintained strict cleanliness across dining tables, service counters, and prep stations in line with food hygiene standards.",
      "Collaborated across rotating shifts to maintain fast service speed, order accuracy, and positive guest experiences.",
    ];
  }

  if (pickRoleOrJob(/\b(room\s*attendant|chambermaid|guest\s*room)\b/)) {
    return [
      `Cleaned, sanitized, and prepared guest rooms and bathrooms thoroughly according to hotel housekeeping standards${atPlace}.`,
      "Changed bed linens, replenished guest amenities and towels, and inspected room fixtures prior to guest check-in.",
      "Reported maintenance needs or lost-and-found items promptly while upholding guest privacy and security SOPs.",
    ];
  }

  if (pickRoleOrJob(/\b(public\s*area)\b/)) {
    return [
      `Maintained cleanliness, floor care, and sanitization across lobbies, corridors, restrooms, lounges, and public facilities${atPlace}.`,
      "Operated floor polishers, vacuum machines, and cleaning tools safely according to hospitality hygiene protocols.",
      "Conducted routine area patrols, waste disposal, and supply restocking to keep high-traffic zones spotless.",
    ];
  }

  if (pickRoleOrJob(/\b(cashier|kasir|pos|retail|sales|frontliner|receptionist|store|shop)\b/)) {
    return [
      `Operated POS systems accurately to process cash, card, and digital transactions while issuing customer receipts${atPlace}.`,
      "Greeted customers courteously, verified order totals, and maintained a neat, organized checkout counter.",
      "Performed daily cash drawer balancing, shift reconciliation, and accurate transaction reporting.",
    ];
  }

  if (pickRoleOrJob(/\b(cook|chef|kitchen|baker|pastry|culinary|steward)\b/)) {
    return [
      `Prepared ingredients, cooked menu items, and supported daily kitchen operations${atPlace} in accordance with food standards.`,
      "Maintained strict kitchen sanitation, safe food storage (FIFO), and clean food preparation workstations across shifts.",
      "Collaborated efficiently with culinary team members during peak dining hours to ensure timely, quality dish presentation.",
    ];
  }

  if (pickRoleOrJob(/\b(waiter|waitress|server|helper|hospitality|restoran|restaurant|dining|f&b|pramusaji|banquet)\b/)) {
    return [
      `Welcomed guests, presented menus, took food and beverage orders accurately, and delivered attentive table service${atPlace}.`,
      "Prepared table set-ups, cleared dishes promptly, and maintained a clean, welcoming dining area throughout shifts.",
      "Coordinated closely with kitchen and beverage teams to ensure timely order delivery and guest satisfaction.",
    ];
  }

  if (pickRoleOrJob(/\b(caregiver|nurse|nursing|elderly|perawat|lansia)\b/)) {
    return [
      `Provided attentive daily personal care, mobility assistance, and companionship for elderly residents${atPlace}.`,
      "Assisted with daily hygiene routines, meal schedules, and comfort monitoring with patience and empathy.",
      "Maintained a clean, safe care environment and coordinated closely with supervisors and healthcare staff.",
    ];
  }

  if (pickRoleOrJob(/\b(domestic|housemaid|maid|household)\b/)) {
    return [
      `Managed comprehensive household upkeep including room cleaning, laundry, ironing, and home organization${atPlace}.`,
      "Prepared daily meals hygienically and assisted responsibly with household care and daily errands.",
      "Demonstrated honesty, discipline, and strict adherence to household routines and safety standards.",
    ];
  }

  if (pickRoleOrJob(/\b(janitor|cleaner|cleaning|housekeeping|housekeeper|maintenance)\b/)) {
    return [
      `Performed thorough daily cleaning, sanitization, and upkeep of rooms, hallways, and assigned facilities${atPlace}.`,
      "Operated cleaning equipment and handled sanitation chemicals safely in compliance with hospitality and facility SOPs.",
      "Completed routine cleanliness checklists, waste handling, and supply restocking reliably on schedule.",
    ];
  }

  if (pickRoleOrJob(/\b(logistic|logistik|warehouse|gudang|dispatch|packer|inventory|ekspedisi)\b/)) {
    return [
      `Handled incoming goods receiving, sorting, packing, labeling, and dispatch operations accurately${atPlace}.`,
      "Assisted with inventory stock counts, storage organization, and shipment documentation verification.",
      "Followed warehouse safety procedures, material-handling standards, and on-time delivery schedules.",
    ];
  }

  if (pickRoleOrJob(/\b(manufactur|manufaktur|operator|automotive|otomotif|factory|plant|technician|mechanic|welder)\b/)) {
    return [
      `Operated production machinery and assembly workflows safely${atPlace} in compliance with standard operating procedures.`,
      "Conducted routine quality checks on output while maintaining consistent productivity across rotating shift schedules.",
      "Upheld occupational health and safety (HSE) guidelines and 5S workplace cleanliness standards.",
    ];
  }

  if (pickRoleOrJob(/\b(driver|chauffeur|courier|delivery)\b/)) {
    return [
      `Operated vehicles safely and punctually for passenger transport or delivery assignments${atPlace}.`,
      "Performed daily vehicle safety checks, interior/exterior cleanliness upkeep, and routine maintenance reporting.",
      "Maintained route efficiency, courteous passenger service, and full compliance with traffic regulations.",
    ];
  }

  return [
    `Executed daily responsibilities as ${roleTitleEn}${atPlace} with discipline, accuracy, and consistency.`,
    "Collaborated effectively with team members and supervisors to meet operational and service quality targets.",
    "Maintained workplace cleanliness, safety compliance, and professional work ethics throughout tenure.",
  ];
}

export function buildStructuredWorkExperienceEn(
  candidate: Pick<
    Candidate,
    "workPosition" | "workPlace" | "workDuration" | "workExperience" | "workExperienceEn" | "jobInterest"
  >
): StructuredWorkExperienceEn {
  const extracted = extractWorkComponents(candidate);
  const roleTitle = formatRoleTitleEn(extracted.position, candidate.jobInterest);
  const workplace = formatWorkplaceEn(extracted.place);
  const duration = formatDurationEn(extracted.duration);

  const manualEn = candidate.workExperienceEn?.trim();
  if (manualEn) {
    const bulletLines = manualEn
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-•*]\s*/, "").trim())
      .filter(Boolean);

    if (bulletLines.length >= 2) {
      return {
        roleTitle,
        workplace,
        duration,
        responsibilities: bulletLines,
      };
    }

    return {
      roleTitle,
      workplace,
      duration,
      customNoteEn: manualEn,
      responsibilities: generateTailoredResponsibilities(
        roleTitle,
        workplace,
        candidate.jobInterest
      ),
    };
  }

  return {
    roleTitle,
    workplace,
    duration,
    responsibilities: generateTailoredResponsibilities(
      roleTitle,
      workplace,
      candidate.jobInterest
    ),
  };
}
