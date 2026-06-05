// store/userStore.ts
// Installez zustand : npm install zustand
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface UserProfile {
  nom: string;
  prenom: string;
  email: string;
  phone: string;
  bio: string;
  location: string;
  avatar: string | null; // base64 ou URL
}

interface UserStore {
  profile: UserProfile;
  updateProfile: (data: Partial<UserProfile>) => void;
  updateAvatar: (avatar: string | null) => void;
  resetProfile: () => void;
}

const defaultProfile: UserProfile = {
  nom: "Martin",
  prenom: "Alex",
  email: "alex.martin@email.com",
  phone: "+237 6XX XXX XXX",
  bio: "Citoyen engagé pour la santé publique de ma communauté.",
  location: "Bonanjo",
  avatar: null,
};

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      profile: defaultProfile,
      updateProfile: (data) =>
        set((state) => ({ profile: { ...state.profile, ...data } })),
      updateAvatar: (avatar) =>
        set((state) => ({ profile: { ...state.profile, avatar } })),
      resetProfile: () => set({ profile: defaultProfile }),
    }),
    { name: "kanda-palu-user" } // persiste dans localStorage
  )
);

// Helper : initiales depuis le profil
export function getInitials(profile: UserProfile): string {
  return `${profile.prenom[0] ?? ""}${profile.nom[0] ?? ""}`.toUpperCase();
}

// Helper : nom complet
export function getFullName(profile: UserProfile): string {
  return `${profile.prenom} ${profile.nom}`.trim();
}