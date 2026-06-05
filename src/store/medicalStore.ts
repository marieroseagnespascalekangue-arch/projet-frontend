// src/store/medicalStore.ts
// Store partagé — profil médecin + notifications — persiste via localStorage

import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── TYPES ────────────────────────────────────────────────────────────────────
export interface Notification {
  id: number;
  titre: string;
  desc: string;
  time: string;
  color: string;
  read: boolean;
  page?: string; // page source de la notif
}

export interface MedicalProfile {
  prenom: string;
  nom: string;
  specialite: string;
  matricule: string;
  hopital: string;
  email: string;
  phone: string;
  bio: string;
  avatar: string | null; // base64
}

interface MedicalStore {
  // ─── Profil ───
  profile: MedicalProfile;
  updateProfile: (data: Partial<MedicalProfile>) => void;
  setAvatar: (avatar: string | null) => void;

  // ─── Notifications ───
  notifications: Notification[];
  addNotification: (n: Omit<Notification, "id" | "read">) => void;
  markAllRead: () => void;
  markRead: (id: number) => void;
  dismissNotification: (id: number) => void;
  unreadCount: () => number;
}

const defaultProfile: MedicalProfile = {
  prenom: "Dr. Marie",
  nom: "Nguesso",
  specialite: "Infectiologie / Médecine tropicale",
  matricule: "RPPS-237-00421",
  hopital: "Centre Médical d'Akwa",
  email: "marie.nguesso@kandapalu.cm",
  phone: "+237 699 100 200",
  bio: "Spécialiste en maladies infectieuses tropicales. 12 ans d'expérience en surveillance épidémiologique.",
  avatar: null,
};

const defaultNotifications: Notification[] = [
  { id: 1, titre: "Alerte critique — Akwa Nord",     desc: "82 cas Paludisme confirmés",            time: "Il y a 5 min",  color: "#ef4444", read: false, page: "/medical/alertes"      },
  { id: 2, titre: "Nouveau patient enregistré",      desc: "Ibrahim Hamidou — Diabète + Paludisme", time: "Il y a 30 min", color: "#38bdf8", read: false, page: "/medical/patients"     },
  { id: 3, titre: "Rapport hebdomadaire disponible", desc: "Weekly_Infection_Summary_V4 prêt",      time: "Il y a 2h",     color: "#34d399", read: false, page: "/medical/rapports"     },
  { id: 4, titre: "Mise à jour protocole OMS",       desc: "Artésunate IV nouveau standard",        time: "Ce matin",      color: "#a78bfa", read: true,  page: "/medical/surveillance" },
  { id: 5, titre: "Agent terrain injoignable",       desc: "Dr. Sylvie Ebode — Zone Est",           time: "Il y a 8h",     color: "#f59e0b", read: true,  page: "/medical/alertes"      },
];

export const useMedicalStore = create<MedicalStore>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      notifications: defaultNotifications,

      updateProfile: (data) =>
        set(state => ({ profile: { ...state.profile, ...data } })),

      setAvatar: (avatar) =>
        set(state => ({ profile: { ...state.profile, avatar } })),

      addNotification: (n) =>
        set(state => ({
          notifications: [
            { ...n, id: Date.now(), read: false },
            ...state.notifications,
          ],
        })),

      markAllRead: () =>
        set(state => ({
          notifications: state.notifications.map(n => ({ ...n, read: true })),
        })),

      markRead: (id) =>
        set(state => ({
          notifications: state.notifications.map(n =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      dismissNotification: (id) =>
        set(state => ({
          notifications: state.notifications.filter(n => n.id !== id),
        })),

      unreadCount: () => get().notifications.filter(n => !n.read).length,
    }),
    {
      name: "kanda-palu-medical", // clé localStorage
    }
  )
);