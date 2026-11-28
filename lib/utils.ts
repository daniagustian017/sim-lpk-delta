export function formatDate(isoString: string): string {
  if (!isoString) return "–";
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return "–";
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function formatDateEn(isoString: string): string {
  if (!isoString) return "–";
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoString.trim());
  const parsed = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3])
      )
    : new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return "–";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function normalizeExternalUrl(raw?: string): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  const candidate = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname.includes(".")
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatDateShort(isoString: string): string {
  if (!isoString) return "–";
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return "–";
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function calculateAge(birthDate: string): number | null {
  if (!birthDate) return null;
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate.trim());
  const dob = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3])
      )
    : new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function generateDepositRef(candidateId: string): string {
  const suffix = candidateId.split("-").at(-1) ?? "001";
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `BCA-2611-${suffix}-${randomDigits}`;
}

export function compressImageToDataUrl(
  file: File,
  maxDimension = 480,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!file.type.startsWith("image/")) {
        reject(new Error("Format file harus berupa gambar (JPG/PNG/WEBP)."));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("Gambar tidak valid atau rusak."));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
