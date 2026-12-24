"use client";

import type { UserRole } from "./types";

export interface AuthUser {
  username: string;
  role: UserRole;
  name: string;
  candidateId?: string; // only for 'kandidat' role
}

export interface StaffAccount {
  username: string;
  password: string;
  role: UserRole;
  name: string;
}

export const STAFF_ACCOUNTS: StaffAccount[] = [
  { username: "admin", password: "admin123", role: "admin", name: "Siti Rahmawati" },
  { username: "keuangan", password: "keuangan123", role: "keuangan", name: "Hendra Setiawan" },
  { username: "penempatan", password: "penempatan123", role: "penempatan", name: "Dimas Prakoso" },
  { username: "eksekutif", password: "eksekutif123", role: "eksekutif", name: "Pimpinan LPK" },
];

export const AUTH_KEY = "cpmi_auth";

export function getStoredAuth(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function storeAuth(user: AuthUser) {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } catch {
    /* ignore storage errors (e.g. private browsing quota) */
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {
    /* ignore storage errors */
  }
}
