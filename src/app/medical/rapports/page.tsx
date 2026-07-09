"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search, Filter, Plus, Download, FileText,
  BarChart3, Activity, Clock, CheckCircle,
  AlertTriangle, X, ChevronRight, ChevronLeft,
  MoreHorizontal, Eye, Trash2, Archive,
  LogOut, MapPin, Users, Shield, Settings,
  Calendar, Star, TrendingUp, RefreshCw, Bell,
  Copy, Printer, Tag, BarChart2, Loader2,
  LayoutGrid, List, SortAsc, SortDesc,
  CheckCircle2, FileSpreadsheet, Save,
  ArrowLeft, User, ChevronDown, Stethoscope,
} from "lucide-react";
import { useMedicalStore } from "@/store/medicalStore";
import NotificationBell from "@/components/medical/NotificationBell";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type RapportStatut = "finalise" | "verifie" | "archive" | "interne" | "brouillon";
type RapportCategorie = "surveillance" | "sante_env" | "immunisation" | "previsions" | "terrain";
type ExecStatut = "en_cours" | "en_attente";
type NavSection = "dashboard" | "surveillance" | "rapports" | "districts" | "alertes" | "patients" | "parametres";

interface Rapport {
  id: string; titre: string; description: string;
  categorie: RapportCategorie; statut: RapportStatut;
  dateGeneration: string; auteur: string; auteurInitials: string;
  taille: string; type: "pdf" | "csv" | "docx" | "xlsx";
  tags: string[]; vues: number; note?: number;
}
interface ExecTask {
  id: string; titre: string; description: string;
  auteur: string; auteurInitials: string;
  statut: ExecStatut; progres?: number; tempsRestant?: string; ref: string;
}

// ─── DATA ─────────────────────────────────────────────────────────────────────
const categorieConfig: Record<RapportCategorie, { label: string; color: string; icon: React.ReactNode }> = {
  surveillance: { label: "Surveillance", color: "#38bdf8", icon: <Activity size={11}/> },
  sante_env:    { label: "Santé env.",   color: "#34d399", icon: <MapPin size={11}/>   },
  immunisation: { label: "Immunisation", color: "#a78bfa", icon: <Shield size={11}/>   },
  previsions:   { label: "Prévisions",   color: "#f59e0b", icon: <TrendingUp size={11}/> },
  terrain:      { label: "Terrain",      color: "#fb923c", icon: <MapPin size={11}/>   },
};
const statutConfig: Record<RapportStatut, { label: string; color: string; bg: string; border: string }> = {
  finalise:  { label: "Finalisé",  color: "#34d399", bg: "rgba(52,211,153,0.1)",  border: "rgba(52,211,153,0.2)"  },
  verifie:   { label: "Vérifié",   color: "#38bdf8", bg: "rgba(56,189,248,0.1)",  border: "rgba(56,189,248,0.2)"  },
  archive:   { label: "Archivé",   color: "#64748b", bg: "rgba(100,116,139,0.1)", border: "rgba(100,116,139,0.2)" },
  interne:   { label: "Interne",   color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.2)" },
  brouillon: { label: "Brouillon", color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.2)"  },
};
const typeConfig: Record<string, { color: string; bg: string }> = {
  pdf:  { color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
  csv:  { color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  docx: { color: "#38bdf8", bg: "rgba(56,189,248,0.1)"  },
  xlsx: { color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
};

const initExecTasks: ExecTask[] = [
  { id: "T1", titre: "Analyse hebdomadaire de la densité vectorielle", description: "Traitement des données de pièges à moustiques au niveau du district pour la surveillance du T3.", auteur: "Dr. J. Smith", auteurInitials: "JS", statut: "en_cours",  progres: 68, tempsRestant: "Est. 12m restantes", ref: "REP-9921" },
  { id: "T2", titre: "Cartographie des gîtes larvaires périurbains",   description: "Analyse spatiale des zones de stagnation d'eau après les précipitations de la semaine en cours.", auteur: "Dr. A. Lee",   auteurInitials: "AL", statut: "en_attente",                                                 ref: "REP-9920" },
];

const initRapports: Rapport[] = [
  { id: "R001", titre: "Distribution mondiale de l'influenza H1N1",          description: "Analyse épidémiologique complète de la distribution géographique et des variants circulants.",        categorie: "surveillance",  statut: "finalise",  dateGeneration: "24 oct. 2023", auteur: "Dr. Kouassi M.",  auteurInitials: "KM", taille: "4.2 MB", type: "pdf",  tags: ["H1N1","Influenza","Mondial"],       vues: 342, note: 4.8 },
  { id: "R002", titre: "Impact de l'assainissement de l'eau du district 7",  description: "Corrélation entre les améliorations WASH et la réduction des cas de maladies diarrhéiques.",          categorie: "sante_env",    statut: "verifie",   dateGeneration: "21 oct. 2023", auteur: "M. Vanderberg",  auteurInitials: "MV", taille: "1.8 MB", type: "docx", tags: ["WASH","District 7","Diarrhée"],     vues: 189, note: 4.6 },
  { id: "R003", titre: "Récapitulatif annuel de la couverture vaccinale",    description: "Bilan complet des campagnes de vaccination menées dans les 8 districts de la zone métro.",              categorie: "immunisation", statut: "archive",   dateGeneration: "15 sept. 2023",auteur: "Dr. Nkomo A.",   auteurInitials: "NA", taille: "6.1 MB", type: "pdf",  tags: ["Vaccination","Couverture","Annuel"],vues: 521, note: 4.9 },
  { id: "R004", titre: "Modélisation de l'épidémie de dengue",               description: "Projections basées sur modèle SIR pour la saison des pluies — scénarios optimiste et pessimiste.",     categorie: "previsions",   statut: "interne",   dateGeneration: "02 sept. 2023",auteur: "RH Analytics",  auteurInitials: "RH", taille: "3.4 MB", type: "xlsx", tags: ["Dengue","Modélisation","SIR"],      vues: 98  },
  { id: "R005", titre: "Rapport terrain — Cluster paludisme Akwa",           description: "Investigation épidémiologique du cluster de 82 cas confirmés en zone Akwa, District Nord.",            categorie: "terrain",      statut: "finalise",  dateGeneration: "28 août 2023", auteur: "Dr. Nguesso M.", auteurInitials: "MN", taille: "2.7 MB", type: "pdf",  tags: ["Paludisme","Akwa","Terrain"],       vues: 274, note: 4.7 },
  { id: "R006", titre: "Surveillance de la grippe saisonnière — Bilan T2",   description: "Analyse hebdomadaire des données de consultation sentinelle pour les semaines 14 à 26.",               categorie: "surveillance", statut: "verifie",   dateGeneration: "19 août 2023", auteur: "J. Smith",       auteurInitials: "JS", taille: "920 KB",type: "csv",  tags: ["Grippe","Sentinelle","T2"],         vues: 156 },
  { id: "R007", titre: "Cartographie des risques sanitaires — Q3 2023",      description: "Carte de chaleur des indicateurs épidémio par sous-district avec analyse facteurs de risque.",         categorie: "previsions",   statut: "brouillon", dateGeneration: "12 août 2023", auteur: "A. Lee",         auteurInitials: "AL", taille: "8.3 MB", type: "pdf",  tags: ["Cartographie","Risque","Q3"],       vues: 43  },
  { id: "R008", titre: "Programme d'immunisation — Rapport annuel 2022",     description: "Évaluation globale de l'atteinte des cibles OMS dans toutes les tranches d'âge cibles.",               categorie: "immunisation", statut: "archive",   dateGeneration: "03 août 2023", auteur: "Dr. Nkomo A.",   auteurInitials: "NA", taille: "5.5 MB", type: "docx", tags: ["Immunisation","OMS","2022"],        vues: 389, note: 4.5 },
];

// ─── HOOKS ────────────────────────────────────────────────────────────────────
function useInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: 0.06 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return { ref, inView: v };
}

// ─── FIELD ────────────────────────────────────────────────────────────────────
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
const inputCls = "w-full bg-white/[0.04] border border-white/8 focus:border-emerald-400/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-all";

// ─── GENERATE REPORT MODAL ────────────────────────────────────────────────────
function GenerateReportModal({ onClose, onSave }: { onClose: () => void; onSave: (r: Rapport) => void }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    titre: "", description: "", categorie: "" as RapportCategorie | "",
    type: "pdf" as "pdf" | "csv" | "docx" | "xlsx",
    auteur: "Dr. Marie Nguesso", district: "", periode: "",
    tags: "", priorite: "normale", notes: "",
  });
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));
  const [generating, setGenerating] = useState(false);

  const steps = ["Identification", "Paramètres", "Génération"];

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  const handleGenerate = async () => {
    setGenerating(true);
    await new Promise(r => setTimeout(r, 1800)); // simulate generation
    const newR: Rapport = {
      id: `R${String(Date.now()).slice(-4)}`,
      titre: form.titre,
      description: form.description || "Rapport généré automatiquement par le système KANDA PALU.",
      categorie: (form.categorie || "surveillance") as RapportCategorie,
      statut: "brouillon",
      dateGeneration: new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }),
      auteur: form.auteur,
      auteurInitials: form.auteur.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(),
      taille: `${(Math.random() * 4 + 0.5).toFixed(1)} MB`,
      type: form.type,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : ["Nouveau"],
      vues: 0,
    };
    onSave(newR);
    onClose();
  };

  const canNext1 = form.titre.trim().length > 0 && form.categorie !== "";
  const canGenerate = form.auteur.trim().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-white/10 shadow-2xl"
        style={{ background: "linear-gradient(145deg,rgba(8,18,35,0.99),rgba(5,12,25,0.99))", backdropFilter: "blur(32px)", boxShadow: "0 40px 100px rgba(0,0,0,0.7),inset 0 1px 0 rgba(255,255,255,0.06)", animation: "modalIn .25s cubic-bezier(.22,1,.36,1)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.25)" }}>
              <BarChart2 size={18} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-base font-black text-white">Générer un nouveau rapport</p>
              <p className="text-[11px] text-slate-500">Étape {step} sur {steps.length} — {steps[step - 1]}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:bg-white/8 transition-all">
            <X size={16} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="px-6 pt-5 pb-2">
          <div className="flex items-center">
            {steps.map((label, i) => {
              const idx = i + 1;
              const done = step > idx;
              const active = step === idx;
              return (
                <div key={label} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all
                      ${done ? "bg-emerald-400 text-white" : active ? "border-2 border-emerald-400 text-emerald-400 bg-emerald-400/8" : "border border-white/15 text-slate-600"}`}>
                      {done ? <CheckCircle size={13} /> : idx}
                    </div>
                    <span className={`text-[9px] font-bold uppercase tracking-wide whitespace-nowrap ${active ? "text-emerald-400" : done ? "text-emerald-500/60" : "text-slate-600"}`}>{label}</span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className="flex-1 h-0.5 mx-2 mb-4 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <div className={`h-full rounded-full bg-emerald-400 transition-all duration-500 ${done ? "w-full" : "w-0"}`} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Fields */}
        <div className="px-6 py-4 space-y-4">

          {/* ── STEP 1 : Identification ── */}
          {step === 1 && (
            <>
              <Field label="Titre du rapport" required>
                <input value={form.titre} onChange={e => set("titre")(e.target.value)}
                  placeholder="Ex : Analyse hebdomadaire de la densité vectorielle"
                  className={inputCls} />
              </Field>

              <Field label="Description / Résumé">
                <textarea value={form.description} onChange={e => set("description")(e.target.value)}
                  rows={3} placeholder="Décrivez l'objectif et le contenu du rapport…"
                  className={`${inputCls} resize-none`} />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Catégorie" required>
                  <select value={form.categorie} onChange={e => set("categorie")(e.target.value)}
                    className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="">Sélectionner…</option>
                    {Object.entries(categorieConfig).map(([k, v]) => (
                      <option key={k} value={k} className="bg-slate-900">{v.label}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Format de sortie" required>
                  <select value={form.type} onChange={e => set("type")(e.target.value)}
                    className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="pdf"  className="bg-slate-900">PDF</option>
                    <option value="csv"  className="bg-slate-900">CSV</option>
                    <option value="docx" className="bg-slate-900">Word (.docx)</option>
                    <option value="xlsx" className="bg-slate-900">Excel (.xlsx)</option>
                  </select>
                </Field>
              </div>

              <Field label="Tags (séparés par des virgules)">
                <input value={form.tags} onChange={e => set("tags")(e.target.value)}
                  placeholder="Ex : Paludisme, District 5, Urgent"
                  className={inputCls} />
              </Field>
            </>
          )}

          {/* ── STEP 2 : Paramètres ── */}
          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Auteur / Responsable" required>
                  <input value={form.auteur} onChange={e => set("auteur")(e.target.value)}
                    placeholder="Dr. Marie Nguesso"
                    className={inputCls} />
                </Field>
                <Field label="District / Zone ciblée">
                  <select value={form.district} onChange={e => set("district")(e.target.value)}
                    className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="">Toute la zone métro</option>
                    {["Hopital Laquintini","Hopital Général","District Deido","Polyclinique Odyssee","Clinique Rose","District Newbell"].map(d => (
                      <option key={d} value={d} className="bg-slate-900">{d}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Période couverte">
                  <select value={form.periode} onChange={e => set("periode")(e.target.value)}
                    className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="">Sélectionner…</option>
                    {["7 derniers jours","14 derniers jours","30 derniers jours","Trimestre en cours","6 derniers mois","Année en cours"].map(p => (
                      <option key={p} value={p} className="bg-slate-900">{p}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Niveau de priorité">
                  <select value={form.priorite} onChange={e => set("priorite")(e.target.value)}
                    className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="normale" className="bg-slate-900">Normale</option>
                    <option value="haute"   className="bg-slate-900">Haute</option>
                    <option value="urgente" className="bg-slate-900">Urgente</option>
                  </select>
                </Field>
              </div>

              <Field label="Notes internes / Instructions spécifiques">
                <textarea value={form.notes} onChange={e => set("notes")(e.target.value)}
                  rows={3} placeholder="Instructions particulières pour la génération du rapport…"
                  className={`${inputCls} resize-none`} />
              </Field>
            </>
          )}

          {/* ── STEP 3 : Récap + Génération ── */}
          {step === 3 && (
            <>
              {!generating ? (
                <>
                  <div className="rounded-2xl border border-emerald-400/15 p-5"
                    style={{ background: "rgba(52,211,153,0.04)" }}>
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-4">Récapitulatif du rapport</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Titre",       value: form.titre                          },
                        { label: "Catégorie",   value: categorieConfig[form.categorie as RapportCategorie]?.label ?? "—" },
                        { label: "Format",      value: form.type.toUpperCase()             },
                        { label: "Auteur",      value: form.auteur                         },
                        { label: "District",    value: form.district || "Zone métro"       },
                        { label: "Période",     value: form.periode  || "Non spécifiée"    },
                        { label: "Priorité",    value: form.priorite                       },
                        { label: "Tags",        value: form.tags     || "Aucun"            },
                      ].map(({ label, value }) => (
                        <div key={label} className="rounded-xl p-3 border border-white/5"
                          style={{ background: "rgba(255,255,255,0.03)" }}>
                          <p className="text-[9px] font-black tracking-widest text-slate-600 uppercase mb-0.5">{label}</p>
                          <p className="text-xs font-bold text-slate-200 leading-snug truncate">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {form.priorite === "urgente" && (
                    <div className="rounded-xl border border-red-400/20 p-3 flex gap-2.5"
                      style={{ background: "rgba(239,68,68,0.04)" }}>
                      <AlertTriangle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Ce rapport est marqué <span className="text-red-400 font-bold">Urgent</span> — il sera mis en priorité dans la file de génération.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                /* Generating animation */
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="relative w-20 h-20 mb-6">
                    <div className="absolute inset-0 rounded-full border-2 border-white/5" />
                    <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-emerald-400 animate-spin" />
                    <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-sky-400 animate-spin"
                      style={{ animationDuration: "0.8s", animationDirection: "reverse" }} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <FileText size={18} className="text-emerald-400" />
                    </div>
                  </div>
                  <p className="text-white font-bold text-base mb-1">Génération en cours…</p>
                  <p className="text-slate-500 text-xs mb-4">Compilation des données épidémiologiques</p>
                  <div className="w-full max-w-xs space-y-2">
                    {["Collecte des données sources","Analyse statistique","Mise en forme du rapport"].map((s, i) => (
                      <div key={s} className="flex items-center gap-3 px-3 py-2 rounded-xl border border-white/5"
                        style={{ background: "rgba(255,255,255,0.025)" }}>
                        <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ background: "rgba(52,211,153,0.1)" }}>
                          <div className="w-2.5 h-2.5 rounded-full border border-white/20 border-t-emerald-400 animate-spin"
                            style={{ animationDuration: `${0.6 + i * 0.2}s` }} />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-400">{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!generating && (
          <div className="flex items-center gap-3 px-6 py-5 border-t border-white/8">
            {step > 1 ? (
              <button onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
                <ArrowLeft size={14} /> Retour
              </button>
            ) : (
              <button onClick={onClose}
                className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
                Annuler
              </button>
            )}
            <div className="flex-1" />
            {step < 3 ? (
              <button onClick={() => setStep(s => s + 1)}
                disabled={step === 1 ? !canNext1 : false}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)", boxShadow: "0 4px 16px rgba(52,211,153,0.3)" }}>
                Continuer →
              </button>
            ) : (
              <button onClick={handleGenerate}
                disabled={!canGenerate}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg,#34d399,#059669)", boxShadow: "0 4px 20px rgba(52,211,153,0.35)" }}>
                <BarChart2 size={15} /> Lancer la génération
              </button>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes modalIn { from{opacity:0;transform:scale(0.95) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes menuIn  { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
      `}</style>
    </div>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
function ProgressBar({ value }: { value: number }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(value), 300); return () => clearTimeout(t); }, [value]);
  return (
    <div className="h-1.5 rounded-full overflow-hidden mt-2" style={{ background: "rgba(255,255,255,0.08)" }}>
      <div className="h-full rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${w}%`, background: "linear-gradient(90deg,#34d399,#0ea5e9)" }} />
    </div>
  );
}

// ─── EXEC CARD ────────────────────────────────────────────────────────────────
function ExecCard({ task, onCancel }: { task: ExecTask; onCancel: (id: string) => void }) {
  const isActive = task.statut === "en_cours";
  return (
    <div className="relative rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-0.5"
      style={{ background: isActive ? "rgba(52,211,153,0.04)" : "rgba(255,255,255,0.02)", borderColor: isActive ? "rgba(52,211,153,0.2)" : "rgba(255,255,255,0.06)" }}>
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: isActive ? "linear-gradient(90deg,#34d399,transparent)" : "linear-gradient(90deg,rgba(255,255,255,0.08),transparent)" }} />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: isActive ? "rgba(52,211,153,0.1)" : "rgba(255,255,255,0.04)", border: `1px solid ${isActive ? "rgba(52,211,153,0.2)" : "rgba(255,255,255,0.08)"}` }}>
            {isActive ? <Loader2 size={15} className="text-emerald-400 animate-spin" /> : <RefreshCw size={14} className="text-slate-600" />}
          </div>
          {isActive && task.tempsRestant && (
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
              <Clock size={10} className="text-emerald-400" />
              <span>{task.tempsRestant}</span>
            </div>
          )}
        </div>
        {isActive ? (
          <span className="text-[10px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-2.5 py-1 animate-pulse">EN COURS</span>
        ) : (
          <span className="text-[10px] font-black text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full px-2.5 py-1">EN ATTENTE</span>
        )}
      </div>

      <h4 className="text-sm font-bold text-white mb-1.5 leading-snug">{task.titre}</h4>
      <p className="text-xs text-slate-500 leading-relaxed mb-3">{task.description}</p>

      {isActive && task.progres !== undefined && (
        <div className="mb-3">
          <div className="flex justify-between text-[10px] mb-1">
            <span className="text-slate-600 font-medium">Progression</span>
            <span className="font-black text-emerald-400">{task.progres}%</span>
          </div>
          <ProgressBar value={task.progres} />
        </div>
      )}

      <div className="flex items-center justify-between border-t border-white/5 pt-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black text-white"
            style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
            {task.auteurInitials}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">{task.auteur}</span>
        </div>
        {!isActive ? (
          <button onClick={() => onCancel(task.id)}
            className="text-[10px] font-bold text-red-400/70 hover:text-red-400 transition-colors px-2 py-1 rounded-lg hover:bg-red-500/10">
            Annuler la tâche
          </button>
        ) : (
          <span className="text-[10px] font-mono text-slate-600">ID: {task.ref}</span>
        )}
      </div>
    </div>
  );
}

// ─── RAPPORT ROW ──────────────────────────────────────────────────────────────
function RapportRow({ rapport, index, onView, onDownload }: {
  rapport: Rapport; index: number; onView: () => void; onDownload: () => void;
}) {
  const { ref, inView } = useInView();
  const sc = statutConfig[rapport.statut];
  const cc = categorieConfig[rapport.categorie];
  const tc = typeConfig[rapport.type];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref}
      className="group flex items-center gap-4 p-4 rounded-2xl border border-white/5 hover:border-white/10 hover:bg-white/[0.025] transition-all duration-200 cursor-pointer"
      style={{ opacity: inView ? 1 : 0, transform: inView ? "none" : "translateX(-10px)", transition: `all .4s ease ${index * 0.04}s` }}
      onClick={onView}>

      {/* Icon */}
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: tc.bg, border: `1px solid ${tc.color}25` }}>
        <FileText size={16} style={{ color: tc.color }} />
      </div>

      {/* Title */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-white truncate group-hover:text-sky-200 transition-colors">{rapport.titre}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[9px] font-bold flex items-center gap-0.5" style={{ color: cc.color }}>{cc.icon}{cc.label}</span>
          <span className="text-slate-700">·</span>
          <span className="text-[10px] text-slate-600">{rapport.auteur}</span>
        </div>
      </div>

      {/* Date */}
      <div className="hidden sm:block flex-shrink-0 text-right">
        <p className="text-xs font-bold text-slate-300">{rapport.dateGeneration}</p>
        <p className="text-[10px] text-slate-600">{rapport.taille}</p>
      </div>

      {/* Statut */}
      <span className="text-[9px] font-black px-2 py-1 rounded-full flex-shrink-0"
        style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button onClick={e => { e.stopPropagation(); onView(); }}
          className="p-1.5 rounded-lg text-slate-600 hover:text-sky-400 hover:bg-sky-400/8 transition-all">
          <Eye size={13} />
        </button>
        <button onClick={e => { e.stopPropagation(); onDownload(); }}
          className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-400 hover:bg-emerald-400/8 transition-all">
          <Download size={13} />
        </button>
        <div ref={menuRef} className="relative" onClick={e => e.stopPropagation()}>
          <button onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/8 transition-all">
            <MoreHorizontal size={13} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 z-50 rounded-xl border border-white/10 overflow-hidden shadow-2xl py-1"
              style={{ background: "rgba(5,12,25,0.97)", backdropFilter: "blur(20px)", minWidth: 170, animation: "menuIn .15s ease" }}>
              {[
                { icon: <Eye size={12}/>,      label: "Voir le rapport",  color: "#38bdf8", action: onView     },
                { icon: <Download size={12}/>, label: "Télécharger",      color: "#34d399", action: onDownload  },
                { icon: <Copy size={12}/>,     label: "Copier le lien",   color: "#a78bfa", action: () => {}   },
                { icon: <Printer size={12}/>,  label: "Imprimer",         color: "#f59e0b", action: () => {}   },
                { icon: <Archive size={12}/>,  label: "Archiver",         color: "#64748b", action: () => {}   },
                { icon: <Trash2 size={12}/>,   label: "Supprimer",        color: "#ef4444", action: () => {}, danger: true },
              ].map(({ icon, label, color, action, danger }) => (
                <button key={label} onClick={() => { action(); setMenuOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold transition-colors ${danger ? "text-red-400 hover:bg-red-500/8" : "text-slate-300 hover:bg-white/6"}`}
                  style={{ color: !danger ? color : undefined }}>
                  <span style={{ color: !danger ? color : "#ef4444" }}>{icon}</span>{label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── DETAIL MODAL ──────────────────────────────────────────────────────────────
function DetailModal({ rapport, onClose, onDownload }: { rapport: Rapport; onClose: () => void; onDownload: () => void }) {
  const sc = statutConfig[rapport.statut];
  const cc = categorieConfig[rapport.categorie];
  const tc = typeConfig[rapport.type];
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
        style={{ background: "rgba(5,12,25,0.98)", backdropFilter: "blur(32px)", animation: "modalIn .25s ease" }}>
        <div className="px-6 py-5 border-b border-white/8 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: tc.bg, border: `1px solid ${tc.color}30` }}>
              <FileText size={22} style={{ color: tc.color }} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1"
                  style={{ color: cc.color, background: `${cc.color}12`, border: `1px solid ${cc.color}20` }}>
                  {cc.icon}{cc.label}
                </span>
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
                  style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>
              </div>
              <h2 className="text-base font-black text-white leading-snug">{rapport.titre}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:bg-white/8 transition-all flex-shrink-0">
            <X size={15} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-slate-400 leading-relaxed">{rapport.description}</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Date de génération", value: rapport.dateGeneration, color: "#38bdf8" },
              { label: "Auteur",             value: rapport.auteur,         color: "#a78bfa" },
              { label: "Taille",             value: rapport.taille,         color: "#34d399" },
              { label: "Format",             value: rapport.type.toUpperCase(), color: tc.color },
              { label: "Vues",               value: `${rapport.vues}`,     color: "#f59e0b" },
              { label: "Note",               value: rapport.note ? `${rapport.note}/5` : "Non noté", color: "#facc15" },
            ].map(({ label, value, color }) => (
              <div key={label} className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.025)" }}>
                <p className="text-[9px] font-black tracking-widests text-slate-600 uppercase mb-1">{label}</p>
                <p className="text-xs font-bold" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>
          {rapport.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {rapport.tags.map(t => (
                <span key={t} className="text-[10px] font-semibold px-2.5 py-1 rounded-full border border-white/8 text-slate-400"
                  style={{ background: "rgba(255,255,255,0.03)" }}>#{t}</span>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 px-6 py-4 border-t border-white/8">
          <button onClick={onClose} className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">Fermer</button>
          <div className="flex-1" />
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-all text-sm font-bold"><Printer size={14}/> Imprimer</button>
          <button onClick={onDownload}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black text-white transition-all hover:scale-[1.02]"
            style={{ background: "linear-gradient(135deg,#34d399,#059669)", boxShadow: "0 4px 16px rgba(52,211,153,0.3)" }}>
            <Download size={14}/> Télécharger
          </button>
        </div>
      </div>
    </div>
  );
}



// ─── DOCTOR AVATAR / NAME (topbar, reads store) ──────────────────────────────
function DoctorAvatar({ size = 7 }: { size?: number }) {
  const { profile } = useMedicalStore();
  const initials = `${profile.prenom.replace(/^(Dr\.|Pr\.|M\.|Mme\.)\s*/i,"")[0]??""}${profile.nom[0]??""}`.toUpperCase()||"MN";
  const dim = `w-${size} h-${size}`;
  return profile.avatar
    ? <img src={profile.avatar} alt="" className={`${dim} rounded-lg object-cover border border-white/10 flex-shrink-0`} />
    : <div className={`${dim} rounded-lg flex items-center justify-center text-[10px] font-black text-white flex-shrink-0`}
        style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)" }}>{initials}</div>;
}
function DoctorName() {
  const { profile } = useMedicalStore();
  const nomComplet = `${profile.prenom} ${profile.nom}`.trim();
  return <span className="text-xs font-bold text-slate-300 max-w-[130px] truncate hidden sm:block">{nomComplet}</span>;
}

// ─── DOCTOR CARD (reads from store) ──────────────────────────────────────────
function DoctorCard({ collapsed }: { collapsed: boolean }) {
  const { profile } = useMedicalStore();
  const initials = `${profile.prenom.replace(/^(Dr\.|Pr\.|M\.|Mme\.)\s*/i, "")[0] ?? ""}${profile.nom[0] ?? ""}`.toUpperCase() || "MN";
  const nomComplet = `${profile.prenom} ${profile.nom}`.trim();
  if (collapsed) return null;
  return (
    <div className="mx-3 mt-4 mb-2 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 border border-white/8"
      style={{ background: "rgba(255,255,255,0.03)" }}>
      {profile.avatar ? (
        <img src={profile.avatar} alt="" className="w-8 h-8 rounded-xl object-cover border border-white/10 flex-shrink-0" />
      ) : (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-[10px] font-black text-white flex-shrink-0">
          {initials}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-white text-[11px] font-bold truncate">{nomComplet}</p>
        <p className="text-slate-600 text-[9px] truncate">{profile.specialite.split("/")[0].trim()}</p>
      </div>
      <div className="ml-auto w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ collapsed, setCollapsed }: { collapsed: boolean; setCollapsed: (v: boolean) => void }) {
  const nav: { id: NavSection; label: string; icon: React.ReactNode; badge?: number; href: string }[] = [
    // ✅ FIX: "Tableau de bord" uses Link → navigates correctly
    { id: "dashboard",    label: "Tableau de bord",  icon: <BarChart3 size={17}/>,                   href: "/medical/dashboard" },
    { id: "surveillance", label: "Surveillance",      icon: <Activity size={17}/>,       badge: 3,   href: "/medical/surveillance" },
    { id: "districts",   label: "Par district",       icon: <MapPin size={17}/>,                     href: "/medical/districts"  },
    { id: "rapports",    label: "Rapports",            icon: <FileText size={17}/>,                   href: "/medical/rapports"  },
    { id: "alertes",     label: "Alertes",             icon: <AlertTriangle size={17}/>,  badge: 3,   href: "/medical/alertes" },
    { id: "patients",    label: "Patients",            icon: <Users size={17}/>,                      href: "/medical/patients"  },
    { id: "parametres",    label: "Paramètres",          icon: <Settings size={17}/>,                   href: "/medical/parametres" },
  ];
  const isActive = (id: NavSection) => id === "rapports";

  return (
    <aside className={`flex-shrink-0 flex flex-col transition-all duration-300 border-r border-white/6 ${collapsed ? "w-[72px]" : "w-60"}`}
      style={{ background: "linear-gradient(180deg,#0a1628 0%,#060f1e 100%)" }}>

      <div className={`flex items-center gap-3 h-14 border-b border-white/6 flex-shrink-0 ${collapsed ? "justify-center" : "px-5"}`}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0">
          <Shield size={15} className="text-white" />
        </div>
        {!collapsed && <div><p className="text-white font-black text-xs tracking-[0.15em] uppercase">KANDA PALU</p><p className="text-emerald-400/60 text-[9px] tracking-widest uppercase mt-0.5">Surveillance Méd.</p></div>}
      </div>

      {!collapsed && <DoctorCard collapsed={collapsed} />}

      <nav className="flex-1 px-2 pt-2 space-y-0.5 overflow-y-auto">
        {nav.map(({ id, label, icon, badge, href }) => {
          const active = isActive(id);
          return (
            // ✅ Every nav item is a real <Link> — clicking "Tableau de bord" navigates correctly
            <Link key={id} href={href}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative group
                ${collapsed ? "justify-center" : ""}
                ${active ? "text-white" : "text-slate-500 hover:text-slate-200 hover:bg-white/5"}`}
              style={active ? { background: "rgba(52,211,153,0.12)" } : {}}>
              {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-emerald-400" />}
              <span style={{ color: active ? "#34d399" : undefined }}>{icon}</span>
              {!collapsed && (
                <>
                  <span className="flex-1 text-xs font-semibold text-left">{label}</span>
                  {badge && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-red-500 text-white">{badge}</span>}
                </>
              )}
              {collapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 border border-white/10 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-xl z-50">{label}</div>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-2 pb-4 space-y-1 border-t border-white/6 pt-3">
        <button onClick={() => setCollapsed(!collapsed)}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-600 hover:text-slate-300 hover:bg-white/5 transition text-xs font-medium ${collapsed ? "justify-center" : ""}`}>
          <ChevronLeft size={15} className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} />
          {!collapsed && <span>Réduire</span>}
        </button>
        <Link href="/medical/deconnexion"
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/60 hover:text-red-300 hover:bg-red-500/8 transition text-xs font-semibold ${collapsed ? "justify-center" : ""}`}>
          <LogOut size={15} />{!collapsed && <span>Déconnexion</span>}
        </Link>
      </div>
    </aside>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function RapportsPage() {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [rapports, setRapports] = useState<Rapport[]>(initRapports);
  const [execTasks, setExecTasks] = useState<ExecTask[]>(initExecTasks);
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [filterStatut, setFilterStatut] = useState<RapportStatut | "tous">("tous");
  const [filterCat, setFilterCat] = useState<RapportCategorie | "tous">("tous");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [selectedRapport, setSelectedRapport] = useState<Rapport | null>(null);
  const [showGenerate, setShowGenerate] = useState(false); // ✅ modal state
  const [successMsg, setSuccessMsg] = useState("");
  const perPage = 6;

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const showSuccess = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(""), 3000); };

  const handleDownload = (r: Rapport) => {
    // ✅ Génère un vrai fichier HTML qui s'ouvre proprement dans le navigateur
    const statusColors: Record<string, string> = {
      finalise: "#16a34a", verifie: "#2563eb", archive: "#475569",
      interne: "#9333ea", brouillon: "#ca8a04",
    };
    const statusLabels: Record<string, string> = {
      finalise: "Finalisé", verifie: "Vérifié", archive: "Archivé",
      interne: "Interne", brouillon: "Brouillon",
    };
    const catLabels: Record<string, string> = {
      surveillance: "Surveillance", sante_env: "Santé Environnementale",
      immunisation: "Immunisation", previsions: "Prévisions", terrain: "Terrain",
    };
    const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"/>
<title>${r.titre} — KANDA PALU</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f8fafc;color:#111;padding:0;font-size:13px;line-height:1.6}
  .cover{background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#fff;padding:48px 40px 36px;min-height:180px}
  .cover-brand{font-size:11px;font-weight:900;letter-spacing:0.2em;color:#34d399;text-transform:uppercase;margin-bottom:8px}
  .cover-title{font-size:26px;font-weight:900;line-height:1.2;margin-bottom:8px}
  .cover-sub{font-size:13px;color:#94a3b8;margin-bottom:16px}
  .cover-meta{display:flex;gap:20px;flex-wrap:wrap;margin-top:20px}
  .cover-badge{background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);border-radius:99px;padding:4px 14px;font-size:11px;font-weight:700}
  .body{padding:32px 40px;max-width:800px;margin:0 auto}
  h2{font-size:16px;font-weight:800;color:#1e3a5f;margin:28px 0 10px;padding-bottom:6px;border-bottom:2px solid #e2e8f0}
  .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
  .info-box{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;border-left:4px solid #0ea5e9}
  .info-label{font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;color:#94a3b8;margin-bottom:4px}
  .info-value{font-size:14px;font-weight:700;color:#0f172a}
  .description-box{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:16px 20px;margin:12px 0;line-height:1.7;color:#334155}
  .tags-row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
  .tag{background:#f1f5f9;border:1px solid #e2e8f0;border-radius:99px;padding:3px 12px;font-size:11px;font-weight:600;color:#475569}
  .footer{margin-top:40px;padding:20px 40px;background:#f1f5f9;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:10px;color:#94a3b8}
  .stat-badge{display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:99px;font-size:11px;font-weight:800;border:1px solid currentColor}
</style></head><body>
  <div class="cover">
    <div class="cover-brand">KANDA PALU · Épidémiologie</div>
    <div class="cover-title">${r.titre}</div>
    <div class="cover-sub">${catLabels[r.categorie] ?? r.categorie}</div>
    <div class="cover-meta">
      <span class="cover-badge">📅 ${r.dateGeneration}</span>
      <span class="cover-badge">👤 ${r.auteur}</span>
      <span class="cover-badge">📁 ${r.type.toUpperCase()} · ${r.taille}</span>
      <span class="cover-badge" style="color:${statusColors[r.statut] ?? '#fff'}">${statusLabels[r.statut] ?? r.statut}</span>
    </div>
  </div>
  <div class="body">
    <h2>Informations du rapport</h2>
    <div class="info-grid">
      <div class="info-box"><div class="info-label">Identifiant</div><div class="info-value">${r.id}</div></div>
      <div class="info-box"><div class="info-label">Catégorie</div><div class="info-value">${catLabels[r.categorie] ?? r.categorie}</div></div>
      <div class="info-box"><div class="info-label">Auteur responsable</div><div class="info-value">${r.auteur}</div></div>
      <div class="info-box"><div class="info-label">Date de génération</div><div class="info-value">${r.dateGeneration}</div></div>
      <div class="info-box"><div class="info-label">Format & Taille</div><div class="info-value">${r.type.toUpperCase()} · ${r.taille}</div></div>
      <div class="info-box"><div class="info-label">Lectures</div><div class="info-value">${r.vues} lectures${r.note ? ` · ⭐ ${r.note}/5` : ""}</div></div>
    </div>
    <h2>Description & Contenu</h2>
    <div class="description-box">${r.description}</div>
    <h2>Tags et mots-clés</h2>
    <div class="tags-row">${r.tags.map(t => `<span class="tag">#${t}</span>`).join("")}</div>
    <h2>Statut de validation</h2>
    <span class="stat-badge" style="color:${statusColors[r.statut] ?? '#475569'}">${statusLabels[r.statut] ?? r.statut}</span>
  </div>
  <div class="footer">
    <span>KANDA PALU — Système de Surveillance Épidémiologique · ${r.id}</span>
    <span>Téléchargé le ${new Date().toLocaleDateString("fr-FR", { dateStyle: "full" })}</span>
  </div>
</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `KANDA_PALU_${r.id}_${r.titre.replace(/[^a-z0-9]/gi,"_").slice(0,40)}.html`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    showSuccess(`"${r.titre}" téléchargé — ouvrez le fichier .html dans votre navigateur`);
  };

  const handleSaveNew = (r: Rapport) => {
    setRapports(prev => [r, ...prev]);
    showSuccess(`Rapport "${r.titre}" généré et ajouté avec succès !`);
  };

  const filtered = rapports
    .filter(r => {
      const matchQ = !query || r.titre.toLowerCase().includes(query.toLowerCase()) || r.auteur.toLowerCase().includes(query.toLowerCase()) || r.tags.some(t => t.toLowerCase().includes(query.toLowerCase()));
      const matchS = filterStatut === "tous" || r.statut === filterStatut;
      const matchC = filterCat === "tous" || r.categorie === filterCat;
      return matchQ && matchS && matchC;
    })
    .sort((a, b) => sortDir === "desc" ? b.vues - a.vues : a.vues - b.vues);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="h-screen flex overflow-hidden"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 45%,#040d1a 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] rounded-full opacity-[0.04] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)", animationDuration: "9s" }} />
        <div className="absolute inset-0 opacity-[0.015]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }} />
      </div>

      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">

        {/* TOP BAR */}
        <header className="flex-shrink-0 h-14 border-b border-white/6 flex items-center justify-between px-6"
          style={{ background: "rgba(2,11,24,0.88)", backdropFilter: "blur(20px)" }}>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/medical/dashboard" className="hover:text-slate-300 transition-colors font-medium">Tableau de bord</Link>
            <ChevronRight size={11} />
            <span className="text-emerald-400 font-bold">Rapports</span>
          </div>
          <div className="flex items-center gap-3">
            {successMsg && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-400/20 bg-emerald-400/8 text-emerald-400 text-xs font-bold animate-pulse">
                <CheckCircle size={12}/> {successMsg}
              </div>
            )}
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(12px)", transition: "all .5s ease" }}>
          <div className="px-6 py-6 max-w-6xl space-y-6">

            {/* Hero */}
            <div className="flex items-end justify-between flex-wrap gap-4">
              <div>
                <p className="text-[10px] font-black tracking-[0.2em] text-emerald-400/70 uppercase mb-1">Médical · Zone Métropolitaine</p>
                <h1 className="text-4xl font-black text-white leading-tight tracking-tight">
                  Rapports<br/>
                  <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">Épidémiologiques</span>
                </h1>
                <p className="text-slate-400 text-sm mt-2 max-w-md leading-relaxed">
                  Examinez et gérez les données d'analyse générées et les sorties du système.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-white/10 text-slate-300 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all text-sm font-bold">
                  <Filter size={15}/> Filtrer
                </button>
                {/* ✅ FIX: "Générer nouveau" opens GenerateReportModal */}
                <button
                  onClick={() => setShowGenerate(true)}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-black text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 4px 20px rgba(14,165,233,0.3)" }}>
                  <Plus size={15}/> Générer nouveau
                </button>
              </div>
            </div>

            {/* Exec tasks */}
            {execTasks.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <RefreshCw size={13} className="text-emerald-400 animate-spin" style={{ animationDuration: "3s" }} />
                    <h2 className="text-sm font-black text-white">Exécution en attente</h2>
                  </div>
                  <span className="text-[10px] font-black text-sky-400 bg-sky-400/10 border border-sky-400/20 rounded-full px-2.5 py-1">
                    {execTasks.length} ACTIFS
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {execTasks.map(t => (
                    <ExecCard key={t.id} task={t} onCancel={id => setExecTasks(p => p.filter(x => x.id !== id))} />
                  ))}
                </div>
              </div>
            )}

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="h-px flex-1" style={{ background: "rgba(255,255,255,0.06)" }} />
              <div className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span className="text-xs font-black text-emerald-400 uppercase tracking-wide">Archive générée</span>
              </div>
              <div className="h-px flex-1" style={{ background: "rgba(255,255,255,0.06)" }} />
            </div>

            {/* Search + filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}
                  placeholder="Rechercher par titre, auteur ou tag…"
                  className="w-full rounded-2xl border border-white/8 pl-11 pr-4 py-3.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-400/40 transition-all"
                  style={{ background: "rgba(255,255,255,0.04)" }} />
                {query && <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300"><X size={14}/></button>}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {(["tous","finalise","verifie","archive","interne","brouillon"] as const).map(s => {
                  const cfg = s === "tous" ? null : statutConfig[s];
                  return (
                    <button key={s} onClick={() => { setFilterStatut(s); setPage(1); }}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-all ${filterStatut === s ? "text-white shadow-md" : "border border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}
                      style={filterStatut === s ? { background: cfg?.color ?? "#38bdf8", boxShadow: `0 2px 10px ${(cfg?.color ?? "#38bdf8")}40` } : {}}>
                      {s === "tous" ? "Tous" : cfg?.label}
                    </button>
                  );
                })}
                <div className="ml-auto flex items-center gap-2">
                  <button onClick={() => setSortDir(d => d === "desc" ? "asc" : "desc")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/8 text-slate-500 hover:text-slate-300 text-[11px] font-bold bg-white/[0.02]">
                    {sortDir === "desc" ? <SortDesc size={12}/> : <SortAsc size={12}/>}
                    {sortDir === "desc" ? "Plus vus" : "Moins vus"}
                  </button>
                  <button onClick={() => setViewMode(v => v === "grid" ? "list" : "grid")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/8 text-slate-500 hover:text-slate-300 text-[11px] font-bold bg-white/[0.02]">
                    {viewMode === "grid" ? <List size={12}/> : <LayoutGrid size={12}/>}
                    {viewMode === "grid" ? "Liste" : "Grille"}
                  </button>
                </div>
              </div>
            </div>

            {/* Reports */}
            {paginated.length === 0 ? (
              <div className="flex flex-col items-center py-20 text-center">
                <div className="w-16 h-16 rounded-2xl border border-white/8 flex items-center justify-center mb-4">
                  <Search size={24} className="text-slate-700" />
                </div>
                <p className="text-white font-bold text-lg mb-1">Aucun rapport trouvé</p>
                <p className="text-slate-500 text-sm">Modifiez vos filtres ou générez un nouveau rapport.</p>
                <button onClick={() => { setQuery(""); setFilterStatut("tous"); setFilterCat("tous"); }}
                  className="mt-4 text-sky-400 text-sm font-bold border border-sky-400/20 rounded-full px-4 py-1.5 hover:text-sky-300 transition-colors">
                  Réinitialiser
                </button>
              </div>
            ) : viewMode === "list" ? (
              <div className="space-y-2">
                {paginated.map((r, i) => (
                  <RapportRow key={r.id} rapport={r} index={i}
                    onView={() => setSelectedRapport(r)}
                    onDownload={() => handleDownload(r)} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginated.map((r, i) => {
                  const tc = typeConfig[r.type];
                  const cc = categorieConfig[r.categorie];
                  const sc = statutConfig[r.statut];
                  return (
                    <div key={r.id} onClick={() => setSelectedRapport(r)}
                      className="relative group rounded-2xl border border-white/6 overflow-hidden p-5 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-white/12"
                      style={{ background: "rgba(255,255,255,0.025)", animation: `fadeInCard .5s ease ${i * 0.06}s both` }}>
                      <div className="absolute top-0 left-0 right-0 h-0.5"
                        style={{ background: `linear-gradient(90deg,${cc.color},transparent)` }} />
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: tc.bg, border: `1px solid ${tc.color}25` }}>
                          <FileText size={16} style={{ color: tc.color }} />
                        </div>
                        <div>
                          <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 w-fit"
                            style={{ color: cc.color, background: `${cc.color}12` }}>{cc.icon}{cc.label}</span>
                        </div>
                      </div>
                      <h3 className="text-sm font-bold text-white mb-1.5 line-clamp-2 group-hover:text-sky-200 transition-colors leading-snug">{r.titre}</h3>
                      <p className="text-[11px] text-slate-500 mb-3 line-clamp-2">{r.description}</p>
                      <div className="flex items-center justify-between pt-3 border-t border-white/5">
                        <span className="text-[10px] text-slate-500">{r.dateGeneration}</span>
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
                          style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 pb-4">
                <p className="text-[11px] text-slate-500">
                  <span className="text-white font-bold">{paginated.length}</span> sur <span className="text-white font-bold">{filtered.length}</span> rapports
                </p>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                    <ChevronLeft size={14}/>
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${p === page ? "text-white" : "text-slate-500 hover:text-slate-300 border border-white/8"}`}
                      style={p === page ? { background: "linear-gradient(135deg,#0ea5e9,#2563eb)" } : {}}>
                      {p}
                    </button>
                  ))}
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                    className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                    <ChevronRight size={14}/>
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ── MODALS ── */}
      {showGenerate && <GenerateReportModal onClose={() => setShowGenerate(false)} onSave={handleSaveNew} />}
      {selectedRapport && (
        <DetailModal rapport={selectedRapport} onClose={() => setSelectedRapport(null)}
          onDownload={() => { handleDownload(selectedRapport); setSelectedRapport(null); }} />
      )}

      <style>{`
        @keyframes modalIn    { from{opacity:0;transform:scale(0.95) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes menuIn     { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        @keyframes fadeInCard { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}