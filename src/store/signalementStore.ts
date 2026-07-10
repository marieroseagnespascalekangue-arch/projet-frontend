// src/store/signalementStore.ts
// Store partagé Zustand — synchronise les signalements citoyens avec les patients médicaux

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authAPI } from "../lib/api";

// ─── TYPES ────────────────────────────────────────────────────────────────────
export interface SignalementCitoyen {
  id: string;
  // Identité citoyen
  prenom: string;
  nom: string;
  tranche: string;        // ex: "18-30 ans"
  zone: string;           // quartier
  // Données médicales
  symptomes: string[];    // ids des symptômes sélectionnés
  symptomesLabels: string[]; // labels lisibles
  duree: string;          // "1j", "2-3", "4-7", "7+"
  dureeLabel: string;     // ex: "2-3 Jours"
  intensite: string;      // "leger", "modere", "severe", "extreme"
  intensiteLabel: string; // ex: "Modérée"
  notes: string;
  // Méta
  dateSignalement: string;
  statut: "nouveau" | "en_traitement" | "traite";
  // Converti en patient médical ?
  convertedToPatientId?: string;
  // Rendez-vous planifié par le personnel médical (optionnel)
  appointment?: { scheduledAt: string; note?: string; scheduledBy?: string } | null;
}

interface SignalementStore {
  signalements: SignalementCitoyen[];
  addSignalement: (s: Omit<SignalementCitoyen, "id" | "dateSignalement" | "statut">) => string;
  updateStatut: (id: string, statut: SignalementCitoyen["statut"], patientId?: string) => void;
  setAppointment: (id: string, appointment: { scheduledAt: string; note?: string; scheduledBy?: string } | null) => void;
  clearSignalements: () => void;
}

export const useSignalementStore = create<SignalementStore>()(
  persist(
    (set, get) => ({
      signalements: [],

      addSignalement: (data) => {
        const id = `SIG-${Date.now()}`;
        const now = new Date();
        const dateSignalement = now.toLocaleDateString("fr-FR", {
          day: "2-digit", month: "short", year: "numeric",
          hour: "2-digit", minute: "2-digit",
        });
        const newS: SignalementCitoyen = {
          ...data,
          id,
          dateSignalement,
          statut: "nouveau",
        };
        set(state => ({ signalements: [newS, ...state.signalements] }));
        return id;
      },

      updateStatut: (id, statut, patientId) => {
        set(state => ({
          signalements: state.signalements.map(s =>
            s.id === id ? { ...s, statut, convertedToPatientId: patientId ?? s.convertedToPatientId } : s
          ),
        }));
      },

          setAppointment: async (id, appointment) => {
            // optimistic update (keep previous state for rollback)
            const prev = get().signalements;
            const sig = get().signalements.find(s => s.id === id);
            
            set(state => ({
              signalements: state.signalements.map(s =>
                s.id === id ? { ...s, appointment } : s
              ),
            }));

            // persist to backend if appointment provided
            if (appointment) {
              try {
                // Only call API for signalements that have been persisted (have convertedToPatientId)
                // Local signalements without convertedToPatientId stay in localStorage only
                if (id.startsWith('SIG-') && !sig?.convertedToPatientId) {
                  // This is a local signalement, don't call the API
                  return;
                }
                
                const payload = { scheduledAt: appointment.scheduledAt, note: appointment.note };
                await authAPI.createAppointment(id, payload);
              } catch (e) {
                console.error('Failed to persist appointment', e);
                // rollback optimistic update
                set({ signalements: prev });
                throw e;
              }
            }
          },

      clearSignalements: () => set({ signalements: [] }),
    }),
    {
      name: "kanda-palu-signalements", // clé localStorage
    }
  )
);