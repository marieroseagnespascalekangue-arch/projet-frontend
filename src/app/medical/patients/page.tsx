"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Users, BarChart3, Activity, AlertTriangle, FileText,
  MapPin, Settings, LogOut, Shield, ChevronLeft,
  ChevronRight, Search, Plus, Filter, Download,
  Eye, Edit3, MoreHorizontal, X, Save, ArrowLeft,
  CheckCircle, Clock, Phone, Mail, Star, Heart,
  Thermometer, Droplets, Calendar, User, Bell,
  TrendingUp, TrendingDown, Minus, Archive,
  Printer, Copy, Trash2, FlaskConical, Pill,
  ArrowUpRight, SortAsc, SortDesc, LayoutGrid,
  List as ListIcon, RefreshCw, Stethoscope,
  AlertCircle, ChevronDown, Zap, Radio,
} from "lucide-react";
import { useMedicalStore } from "@/store/medicalStore";
import NotificationBell from "@/components/medical/NotificationBell";
import { useSignalementStore, type SignalementCitoyen } from "@/store/signalementStore";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type NavSection = "dashboard"|"surveillance"|"rapports"|"districts"|"alertes"|"patients"|"parametres";
type PatientStatut = "critique"|"stable"|"ameliore"|"sorti";
type PatientSexe   = "M" | "F";

interface Consultation {
  date: string; motif: string; medecin: string; note: string;
}
interface Patient {
  id: string; prenom: string; nom: string; age: number;
  sexe: PatientSexe; quartier: string; diagnostic: string;
  statut: PatientStatut; dateAdmission: string; derniere: string;
  tel: string; email: string; dateNaissance: string;
  groupeSanguin: string; allergies: string; antecedents: string;
  traitement: string; poids: string; taille: string;
  tension: string; temperature: string; observations: string;
  medecin: string; consultations: Consultation[]; note: number;
}

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const statutCfg: Record<PatientStatut, { label: string; color: string; bg: string; border: string }> = {
  critique: { label: "Critique",  color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.25)"   },
  stable:   { label: "Stable",    color: "#38bdf8", bg: "rgba(56,189,248,0.1)",  border: "rgba(56,189,248,0.2)"   },
  ameliore: { label: "Amélioré",  color: "#34d399", bg: "rgba(52,211,153,0.1)",  border: "rgba(52,211,153,0.2)"   },
  sorti:    { label: "Sorti",     color: "#64748b", bg: "rgba(100,116,139,0.1)", border: "rgba(100,116,139,0.2)"  },
};
const avatarColors = ["#0ea5e9","#a78bfa","#34d399","#f59e0b","#f472b6","#fb923c","#38bdf8","#ef4444","#10b981","#8b5cf6"];
const diagnosticColors: Record<string, string> = {
  "Paludisme": "#ef4444", "Grippe": "#38bdf8", "Typhoïde": "#f59e0b",
  "Dengue": "#fb923c", "Hépatite A": "#a78bfa", "Anémie sévère": "#f472b6",
  "Diabète + Paludisme": "#ef4444", "Malnutrition aiguë": "#34d399",
};

// ─── INITIAL DATA ─────────────────────────────────────────────────────────────
const initPatients: Patient[] = [
  {
    id: "P001", prenom: "Jean", nom: "Mbarga", age: 34, sexe: "M",
    quartier: "Akwa", diagnostic: "Paludisme", statut: "critique",
    dateAdmission: "Auj. 09h15", derniere: "Auj. 09h15", tel: "+237 677 001 100",
    email: "jean.mbarga@email.cm", dateNaissance: "1990-03-15", groupeSanguin: "O+",
    allergies: "Pénicilline", antecedents: "Hypertension artérielle",
    traitement: "Artémisinine 20mg 2x/j", poids: "72 kg", taille: "175 cm",
    tension: "135/85", temperature: "38.9°C", observations: "Fièvre cyclique depuis 5 jours. Test RDT positif. Surveillance intensive requise.",
    medecin: "Dr. Kotto Biya", note: 4.1,
    consultations: [
      { date: "Auj. 09h15", motif: "Fièvre + frissons", medecin: "Dr. Kotto Biya", note: "RDT positif Plasmodium falciparum. Artémisinine initiée." },
      { date: "Il y a 3j", motif: "Suivi paludisme", medecin: "Dr. Kotto Biya", note: "Amélioration partielle. Continuer traitement." },
    ],
  },
  {
    id: "P002", prenom: "Fatou", nom: "Diallo", age: 28, sexe: "F",
    quartier: "Bonanjo", diagnostic: "Grippe", statut: "stable",
    dateAdmission: "Auj. 10h30", derniere: "Auj. 10h30", tel: "+237 699 002 200",
    email: "fatou.diallo@email.cm", dateNaissance: "1996-07-22", groupeSanguin: "A+",
    allergies: "Aucune", antecedents: "Aucun",
    traitement: "Paracétamol 1g 3x/j", poids: "58 kg", taille: "162 cm",
    tension: "115/75", temperature: "38.2°C", observations: "Toux sèche, congestion nasale. Évolution favorable sous traitement.",
    medecin: "Inf. Aline Ngo", note: 3.8,
    consultations: [
      { date: "Auj. 10h30", motif: "Toux + fièvre légère", medecin: "Inf. Aline Ngo", note: "Grippe saisonnière H3N2. Traitement symptomatique." },
    ],
  },
  {
    id: "P003", prenom: "Paul", nom: "Ekani", age: 52, sexe: "M",
    quartier: "Deido", diagnostic: "Typhoïde", statut: "ameliore",
    dateAdmission: "Il y a 7j", derniere: "Hier 16h", tel: "+237 655 003 300",
    email: "paul.ekani@email.cm", dateNaissance: "1972-11-08", groupeSanguin: "B+",
    allergies: "Sulfamides", antecedents: "Diabète type 2",
    traitement: "Ciprofloxacine 500mg 2x/j", poids: "80 kg", taille: "178 cm",
    tension: "120/80", temperature: "37.1°C", observations: "Amélioration nette après 7 jours d'antibiotiques. Sortie envisagée.",
    medecin: "Dr. Marc Foe", note: 4.5,
    consultations: [
      { date: "Il y a 7j", motif: "Fièvre prolongée + douleurs abdominales", medecin: "Dr. Marc Foe", note: "Hémoculture positive Salmonella typhi. Ciprofloxacine initiée." },
      { date: "Il y a 4j", motif: "Suivi typhoïde", medecin: "Dr. Marc Foe", note: "Amélioration température. Poursuivre antibiotiques." },
      { date: "Hier 16h", motif: "Bilan de sortie", medecin: "Dr. Marc Foe", note: "Excellent rétablissement. Sortie autorisée demain." },
    ],
  },
  {
    id: "P004", prenom: "Aïcha", nom: "Mohamadou", age: 19, sexe: "F",
    quartier: "Bali", diagnostic: "Paludisme", statut: "stable",
    dateAdmission: "Hier 14h20", derniere: "Hier 14h20", tel: "+237 677 004 400",
    email: "aicha.mohamadou@email.cm", dateNaissance: "2005-01-30", groupeSanguin: "AB-",
    allergies: "Aucune", antecedents: "Paludisme x3",
    traitement: "Artemether/Luméfantrine", poids: "52 kg", taille: "158 cm",
    tension: "110/70", temperature: "37.8°C", observations: "3ème épisode paludéen cette année. Bilan hémato requis. Envisager prophylaxie.",
    medecin: "Dr. Kotto Biya", note: 3.9,
    consultations: [
      { date: "Hier 14h20", motif: "Fièvre + frissons récurrents", medecin: "Dr. Kotto Biya", note: "3ème paludisme en 12 mois. RDT positif. Bilan hémato commandé." },
    ],
  },
  {
    id: "P005", prenom: "Clément", nom: "Fouda", age: 45, sexe: "M",
    quartier: "New Bell", diagnostic: "Hépatite A", statut: "critique",
    dateAdmission: "Auj. 08h00", derniere: "Auj. 08h00", tel: "+237 699 005 500",
    email: "clement.fouda@email.cm", dateNaissance: "1979-05-12", groupeSanguin: "O-",
    allergies: "Aspirine", antecedents: "Alcoolisme chronique",
    traitement: "Repos + hydratation IV", poids: "68 kg", taille: "170 cm",
    tension: "100/65", temperature: "39.4°C", observations: "Ictère prononcé. Enzymes hépatiques très élevées. Surveillance toutes les 2h.",
    medecin: "Inf. Rose Seme", note: 4.2,
    consultations: [
      { date: "Auj. 08h00", motif: "Jaunisse + fatigue extrême", medecin: "Inf. Rose Seme", note: "Hépatite A confirmée. ALAT 12x normale. Hospitalisation urgente." },
    ],
  },
  {
    id: "P006", prenom: "Rose", nom: "Tchamba", age: 31, sexe: "F",
    quartier: "Makepe", diagnostic: "Malnutrition aiguë", statut: "ameliore",
    dateAdmission: "Il y a 10j", derniere: "Il y a 2j", tel: "+237 655 006 600",
    email: "rose.tchamba@email.cm", dateNaissance: "1993-09-20", groupeSanguin: "A-",
    allergies: "Latex", antecedents: "Post-partum 2 mois",
    traitement: "Plumpy'Nut + suppléments", poids: "44 kg", taille: "160 cm",
    tension: "105/68", temperature: "36.8°C", observations: "Prise en charge nutritionnelle intensive. Prise de poids de 1.2 kg en 10 jours.",
    medecin: "Dr. Paul Nkeng", note: 4.7,
    consultations: [
      { date: "Il y a 10j", motif: "Perte de poids sévère", medecin: "Dr. Paul Nkeng", note: "Malnutrition aiguë sévère (MAM). Protocole ATPE initié." },
      { date: "Il y a 5j", motif: "Suivi nutritionnel", medecin: "Dr. Paul Nkeng", note: "+600g. Bonne tolérance Plumpy'Nut." },
      { date: "Il y a 2j", motif: "Contrôle poids", medecin: "Dr. Paul Nkeng", note: "+1.2 kg total. Évolution favorable." },
    ],
  },
  {
    id: "P007", prenom: "Ibrahim", nom: "Hamidou", age: 67, sexe: "M",
    quartier: "Ndokoti", diagnostic: "Diabète + Paludisme", statut: "critique",
    dateAdmission: "Auj. 11h45", derniere: "Auj. 11h45", tel: "+237 677 007 700",
    email: "ibrahim.hamidou@email.cm", dateNaissance: "1957-02-14", groupeSanguin: "B-",
    allergies: "Métformine (intolérance)", antecedents: "Diabète T2, HTA, IRCT légère",
    traitement: "Insuline + Artésunate IV", poids: "65 kg", taille: "168 cm",
    tension: "145/90", temperature: "39.2°C", observations: "Cas complexe. Surveillance rapprochée glycémie + parasitémie. Consulter endocrinologue.",
    medecin: "Dr. Marc Foe", note: 3.6,
    consultations: [
      { date: "Auj. 11h45", motif: "Hyperglycémie + fièvre", medecin: "Dr. Marc Foe", note: "Glycémie 4.2 g/L. Paludisme co-infection. Prise en charge multidisciplinaire." },
    ],
  },
  {
    id: "P008", prenom: "Nadia", nom: "Essomba", age: 23, sexe: "F",
    quartier: "Bepanda", diagnostic: "Anémie sévère", statut: "stable",
    dateAdmission: "Hier 09h30", derniere: "Hier 09h30", tel: "+237 699 008 800",
    email: "nadia.essomba@email.cm", dateNaissance: "2001-12-05", groupeSanguin: "O+",
    allergies: "Aucune", antecedents: "Ménorragies",
    traitement: "Fer + Acide folique", poids: "48 kg", taille: "155 cm",
    tension: "108/72", temperature: "36.9°C", observations: "Hémoglobine à 7.2 g/dL. Transfusion possible si pas d'amélioration à 48h.",
    medecin: "Inf. Aline Ngo", note: 4.4,
    consultations: [
      { date: "Hier 09h30", motif: "Fatigue + pâleur extrême", medecin: "Inf. Aline Ngo", note: "Hb 7.2 g/dL. Fer sérique effondré. Supplémentation IV initiée." },
    ],
  },
];

// ─── HOOKS ────────────────────────────────────────────────────────────────────
function useInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: 0.05 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return { ref, inView: v };
}

// ─── FIELD ────────────────────────────────────────────────────────────────────
const inputCls = "w-full bg-white/[0.04] border border-white/8 focus:border-sky-400/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-all";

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

// ─── AVATAR ───────────────────────────────────────────────────────────────────
function PatientAvatar({ patient, size = "md" }: { patient: Patient; size?: "sm" | "md" | "lg" }) {
  const idx = parseInt(patient.id.replace("P","")) % avatarColors.length;
  const color = avatarColors[idx];
  const initials = `${patient.prenom[0]}${patient.nom[0]}`.toUpperCase();
  const dim = size === "sm" ? "w-8 h-8 text-[10px]" : size === "lg" ? "w-16 h-16 text-xl" : "w-10 h-10 text-xs";
  const radius = size === "sm" ? "rounded-lg" : size === "lg" ? "rounded-2xl" : "rounded-xl";
  return (
    <div className={`${dim} ${radius} flex items-center justify-center font-black text-white flex-shrink-0`}
      style={{ background: `linear-gradient(135deg,${color},${color}88)` }}>
      {initials}
    </div>
  );
}

// ─── NEW / EDIT PATIENT MODAL ─────────────────────────────────────────────────
function PatientFormModal({ initial, onClose, onSave }: {
  initial?: Patient; onClose: () => void; onSave: (p: Patient) => void;
}) {
  const isEdit = !!initial;
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    prenom: initial?.prenom ?? "", nom: initial?.nom ?? "",
    dateNaissance: initial?.dateNaissance ?? "", sexe: initial?.sexe ?? "" as PatientSexe | "",
    tel: initial?.tel ?? "", email: initial?.email ?? "",
    quartier: initial?.quartier ?? "", groupeSanguin: initial?.groupeSanguin ?? "",
    diagnostic: initial?.diagnostic ?? "", statut: initial?.statut ?? "stable" as PatientStatut,
    traitement: initial?.traitement ?? "", allergies: initial?.allergies ?? "",
    antecedents: initial?.antecedents ?? "",
    tension: initial?.tension ?? "", temperature: initial?.temperature ?? "",
    poids: initial?.poids ?? "", taille: initial?.taille ?? "",
    observations: initial?.observations ?? "", medecin: initial?.medecin ?? "Dr. Marie Nguesso",
  });
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  const steps = ["Identité", "Médical", "Clinique"];
  const canNext1 = form.prenom.trim() !== "" && form.nom.trim() !== "" && form.tel.trim() !== "";
  const canNext2 = form.diagnostic.trim() !== "";

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 1400));
    const age = form.dateNaissance ? Math.floor((Date.now() - new Date(form.dateNaissance).getTime()) / (365.25*24*3600*1000)) : (initial?.age ?? 0);
    const saved: Patient = {
      ...(initial ?? { consultations: [], note: 4.0 }),
      id: initial?.id ?? `P${String(Date.now()).slice(-4)}`,
      prenom: form.prenom, nom: form.nom, age,
      sexe: form.sexe as PatientSexe,
      quartier: form.quartier, diagnostic: form.diagnostic,
      statut: form.statut, dateAdmission: initial?.dateAdmission ?? "À l'instant",
      derniere: "À l'instant", tel: form.tel, email: form.email,
      dateNaissance: form.dateNaissance, groupeSanguin: form.groupeSanguin,
      allergies: form.allergies || "Aucune",
      antecedents: form.antecedents || "Aucun",
      traitement: form.traitement, poids: form.poids, taille: form.taille,
      tension: form.tension, temperature: form.temperature,
      observations: form.observations, medecin: form.medecin,
    };
    onSave(saved);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-white/10 shadow-2xl"
        style={{ background: "linear-gradient(145deg,rgba(8,18,35,0.99),rgba(5,12,25,0.99))", backdropFilter: "blur(32px)", boxShadow: "0 40px 100px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)", animation: "modalIn .25s cubic-bezier(.22,1,.36,1)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(56,189,248,0.12)", border: "1px solid rgba(56,189,248,0.25)" }}>
              {isEdit ? <Edit3 size={18} className="text-sky-400" /> : <User size={18} className="text-sky-400" />}
            </div>
            <div>
              <p className="text-base font-black text-white">{isEdit ? `Modifier — ${initial!.prenom} ${initial!.nom}` : "Nouveau patient"}</p>
              <p className="text-[11px] text-slate-500">Étape {step}/{steps.length} — {steps[step-1]}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:bg-white/8 transition-all"><X size={16}/></button>
        </div>

        {/* Step dots */}
        <div className="px-6 pt-5 pb-2 flex items-center">
          {steps.map((label, i) => {
            const idx = i + 1; const done = step > idx; const active = step === idx;
            return (
              <div key={label} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all ${done ? "bg-sky-400 text-white" : active ? "border-2 border-sky-400 text-sky-400 bg-sky-400/8" : "border border-white/15 text-slate-600"}`}>
                    {done ? <CheckCircle size={13}/> : idx}
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wide whitespace-nowrap ${active ? "text-sky-400" : done ? "text-sky-500/60" : "text-slate-600"}`}>{label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className="flex-1 h-0.5 mx-2 mb-4 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <div className={`h-full rounded-full bg-sky-400 transition-all duration-500 ${done ? "w-full" : "w-0"}`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="px-6 py-4 space-y-4">
          {/* STEP 1 — Identité */}
          {step === 1 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Prénom" required><input value={form.prenom} onChange={e => set("prenom")(e.target.value)} placeholder="Jean" className={inputCls}/></Field>
                <Field label="Nom de famille" required><input value={form.nom} onChange={e => set("nom")(e.target.value)} placeholder="Mbarga" className={inputCls}/></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Date de naissance" required>
                  <input type="date" value={form.dateNaissance} onChange={e => set("dateNaissance")(e.target.value)} className={inputCls}/>
                </Field>
                <Field label="Sexe" required>
                  <select value={form.sexe} onChange={e => set("sexe")(e.target.value)} className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="">Sélectionner…</option>
                    <option value="M" className="bg-slate-900">Masculin</option>
                    <option value="F" className="bg-slate-900">Féminin</option>
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Téléphone" required><input value={form.tel} onChange={e => set("tel")(e.target.value)} placeholder="+237 6XX XXX XXX" className={inputCls}/></Field>
                <Field label="Email"><input type="email" value={form.email} onChange={e => set("email")(e.target.value)} placeholder="patient@email.cm" className={inputCls}/></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Quartier / Zone">
                  <select value={form.quartier} onChange={e => set("quartier")(e.target.value)} className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="">Sélectionner…</option>
                    {["Akwa","Bonanjo","Bali","Deido","Ndokoti","Makepe","New Bell","Bepanda","Logpom","Bonassama","Cité des Palmiers"].map(q => <option key={q} value={q} className="bg-slate-900">{q}</option>)}
                  </select>
                </Field>
                <Field label="Groupe sanguin">
                  <select value={form.groupeSanguin} onChange={e => set("groupeSanguin")(e.target.value)} className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="">Sélectionner…</option>
                    {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(g => <option key={g} value={g} className="bg-slate-900">{g}</option>)}
                  </select>
                </Field>
              </div>
            </>
          )}

          {/* STEP 2 — Médical */}
          {step === 2 && (
            <>
              <Field label="Diagnostic principal" required>
                <input value={form.diagnostic} onChange={e => set("diagnostic")(e.target.value)} placeholder="Ex : Paludisme P. falciparum" className={inputCls}/>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Statut clinique">
                  <select value={form.statut} onChange={e => set("statut")(e.target.value)} className={inputCls} style={{ colorScheme: "dark" }}>
                    {Object.entries(statutCfg).map(([k, v]) => <option key={k} value={k} className="bg-slate-900">{v.label}</option>)}
                  </select>
                </Field>
                <Field label="Médecin responsable">
                  <input value={form.medecin} onChange={e => set("medecin")(e.target.value)} placeholder="Dr. Marie Nguesso" className={inputCls}/>
                </Field>
              </div>
              <Field label="Traitement prescrit">
                <textarea value={form.traitement} onChange={e => set("traitement")(e.target.value)} rows={2} placeholder="Ex : Artemether 20mg, 2x/j pendant 3 jours" className={`${inputCls} resize-none`}/>
              </Field>
              <Field label="Allergies connues">
                <input value={form.allergies} onChange={e => set("allergies")(e.target.value)} placeholder="Pénicilline, Aspirine… ou Aucune" className={inputCls}/>
              </Field>
              <Field label="Antécédents médicaux">
                <textarea value={form.antecedents} onChange={e => set("antecedents")(e.target.value)} rows={2} placeholder="Diabète, HTA, chirurgies…" className={`${inputCls} resize-none`}/>
              </Field>
            </>
          )}

          {/* STEP 3 — Clinique */}
          {step === 3 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Poids"><input value={form.poids} onChange={e => set("poids")(e.target.value)} placeholder="Ex : 70 kg" className={inputCls}/></Field>
                <Field label="Taille"><input value={form.taille} onChange={e => set("taille")(e.target.value)} placeholder="Ex : 175 cm" className={inputCls}/></Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Tension artérielle"><input value={form.tension} onChange={e => set("tension")(e.target.value)} placeholder="Ex : 120/80 mmHg" className={inputCls}/></Field>
                <Field label="Température"><input value={form.temperature} onChange={e => set("temperature")(e.target.value)} placeholder="Ex : 38.5°C" className={inputCls}/></Field>
              </div>
              <Field label="Observations cliniques" required>
                <textarea value={form.observations} onChange={e => set("observations")(e.target.value)} rows={4} placeholder="Décrivez les symptômes, l'évolution, les examens effectués…" className={`${inputCls} resize-none`}/>
              </Field>
              {/* Recap preview */}
              <div className="rounded-2xl border border-sky-400/15 p-4" style={{ background: "rgba(56,189,248,0.04)" }}>
                <p className="text-[10px] font-black text-sky-400 uppercase tracking-widets mb-3">Récapitulatif</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { l: "Patient",    v: `${form.prenom} ${form.nom}`              },
                    { l: "Diagnostic", v: form.diagnostic || "—"                    },
                    { l: "Statut",     v: statutCfg[form.statut]?.label ?? form.statut },
                    { l: "Quartier",   v: form.quartier || "—"                       },
                    { l: "Médecin",    v: form.medecin                               },
                    { l: "Tension",    v: form.tension || "—"                        },
                  ].map(({ l, v }) => (
                    <div key={l} className="rounded-xl p-2.5 border border-white/5" style={{ background: "rgba(255,255,255,0.03)" }}>
                      <p className="text-[9px] font-black text-slate-600 uppercase mb-0.5">{l}</p>
                      <p className="text-xs font-bold text-slate-200 truncate">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {saving && (
            <div className="flex flex-col items-center py-8 gap-3">
              <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-2 border-white/5"/>
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-sky-400 animate-spin"/>
                <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-blue-400 animate-spin" style={{ animationDuration: "0.8s", animationDirection: "reverse" }}/>
                <User size={14} className="absolute inset-0 m-auto text-sky-400"/>
              </div>
              <p className="text-white font-bold text-sm">{isEdit ? "Mise à jour…" : "Enregistrement…"}</p>
            </div>
          )}
        </div>

        {!saving && (
          <div className="flex items-center gap-3 px-6 py-5 border-t border-white/8">
            {step > 1 ? (
              <button onClick={() => setStep(s => s - 1)} className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
                <ArrowLeft size={14}/> Retour
              </button>
            ) : (
              <button onClick={onClose} className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">Annuler</button>
            )}
            <div className="flex-1"/>
            {step < 3 ? (
              <button onClick={() => setStep(s => s + 1)} disabled={step === 1 ? !canNext1 : !canNext2}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 4px 16px rgba(14,165,233,0.3)" }}>
                Continuer →
              </button>
            ) : (
              <button onClick={handleSave} disabled={!form.observations.trim()}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 4px 20px rgba(14,165,233,0.3)" }}>
                <Save size={14}/> {isEdit ? "Sauvegarder" : "Enregistrer"}
              </button>
            )}
          </div>
        )}
      </div>
      <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.95) translateY(12px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>
    </div>
  );
}

// ─── VIEW PATIENT MODAL ───────────────────────────────────────────────────────
function ViewPatientModal({ patient, onClose, onEdit }: { patient: Patient; onClose: () => void; onEdit: () => void }) {
  const sc = statutCfg[patient.statut];
  const dc = diagnosticColors[patient.diagnostic] ?? "#64748b";
  const [activeTab, setActiveTab] = useState<"infos"|"constantes"|"historique"|"rendez-vous">("infos");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentNote, setAppointmentNote] = useState("");
  const [schedulingLoading, setSchedulingLoading] = useState(false);
  const [schedulingError, setSchedulingError] = useState("");
  const [schedulingSuccess, setSchedulingSuccess] = useState("");

  // Get appointment from store if patient id starts with SIG-
  const { signalements, setAppointment, updateStatut: updateSignalementStatut } = useSignalementStore();
  const signalement = signalements.find(s => s.id === patient.id);

  const handleScheduleAppointment = async () => {
    if (!appointmentDate.trim()) {
      setSchedulingError("Veuillez sélectionner une date et heure.");
      return;
    }
    if (!signalement) {
      setSchedulingError("Impossibile de trouver le signalement pour ce patient.");
      return;
    }

    setSchedulingLoading(true);
    setSchedulingError("");
    setSchedulingSuccess("");

    try {
      await setAppointment(patient.id, {
        scheduledAt: appointmentDate,
        note: appointmentNote || undefined,
        scheduledBy: patient.medecin,
      });
      setSchedulingSuccess("Rendez-vous planifié avec succès!");
      setAppointmentDate("");
      setAppointmentNote("");
      setTimeout(() => setSchedulingSuccess(""), 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur lors de la planification du rendez-vous.";
      setSchedulingError(message);
    } finally {
      setSchedulingLoading(false);
    }
  };

  useEffect(() => {
    // Mark signalement as "traite" when doctor views it (hide notification)
    if (patient.id.startsWith("SIG-") && signalement && signalement.statut !== "traite") {
      updateSignalementStatut(patient.id, "traite");
    }
  }, [patient.id, signalement, updateSignalementStatut]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose}/>
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl border border-white/10 shadow-2xl"
        style={{ background: "rgba(5,12,25,0.99)", backdropFilter: "blur(32px)", boxShadow: "0 40px 100px rgba(0,0,0,0.7)", animation: "modalIn .25s ease" }}>

        {/* Header */}
        <div className="px-6 py-5 border-b border-white/8" style={{ background: `${dc}06` }}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-4">
              <PatientAvatar patient={patient} size="lg"/>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full" style={{ color: sc.color, background: sc.bg, border: `1px solid ${sc.border}` }}>{sc.label}</span>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ color: dc, background: `${dc}15` }}>{patient.diagnostic}</span>
                </div>
                <h2 className="text-xl font-black text-white">{patient.prenom} {patient.nom}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{patient.id} · {patient.age} ans · {patient.sexe === "M" ? "Masculin" : "Féminin"} · {patient.quartier}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:bg-white/8 transition-all flex-shrink-0"><X size={15}/></button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-2 mx-4 mt-4 rounded-2xl border border-white/6" style={{ background: "rgba(255,255,255,0.02)" }}>
          {(["infos","constantes","historique","rendez-vous"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === tab ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md" : "text-slate-500 hover:text-slate-300"}`}>
              {tab === "infos" ? "Informations" : tab === "constantes" ? "Constantes" : tab === "historique" ? "Historique" : "Rendez-vous"}
            </button>
          ))}
        </div>

        <div className="px-6 py-4 space-y-4">
          {activeTab === "infos" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { l: "Téléphone",     v: patient.tel,          color: "#34d399" },
                  { l: "Groupe sanguin",v: patient.groupeSanguin, color: "#ef4444" },
                  { l: "Allergies",     v: patient.allergies,     color: "#f59e0b" },
                  { l: "Médecin",       v: patient.medecin,       color: "#38bdf8" },
                  { l: "Admission",     v: patient.dateAdmission, color: "#a78bfa" },
                  { l: "Note",          v: `${patient.note}/5 ⭐`,color: "#facc15" },
                ].map(({ l, v, color }) => (
                  <div key={l} className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.025)" }}>
                    <p className="text-[9px] font-black text-slate-600 uppercase mb-1">{l}</p>
                    <p className="text-xs font-bold leading-snug" style={{ color }}>{v}</p>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-600 uppercase mb-2">Antécédents</p>
                <div className="rounded-xl border border-white/5 p-3 text-xs text-slate-300" style={{ background: "rgba(255,255,255,0.02)" }}>{patient.antecedents}</div>
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-600 uppercase mb-2">Traitement actuel</p>
                <div className="rounded-xl border border-sky-400/15 p-3 text-xs text-slate-300 flex items-start gap-2" style={{ background: "rgba(56,189,248,0.04)" }}>
                  <Pill size={13} className="text-sky-400 flex-shrink-0 mt-0.5"/>
                  {patient.traitement}
                </div>
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-600 uppercase mb-2">Observations</p>
                <div className="rounded-xl border border-violet-400/15 p-3 text-xs text-slate-300 leading-relaxed" style={{ background: "rgba(167,139,250,0.04)" }}>{patient.observations}</div>
              </div>
            </>
          )}

          {activeTab === "constantes" && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { l: "Poids",      v: patient.poids,       icon: <Users size={14}/>,      color: "#38bdf8" },
                { l: "Taille",     v: patient.taille,      icon: <ArrowUpRight size={14}/>,color: "#a78bfa" },
                { l: "Tension",    v: patient.tension,     icon: <Activity size={14}/>,   color: patient.tension.split("/")[0] && parseInt(patient.tension) > 130 ? "#ef4444" : "#34d399" },
                { l: "Température",v: patient.temperature, icon: <Thermometer size={14}/>,color: parseFloat(patient.temperature) > 38 ? "#ef4444" : "#34d399" },
              ].map(({ l, v, icon, color }) => (
                <div key={l} className="rounded-2xl p-4 border border-white/6 text-center"
                  style={{ background: "rgba(255,255,255,0.025)", borderColor: `${color}20` }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2"
                    style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                    <span style={{ color }}>{icon}</span>
                  </div>
                  <p className="text-[9px] font-black text-slate-600 uppercase mb-1">{l}</p>
                  <p className="text-lg font-black" style={{ color }}>{v || "—"}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "historique" && (
            <div className="space-y-3">
              {patient.consultations.length === 0 ? (
                <p className="text-center text-slate-600 py-8 text-sm">Aucune consultation enregistrée.</p>
              ) : patient.consultations.map((c, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: i === 0 ? "#38bdf8" : "#334155" }}/>
                    {i < patient.consultations.length - 1 && <div className="w-px flex-1 mt-1" style={{ background: "rgba(255,255,255,0.06)" }}/>}
                  </div>
                  <div className="pb-3 flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-bold text-white">{c.motif}</p>
                      <span className="text-[10px] text-slate-600">{c.date}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{c.note}</p>
                    <p className="text-[10px] text-slate-700 mt-1">— {c.medecin}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "rendez-vous" && (
            <div className="space-y-4">
              {/* Existing appointments */}
              {signalement?.appointment && (
                <div className="rounded-2xl border border-emerald-400/25 p-4" style={{ background: "rgba(52,211,153,0.08)" }}>
                  <p className="text-[10px] font-black text-emerald-400 uppercase mb-2">Rendez-vous confirmé</p>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "rgba(52,211,153,0.15)", color: "#34d399" }}>
                      <Calendar size={16}/>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white">{signalement.appointment.scheduledAt}</p>
                      {signalement.appointment.note && (
                        <p className="text-xs text-slate-300 mt-1">{signalement.appointment.note}</p>
                      )}
                      {signalement.appointment.scheduledBy && (
                        <p className="text-[10px] text-slate-600 mt-1">Planifié par: {signalement.appointment.scheduledBy}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Schedule new appointment */}
              <div className="rounded-2xl border border-white/6 p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
                <p className="text-[10px] font-black text-slate-500 uppercase mb-3">Planifier un rendez-vous</p>
                
                {schedulingError && (
                  <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-xl border border-red-400/25 bg-red-400/8 text-red-400 text-xs">
                    <AlertCircle size={12}/>
                    {schedulingError}
                  </div>
                )}
                {schedulingSuccess && (
                  <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-xl border border-emerald-400/25 bg-emerald-400/8 text-emerald-400 text-xs">
                    <CheckCircle size={12}/>
                    {schedulingSuccess}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase mb-1.5">Date et heure *</label>
                    <input
                      type="datetime-local"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      disabled={schedulingLoading}
                      className="w-full bg-white/5 border border-white/8 focus:border-sky-400/40 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-all disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase mb-1.5">Notes (optionnel)</label>
                    <textarea
                      value={appointmentNote}
                      onChange={(e) => setAppointmentNote(e.target.value)}
                      disabled={schedulingLoading}
                      placeholder="Ex: Consultation de suivi, examen physique, etc."
                      className="w-full bg-white/5 border border-white/8 focus:border-sky-400/40 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-all resize-none disabled:opacity-50"
                      rows={3}
                    />
                  </div>

                  <button
                    onClick={handleScheduleAppointment}
                    disabled={schedulingLoading || !appointmentDate}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      background: "linear-gradient(135deg,#10b981,#059669)",
                      boxShadow: "0 4px 16px rgba(16,185,129,0.3)",
                    }}
                  >
                    <Calendar size={14}/>
                    {schedulingLoading ? "Planification..." : "Confirmer le rendez-vous"}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        <div className="flex items-center gap-3 px-6 py-4 border-t border-white/8">
          <button onClick={onClose} className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">Fermer</button>
          <div className="flex-1"/>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-all text-sm font-bold"><Printer size={13}/> Imprimer</button>
          <button onClick={onEdit} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black text-white transition-all hover:scale-[1.02]"
            style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
            <Edit3 size={13}/> Modifier
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── CONTEXT MENU ─────────────────────────────────────────────────────────────
function ContextMenu({ patient, pos, onClose, onView, onEdit, onDelete }: {
  patient: Patient; pos: { x: number; y: number };
  onClose: () => void; onView: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [onClose]);
  return (
    <div ref={ref} className="fixed z-[60] rounded-2xl border border-white/10 overflow-hidden shadow-2xl py-1.5"
      style={{ top: Math.min(pos.y, window.innerHeight - 280), left: Math.min(pos.x, window.innerWidth - 210), background: "rgba(5,12,25,0.97)", backdropFilter: "blur(24px)", minWidth: 200, boxShadow: "0 20px 60px rgba(0,0,0,0.6)", animation: "menuIn .15s ease" }}>
      <div className="px-3 py-2 border-b border-white/6 mb-1">
        <p className="text-[10px] font-black text-slate-500 uppercase">{patient.prenom} {patient.nom}</p>
        <p className="text-[10px] text-slate-600">{patient.id}</p>
      </div>
      {[
        { icon: <Eye size={13}/>,     label: "Voir le dossier",    color: "#38bdf8", action: () => { onView(); onClose(); }                   },
        { icon: <Edit3 size={13}/>,   label: "Modifier",           color: "#a78bfa", action: () => { onEdit(); onClose(); }                   },
        { icon: <Phone size={13}/>,   label: "Appeler",            color: "#34d399", action: () => { window.location.href = `tel:${patient.tel}`; onClose(); } },
        { icon: <Copy size={13}/>,    label: "Copier l'ID",        color: "#64748b", action: () => { navigator.clipboard.writeText(patient.id); onClose(); }  },
        { icon: <Printer size={13}/>, label: "Imprimer le dossier",color: "#f59e0b", action: onClose                                         },
        { icon: <Archive size={13}/>, label: "Archiver",           color: "#64748b", action: onClose                                         },
        { icon: <Trash2 size={13}/>,  label: "Supprimer",          color: "#ef4444", action: () => { onDelete(); onClose(); }, danger: true    },
      ].map(({ icon, label, color, action, danger }) => (
        <button key={label} onClick={action}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-colors ${danger ? "text-red-400 hover:bg-red-500/8" : "text-slate-300 hover:bg-white/6"}`}
          style={{ color: !danger ? color : undefined }}>
          <span style={{ color: !danger ? color : "#ef4444" }}>{icon}</span>{label}
        </button>
      ))}
      <style>{`@keyframes menuIn{from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)}}`}</style>
    </div>
  );
}

// ─── PATIENT ROW ──────────────────────────────────────────────────────────────
function PatientRow({ patient, index, onView, onEdit, onDelete }: {
  patient: Patient; index: number;
  onView: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const { ref, inView } = useInView();
  const sc = statutCfg[patient.statut];
  const dc = diagnosticColors[patient.diagnostic] ?? "#64748b";
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);

  return (
    <>
      <div ref={ref}
        className="group flex items-center gap-4 p-4 rounded-2xl border border-white/5 hover:border-white/12 hover:bg-white/[0.025] transition-all duration-200 cursor-pointer"
        style={{ opacity: inView ? 1 : 0, transform: inView ? "none" : "translateX(-10px)", transition: `all .4s ease ${index * 0.04}s` }}>
        <PatientAvatar patient={patient} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-sm font-bold text-white truncate">{patient.prenom} {patient.nom}</p>
            <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full flex-shrink-0"
              style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>
            {/* ✅ Badge signalement citoyen */}
            {patient.id.startsWith("SIG-") && (
              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full flex-shrink-0 flex items-center gap-0.5 border"
                style={{ color: "#38bdf8", background: "rgba(56,189,248,0.1)", borderColor: "rgba(56,189,248,0.25)" }}>
                <Radio size={8}/> Citoyen
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold" style={{ color: dc }}>{patient.diagnostic}</span>
            <span className="text-slate-700">·</span>
            <span className="text-[10px] text-slate-600">{patient.age} ans</span>
            <span className="text-slate-700">·</span>
            <span className="text-[10px] text-slate-600 flex items-center gap-0.5"><MapPin size={8}/>{patient.quartier}</span>
            <span className="text-slate-700">·</span>
            <span className="text-[10px] text-slate-600 flex items-center gap-0.5"><Clock size={8}/>{patient.derniere}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button onClick={onView} className="p-2 rounded-xl text-slate-600 hover:text-sky-400 hover:bg-sky-400/8 border border-transparent hover:border-sky-400/20 transition-all"><Eye size={14}/></button>
          <button onClick={onEdit} className="p-2 rounded-xl text-slate-600 hover:text-violet-400 hover:bg-violet-400/8 border border-transparent hover:border-violet-400/20 transition-all"><Edit3 size={14}/></button>
          <button onClick={e => setMenuPos({ x: e.clientX, y: e.clientY + 8 })} className="p-2 rounded-xl text-slate-600 hover:text-slate-300 hover:bg-white/8 border border-transparent hover:border-white/10 transition-all"><MoreHorizontal size={14}/></button>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <Star size={10} className="text-yellow-400 fill-yellow-400"/>
          <span className="text-[10px] text-slate-500">{patient.note}</span>
        </div>
      </div>
      {menuPos && <ContextMenu patient={patient} pos={menuPos} onClose={() => setMenuPos(null)} onView={onView} onEdit={onEdit} onDelete={onDelete}/>}
    </>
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
    { id: "dashboard",    label: "Tableau de bord",  icon: <BarChart3 size={17}/>,                   href: "/medical/dashboard"    },
    { id: "surveillance", label: "Surveillance",      icon: <Activity size={17}/>,       badge: 3,   href: "/medical/surveillance"  },
    { id: "districts",   label: "Par district",       icon: <MapPin size={17}/>,                     href: "/medical/districts"     },
    { id: "rapports",    label: "Rapports",            icon: <FileText size={17}/>,                   href: "/medical/rapports"      },
    { id: "alertes",     label: "Alertes",             icon: <AlertTriangle size={17}/>,  badge: 3,   href: "/medical/alertes"       },
    { id: "patients",    label: "Patients",            icon: <Users size={17}/>,                      href: "/medical/patients"      },
    { id: "parametres",    label: "Paramètres",          icon: <Settings size={17}/>,                   href: "/medical/parametres"     },
  ];
  const isActive = (id: NavSection) => id === "patients";
  return (
    <aside className={`flex-shrink-0 flex flex-col transition-all duration-300 border-r border-white/6 ${collapsed ? "w-[72px]" : "w-60"}`}
      style={{ background: "linear-gradient(180deg,#0a1628 0%,#060f1e 100%)" }}>
      <div className={`flex items-center gap-3 h-14 border-b border-white/6 flex-shrink-0 ${collapsed ? "justify-center" : "px-5"}`}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0"><Shield size={15} className="text-white"/></div>
        {!collapsed && <div><p className="text-white font-black text-xs tracking-[0.15em] uppercase">KANDA PALU</p><p className="text-emerald-400/60 text-[9px] tracking-widest uppercase mt-0.5">Surveillance Méd.</p></div>}
      </div>
      {!collapsed && <DoctorCard collapsed={collapsed} />}
      <nav className="flex-1 px-2 pt-2 space-y-0.5 overflow-y-auto">
        {nav.map(({ id, label, icon, badge, href }) => {
          const active = isActive(id);
          return (
            <Link key={id} href={href}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative group ${collapsed ? "justify-center" : ""} ${active ? "text-white" : "text-slate-500 hover:text-slate-200 hover:bg-white/5"}`}
              style={active ? { background: "rgba(52,211,153,0.12)" } : {}}>
              {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-emerald-400"/>}
              <span style={{ color: active ? "#34d399" : undefined }}>{icon}</span>
              {!collapsed && <><span className="flex-1 text-xs font-semibold text-left">{label}</span>{badge && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-red-500 text-white">{badge}</span>}</>}
              {collapsed && <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 border border-white/10 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-xl z-50">{label}</div>}
            </Link>
          );
        })}
      </nav>
      <div className="px-2 pb-4 space-y-1 border-t border-white/6 pt-3">
        <button onClick={() => setCollapsed(!collapsed)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-600 hover:text-slate-300 hover:bg-white/5 transition text-xs font-medium ${collapsed ? "justify-center" : ""}`}>
          <ChevronLeft size={15} className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}/>{!collapsed && <span>Réduire</span>}
        </button>
        <Link href="/medical/deconnexion" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/60 hover:text-red-300 hover:bg-red-500/8 transition text-xs font-semibold ${collapsed ? "justify-center" : ""}`}>
          <LogOut size={15}/>{!collapsed && <span>Déconnexion</span>}
        </Link>
      </div>
    </aside>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>(initPatients);
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [viewPatient, setViewPatient] = useState<Patient | null>(null);
  const [editPatient, setEditPatient] = useState<Patient | null>(null);
  const [query, setQuery] = useState("");
  const [filterStatut, setFilterStatut] = useState<PatientStatut | "tous">("tous");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [successMsg, setSuccessMsg] = useState("");

  // ✅ Signalements citoyens → convertis automatiquement en patients
  const { signalements, updateStatut: updateSignalementStatut } = useSignalementStore();

  // Helper function to convert a signalement to a patient
  const convertSignalementToPatient = (sig: SignalementCitoyen): Patient => {
      const symptomesStr = sig.symptomesLabels.join(", ");
      // Diagnostic déduit des symptômes
      const diagnostic = sig.symptomes.includes("fievre") && sig.symptomes.includes("frissons")
        ? "Paludisme (suspect)"
        : sig.symptomes.includes("toux") && sig.symptomes.includes("fievre")
        ? "Grippe (suspect)"
        : sig.symptomes.includes("nausee") && sig.symptomes.includes("fievre")
        ? "Typhoïde (suspect)"
        : `Signalement citoyen — ${sig.symptomesLabels[0] ?? "Symptômes multiples"}`;

      // Statut selon intensité
      const statut: PatientStatut =
        sig.intensite === "extreme" ? "critique" :
        sig.intensite === "severe"  ? "critique" :
        sig.intensite === "modere"  ? "stable"   : "stable";

      // Extraire l'âge approximatif de la tranche
      const ageMap: Record<string, number> = {
        "< 18 ans": 15, "18-30 ans": 24, "31-45 ans": 38,
        "46-60 ans": 53, "61-75 ans": 68, "> 75 ans": 80,
      };
      const age = ageMap[sig.tranche] ?? 30;

      const p: Patient = {
        id: sig.id,
        prenom: sig.prenom || "Citoyen",
        nom: sig.nom || "Anonyme",
        age,
        sexe: "M",
        quartier: sig.zone || "Non précisé",
        diagnostic,
        statut,
        dateAdmission: sig.dateSignalement,
        derniere: sig.dateSignalement,
        tel: "Non renseigné",
        email: "Non renseigné",
        dateNaissance: "",
        groupeSanguin: "—",
        allergies: "Non renseigné",
        antecedents: "Aucun",
        traitement: "En attente d'évaluation",
        poids: "—",
        taille: "—",
        tension: "—",
        temperature: sig.symptomes.includes("fievre") ? "38.5°C (estimé)" : "—",
        observations: `Signalement citoyen automatique.\n\nSymptômes rapportés : ${symptomesStr}\nDurée : ${sig.dureeLabel}\nIntensité : ${sig.intensiteLabel}\n${sig.notes ? `\nNotes : ${sig.notes}` : ""}`,
        medecin: "À assigner",
        note: 0,
        consultations: [
          {
            date: sig.dateSignalement,
            motif: "Signalement automatique (application citoyenne)",
            medecin: "Système KANDA PALU",
            note: `Symptômes : ${symptomesStr}. Intensité : ${sig.intensiteLabel}. Durée : ${sig.dureeLabel}.`,
          },
        ],
      };

      return p;
    };

    // Convertir les signalements non encore traités + reconvertir les déjà traités
    useEffect(() => {
      const nouveaux = signalements.filter(s => s.statut === "nouveau" && !s.convertedToPatientId);
      const dejaConvertis = signalements.filter(s => s.convertedToPatientId);  // Signalements déjà convertis → persistés après refresh
      
      if (nouveaux.length === 0 && dejaConvertis.length === 0) return;

      const converted: Patient[] = [];
      
      // Convertir les nouveaux signalements
      nouveaux.forEach(sig => {
        const p = convertSignalementToPatient(sig);
        converted.push(p);
        updateSignalementStatut(sig.id, "en_traitement", p.id);
      });
      
      // Reconvertir les signalements déjà convertis (après refresh)
      dejaConvertis.forEach(sig => {
        const p = convertSignalementToPatient(sig);
        converted.push(p);
      });

      if (converted.length > 0) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPatients(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const vraimentNouveaux = converted.filter(p => !existingIds.has(p.id));
          return vraimentNouveaux.length > 0 ? [...vraimentNouveaux, ...prev] : prev;
        });
      }
    }, [signalements, updateSignalementStatut]);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const showSuccess = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(""), 3000); };

  const handleSave = (p: Patient) => {
    setPatients(prev => {
      const exists = prev.find(x => x.id === p.id);
      return exists ? prev.map(x => x.id === p.id ? p : x) : [p, ...prev];
    });
    showSuccess(editPatient ? `Dossier de ${p.prenom} ${p.nom} mis à jour !` : `Patient ${p.prenom} ${p.nom} ajouté !`);
    setEditPatient(null);
  };

  const handleDelete = (id: string) => {
    const p = patients.find(x => x.id === id);
    setPatients(prev => prev.filter(x => x.id !== id));
    showSuccess(`Patient ${p?.prenom} ${p?.nom} supprimé.`);
  };

  const filtered = patients
    .filter(p => {
      const matchQ = !query || `${p.prenom} ${p.nom}`.toLowerCase().includes(query.toLowerCase())
        || p.diagnostic.toLowerCase().includes(query.toLowerCase())
        || p.quartier.toLowerCase().includes(query.toLowerCase());
      const matchS = filterStatut === "tous" || p.statut === filterStatut;
      return matchQ && matchS;
    })
    .sort((a, b) => sortDir === "desc"
      ? new Date(b.dateAdmission).getTime() - new Date(a.dateAdmission).getTime()
      : new Date(a.dateAdmission).getTime() - new Date(b.dateAdmission).getTime()
    );

  const stats = {
    total: patients.length,
    critiques: patients.filter(p => p.statut === "critique").length,
    ameliores: patients.filter(p => p.statut === "ameliore").length,
    sortis: patients.filter(p => p.statut === "sorti").length,
  };

  return (
    <div className="h-screen flex overflow-hidden"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 45%,#040d1a 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] rounded-full opacity-[0.04] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "9s" }}/>
        <div className="absolute bottom-0 right-1/3 w-80 h-80 rounded-full opacity-[0.03] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#a78bfa,transparent 70%)", animationDuration: "7s", animationDelay: "3s" }}/>
        <div className="absolute inset-0 opacity-[0.015]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }}/>
      </div>

      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed}/>

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* HEADER */}
        <header className="flex-shrink-0 h-14 border-b border-white/6 flex items-center justify-between px-6"
          style={{ background: "rgba(2,11,24,0.88)", backdropFilter: "blur(20px)" }}>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/medical/dashboard" className="hover:text-slate-300 transition-colors font-medium">Tableau de bord</Link>
            <ChevronRight size={11}/>
            <span className="text-emerald-400 font-bold">Patients</span>
          </div>
          <div className="flex items-center gap-3">
            {successMsg && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-400/20 bg-emerald-400/8 text-emerald-400 text-xs font-bold animate-pulse">
                <CheckCircle size={12}/> {successMsg}
              </div>
            )}
            {stats.critiques > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-400/20 bg-red-400/8">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"/>
                <span className="text-[11px] font-black text-red-400">{stats.critiques} critique{stats.critiques > 1 ? "s" : ""}</span>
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
                  Gestion des<br/>
                  <span className="bg-gradient-to-r from-sky-400 to-violet-400 bg-clip-text text-transparent">Patients</span>
                </h1>
                <p className="text-slate-400 text-sm mt-2 max-w-md leading-relaxed">
                  Dossiers médicaux, suivi clinique et historique des consultations pour tous les patients enregistrés.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
                  <Download size={15}/> Télécharger PDF
                </button>
                <button onClick={() => { setEditPatient(null); setShowNew(true); }}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-black text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 4px 20px rgba(14,165,233,0.3)" }}>
                  <Plus size={15}/> Nouveau patient
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total patients",  value: stats.total,     color: "#38bdf8", icon: <Users size={16}/>        },
                { label: "Cas critiques",   value: stats.critiques, color: "#ef4444", icon: <AlertTriangle size={16}/>},
                { label: "En amélioration", value: stats.ameliores, color: "#34d399", icon: <TrendingUp size={16}/>   },
                { label: "Sortis ce mois",  value: stats.sortis,    color: "#64748b", icon: <CheckCircle size={16}/>  },
              ].map(({ label, value, color, icon }) => (
                <div key={label} className="rounded-2xl border border-white/6 p-4 flex items-center gap-3"
                  style={{ background: "rgba(255,255,255,0.025)" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                    <span style={{ color }}>{icon}</span>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white leading-none">{value}</p>
                    <p className="text-[10px] text-slate-600 font-medium mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* ✅ Bannière signalements citoyens */}
            {signalements.filter(s => s.statut === "nouveau" || s.statut === "en_traitement").length > 0 && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-sky-400/25"
                style={{ background: "rgba(56,189,248,0.06)" }}>
                <div className="relative flex-shrink-0">
                  <Radio size={16} className="text-sky-400" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-sky-300">
                    {signalements.filter(s => s.statut === "en_traitement").length} nouveau{signalements.filter(s => s.statut === "en_traitement").length > 1 ? "x" : ""} signalement{signalements.filter(s => s.statut === "en_traitement").length > 1 ? "s" : ""} citoyen{signalements.filter(s => s.statut === "en_traitement").length > 1 ? "s" : ""} reçu{signalements.filter(s => s.statut === "en_traitement").length > 1 ? "s" : ""}
                  </p>
                  <p className="text-[10px] text-slate-500">Convertis automatiquement en dossiers patients — vérifiez et assignez un médecin.</p>
                </div>
                <span className="text-[10px] font-black text-sky-400 bg-sky-400/10 border border-sky-400/20 rounded-full px-2.5 py-1 flex-shrink-0">
                  {signalements.filter(s => s.statut === "en_traitement").length} NOUVEAU{signalements.filter(s => s.statut === "en_traitement").length > 1 ? "X" : ""}
                </span>
              </div>
            )}

            {/* Search + filters */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative flex-1 min-w-48">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>
                  <input type="text" value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="Rechercher un patient, diagnostic, quartier…"
                    className="w-full bg-white/5 border border-white/8 focus:border-sky-400/40 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-all"/>
                  {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300"><X size={13}/></button>}
                </div>
                <div className="flex items-center gap-2">
                  {(["tous","critique","stable","ameliore","sorti"] as const).map(s => {
                    const cfg = s === "tous" ? null : statutCfg[s];
                    return (
                      <button key={s} onClick={() => setFilterStatut(s)}
                        className={`px-3 py-2 rounded-xl text-[11px] font-bold transition-all ${filterStatut === s ? "text-white shadow-md" : "border border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}
                        style={filterStatut === s ? { background: cfg?.color ?? "#38bdf8", boxShadow: `0 2px 10px ${(cfg?.color ?? "#38bdf8")}40` } : {}}>
                        {s === "tous" ? "Tous" : cfg?.label}
                      </button>
                    );
                  })}
                </div>
                <button onClick={() => setSortDir(d => d === "desc" ? "asc" : "desc")}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/8 text-slate-500 hover:text-slate-300 text-[11px] font-bold bg-white/[0.02] transition-all ml-auto">
                  {sortDir === "desc" ? <SortDesc size={12}/> : <SortAsc size={12}/>} Récent
                </button>
              </div>
              <p className="text-[11px] text-slate-600">
                <span className="text-white font-bold">{filtered.length}</span> patient{filtered.length !== 1 ? "s" : ""} affiché{filtered.length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Patient list */}
            <div className="rounded-2xl border border-white/6 overflow-hidden"
              style={{ background: "rgba(255,255,255,0.025)" }}>
              {/* Table header */}
              <div className="grid grid-cols-5 px-4 py-3.5 border-b border-white/5 bg-white/[0.01]">
                {["PATIENT","DIAGNOSTIC","QUARTIER","STATUT","ADMISSION"].map(h => (
                  <p key={h} className="text-[9px] font-black tracking-widests text-slate-500 uppercase">{h}</p>
                ))}
              </div>

              <div className="p-4 space-y-1.5">
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center py-16 text-center">
                    <div className="w-14 h-14 rounded-2xl border border-white/8 flex items-center justify-center mb-3">
                      <Search size={20} className="text-slate-700"/>
                    </div>
                    <p className="text-sm font-bold text-white mb-1">Aucun patient trouvé</p>
                    <p className="text-xs text-slate-600 mb-4">Modifiez votre recherche ou ajoutez un nouveau patient.</p>
                    <button onClick={() => { setQuery(""); setFilterStatut("tous"); }}
                      className="text-sky-400 text-sm font-bold border border-sky-400/20 rounded-full px-4 py-1.5 hover:text-sky-300 transition-colors">
                      Réinitialiser les filtres
                    </button>
                  </div>
                ) : filtered.map((p, i) => (
                  <PatientRow key={p.id} patient={p} index={i}
                    onView={() => setViewPatient(p)}
                    onEdit={() => { setEditPatient(p); setShowNew(true); }}
                    onDelete={() => handleDelete(p.id)}/>
                ))}
              </div>

              <div className="px-5 py-3 border-t border-white/5 flex items-center justify-between">
                <p className="text-[11px] text-slate-500">
                  {filtered.length} patient{filtered.length !== 1 ? "s" : ""} · mis à jour il y a 2 min
                </p>
                <Link href="/medical/rapports"
                  className="flex items-center gap-1 text-[11px] font-bold text-sky-400 hover:text-sky-300 transition-colors">
                  Générer rapport <ArrowUpRight size={11}/>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      {showNew && (
        <PatientFormModal
          initial={editPatient ?? undefined}
          onClose={() => { setShowNew(false); setEditPatient(null); }}
          onSave={handleSave}/>
      )}
      {viewPatient && (
        <ViewPatientModal
          patient={viewPatient}
          onClose={() => setViewPatient(null)}
          onEdit={() => { setEditPatient(viewPatient); setViewPatient(null); setShowNew(true); }}/>
      )}
    </div>
  );
}