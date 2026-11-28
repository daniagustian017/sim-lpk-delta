"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { INITIAL_CANDIDATES } from "./mockData";
import {
  STAFF_ACCOUNTS,
  clearAuth,
  getStoredAuth,
  storeAuth,
  type AuthUser,
} from "./auth";
import type { Candidate, UserRole } from "./types";

const STORAGE_KEY = "cpmi_candidates";

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  onConfirm: () => void;
}

export interface ActiveCvModalState {
  candidateId: string;
  allowAdminForward?: boolean;
}

interface AppContextValue {
  // Candidates
  candidates: Candidate[];
  loaded: boolean;
  updateCandidate: (id: string, patch: Partial<Candidate>) => void;
  addCandidate: (candidate: Candidate) => void;
  resetData: () => void;
  save: (data: Candidate[]) => void;

  // Auth
  user: AuthUser | null;
  authLoaded: boolean;
  login: (username: string, password: string) => { success: boolean; error?: string };
  loginAsRole: (role: UserRole) => void;
  switchActiveCandidate: (candidateId: string) => void;
  registerAndLoginCandidate: (candidate: Candidate) => void;
  logout: (targetTab?: "login" | "register") => void;
  preferredLoginTab: "login" | "register";
  setPreferredLoginTab: (tab: "login" | "register") => void;

  // Global UI Feedback
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  confirmState: ConfirmOptions | null;
  confirmAction: (options: ConfirmOptions) => void;
  closeConfirm: () => void;
  activeCvModal: ActiveCvModalState | null;
  openCvModal: (candidateId: string, options?: { allowAdminForward?: boolean }) => void;
  closeCvModal: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [preferredLoginTab, setPreferredLoginTab] = useState<"login" | "register">("login");

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const [activeCvModal, setActiveCvModal] = useState<ActiveCvModalState | null>(null);
  const toastTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const dismissToast = useCallback((id: string) => {
    if (toastTimers.current[id]) {
      clearTimeout(toastTimers.current[id]);
      delete toastTimers.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      toastTimers.current[id] = setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const persistCandidates = useCallback(
    (data: Candidate[]) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        showToast({
          title: "Penyimpanan lokal penuh",
          description: "Ukuran data atau foto terlalu besar. Gunakan gambar dengan ukuran lebih kecil.",
          variant: "error",
        });
      }
    },
    [showToast]
  );

  useEffect(() => {
    let active = true;
    const timers = toastTimers.current;

    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Candidate[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            const hydrated = parsed.map((c) => {
              if (
                c.id === "CPMI-2026-005" &&
                c.placementStatus === "TERJADWAL_INTERVIEW" &&
                !c.interviewLink
              ) {
                return {
                  ...c,
                  interviewLink: "https://zoom.us/j/89421057362?pwd=dtjaKuwait2026",
                };
              }
              return c;
            });
            setCandidates(hydrated);
          } else {
            setCandidates(INITIAL_CANDIDATES);
          }
        } else {
          setCandidates(INITIAL_CANDIDATES);
        }
      } catch {
        setCandidates(INITIAL_CANDIDATES);
      }
      setLoaded(true);

      const stored = getStoredAuth();
      setUser(stored);
      setAuthLoaded(true);
    });

    return () => {
      active = false;
      Object.values(timers).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const save = useCallback(
    (data: Candidate[]) => {
      setCandidates(data);
      persistCandidates(data);
    },
    [persistCandidates]
  );

  const updateCandidate = useCallback(
    (id: string, patch: Partial<Candidate>) => {
      setCandidates((prev) => {
        const updated = prev.map((c) => (c.id === id ? { ...c, ...patch } : c));
        persistCandidates(updated);
        return updated;
      });
    },
    [persistCandidates]
  );

  const addCandidate = useCallback(
    (candidate: Candidate) => {
      setCandidates((prev) => {
        const updated = [...prev, candidate];
        persistCandidates(updated);
        return updated;
      });
    },
    [persistCandidates]
  );

  const resetData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore storage errors */
    }
    setCandidates(INITIAL_CANDIDATES);
    setActiveCvModal(null);

    setUser((prev) => {
      if (prev?.role === "kandidat") {
        const stillExists = INITIAL_CANDIDATES.find((c) => c.id === prev.candidateId);
        const fallback = stillExists ?? INITIAL_CANDIDATES[0];
        const nextUser: AuthUser = {
          username: fallback.username,
          role: "kandidat",
          name: fallback.fullName,
          candidateId: fallback.id,
        };
        storeAuth(nextUser);
        return nextUser;
      }
      return prev;
    });

    showToast({
      title: "Data simulasi direset",
      description: "Seluruh data kandidat kembali ke 5 skenario awal.",
      variant: "info",
    });
  }, [showToast]);

  const login = useCallback(
    (username: string, password: string): { success: boolean; error?: string } => {
      const staff = STAFF_ACCOUNTS.find(
        (s) => s.username === username && s.password === password
      );
      if (staff) {
        const authUser: AuthUser = {
          username: staff.username,
          role: staff.role,
          name: staff.name,
        };
        storeAuth(authUser);
        setUser(authUser);
        return { success: true };
      }

      const pool = candidates.length > 0 ? candidates : INITIAL_CANDIDATES;
      const candidate = pool.find(
        (c) => c.username === username && c.password === password
      );
      if (candidate) {
        const authUser: AuthUser = {
          username: candidate.username,
          role: "kandidat",
          name: candidate.fullName,
          candidateId: candidate.id,
        };
        storeAuth(authUser);
        setUser(authUser);
        return { success: true };
      }

      return { success: false, error: "Username atau password tidak sesuai." };
    },
    [candidates]
  );

  const loginAsRole = useCallback(
    (role: UserRole) => {
      if (role === "kandidat") {
        const pool = candidates.length > 0 ? candidates : INITIAL_CANDIDATES;
        const currentCand = user?.candidateId
          ? pool.find((c) => c.id === user.candidateId)
          : undefined;
        const target = currentCand ?? pool[0];
        const authUser: AuthUser = {
          username: target.username,
          role: "kandidat",
          name: target.fullName,
          candidateId: target.id,
        };
        storeAuth(authUser);
        setUser(authUser);
        return;
      }

      const staff = STAFF_ACCOUNTS.find((s) => s.role === role);
      if (staff) {
        const authUser: AuthUser = {
          username: staff.username,
          role: staff.role,
          name: staff.name,
        };
        storeAuth(authUser);
        setUser(authUser);
      }
    },
    [candidates, user]
  );

  const switchActiveCandidate = useCallback(
    (candidateId: string) => {
      const pool = candidates.length > 0 ? candidates : INITIAL_CANDIDATES;
      const target = pool.find((c) => c.id === candidateId);
      if (!target) return;
      const authUser: AuthUser = {
        username: target.username,
        role: "kandidat",
        name: target.fullName,
        candidateId: target.id,
      };
      storeAuth(authUser);
      setUser(authUser);
      showToast({
        title: `Tampilan Kandidat: ${target.fullName}`,
        description: `Tahap ${target.currentStep} dari 4 (${target.id})`,
        variant: "info",
      });
    },
    [candidates, showToast]
  );

  const registerAndLoginCandidate = useCallback(
    (candidate: Candidate) => {
      addCandidate(candidate);
      const authUser: AuthUser = {
        username: candidate.username,
        role: "kandidat",
        name: candidate.fullName,
        candidateId: candidate.id,
      };
      storeAuth(authUser);
      setUser(authUser);
      setPreferredLoginTab("login");
      showToast({
        title: "Pendaftaran berhasil",
        description: `Selamat datang, ${candidate.fullName}. ID Kandidat Anda: ${candidate.id}.`,
        variant: "success",
      });
    },
    [addCandidate, showToast]
  );

  const logout = useCallback((targetTab: "login" | "register" = "login") => {
    clearAuth();
    setUser(null);
    setActiveCvModal(null);
    setPreferredLoginTab(targetTab);
  }, []);

  const confirmAction = useCallback((options: ConfirmOptions) => {
    setConfirmState(options);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const openCvModal = useCallback(
    (candidateId: string, options?: { allowAdminForward?: boolean }) => {
      setActiveCvModal({
        candidateId,
        allowAdminForward: options?.allowAdminForward,
      });
    },
    []
  );

  const closeCvModal = useCallback(() => {
    setActiveCvModal(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        candidates,
        loaded,
        updateCandidate,
        addCandidate,
        resetData,
        save,
        user,
        authLoaded,
        login,
        loginAsRole,
        switchActiveCandidate,
        registerAndLoginCandidate,
        logout,
        preferredLoginTab,
        setPreferredLoginTab,
        toasts,
        showToast,
        dismissToast,
        confirmState,
        confirmAction,
        closeConfirm,
        activeCvModal,
        openCvModal,
        closeCvModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return ctx;
}

export function useCandidates() {
  const { candidates, loaded, updateCandidate, addCandidate, resetData, save } = useAppContext();
  return { candidates, loaded, updateCandidate, addCandidate, resetData, save };
}

export function useAuth() {
  const {
    user,
    authLoaded,
    login,
    loginAsRole,
    switchActiveCandidate,
    registerAndLoginCandidate,
    logout,
    preferredLoginTab,
    setPreferredLoginTab,
  } = useAppContext();
  return {
    user,
    authLoaded,
    login,
    loginAsRole,
    switchActiveCandidate,
    registerAndLoginCandidate,
    logout,
    preferredLoginTab,
    setPreferredLoginTab,
  };
}

export function useAppUI() {
  const {
    toasts,
    showToast,
    dismissToast,
    confirmState,
    confirmAction,
    closeConfirm,
    activeCvModal,
    openCvModal,
    closeCvModal,
  } = useAppContext();
  return {
    toasts,
    showToast,
    dismissToast,
    confirmState,
    confirmAction,
    closeConfirm,
    activeCvModal,
    openCvModal,
    closeCvModal,
  };
}

export function generateCandidateId(existingIds: string[]): string {
  const nums = existingIds
    .map((id) => parseInt(id.split("-")[2] ?? "0", 10))
    .filter(Boolean);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `CPMI-2026-${String(next).padStart(3, "0")}`;
}
