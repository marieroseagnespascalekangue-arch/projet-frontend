"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authAPI } from "@/lib/api";
import {
  Eye, EyeOff, Lock, Mail, User, ArrowRight, Shield,
  Sparkles, CheckCircle, Activity, Stethoscope, Hash,
  Building2, FlaskConical, ChevronDown,
} from "lucide-react";

// ─── constants ────────────────────────────────────────────────────────────────
const SPECIALTIES = [
  "Médecine générale", "Cardiologie", "Pédiatrie", "Neurologie",
  "Gynécologie-Obstétrique", "Chirurgie générale", "Dermatologie",
  "Ophtalmologie", "Psychiatrie", "Oncologie", "Infectiologie",
  "Radiologie", "Anesthésiologie", "Urgentologie", "Autre",
];

// ─── mount animation hook ─────────────────────────────────────────────────────
function useMounted(delay = 50) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setM(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return m;
}

// ─── background ───────────────────────────────────────────────────────────────
function Background({ space }: { space: "citizen" | "medical" }) {
  const isMed = space === "medical";
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full opacity-[0.12] blur-3xl animate-pulse"
        style={{ background: isMed ? "radial-gradient(circle,#34d399,transparent 70%)" : "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "7s" }} />
      <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full opacity-10 blur-3xl animate-pulse"
        style={{ background: isMed ? "radial-gradient(circle,#059669,transparent 70%)" : "radial-gradient(circle,#818cf8,transparent 70%)", animationDuration: "9s", animationDelay: "2s" }} />
      <div className="absolute -bottom-24 left-1/3 w-96 h-96 rounded-full opacity-[0.08] blur-3xl animate-pulse"
        style={{ background: isMed ? "radial-gradient(circle,#10b981,transparent 70%)" : "radial-gradient(circle,#0ea5e9,transparent 70%)", animationDuration: "8s", animationDelay: "1s" }} />
      <div className="absolute inset-0 opacity-[0.02]"
        style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "56px 56px" }} />
    </div>
  );
}

// ─── field ────────────────────────────────────────────────────────────────────
interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: React.ReactNode;
  error?: string;
  rightEl?: React.ReactNode;
}
function Field({ label, icon, error, rightEl, ...props }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-bold tracking-[0.14em] text-slate-500 uppercase">{label}</label>
      <div className={`relative flex items-center rounded-xl border transition-all duration-200
        ${error ? "border-red-400/50 bg-red-950/20" : "border-white/8 bg-white/[0.04] focus-within:border-sky-400/40 focus-within:bg-white/[0.07]"}`}>
        <span className="pl-4 text-slate-600 flex-shrink-0">{icon}</span>
        <input {...props} className="flex-1 bg-transparent px-3 py-3.5 text-sm text-white placeholder-slate-700 focus:outline-none" />
        {rightEl && <span className="pr-3 flex-shrink-0">{rightEl}</span>}
      </div>
      {error && <p className="text-[11px] text-red-400 pl-1">{error}</p>}
    </div>
  );
}

// ─── select ───────────────────────────────────────────────────────────────────
function SelectField({ label, value, onChange, options, error }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]; error?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-bold tracking-[0.14em] text-slate-500 uppercase">{label}</label>
      <div className={`relative flex items-center rounded-xl border transition-all duration-200
        ${error ? "border-red-400/50 bg-red-950/20" : "border-white/8 bg-white/[0.04]"}`}>
        <span className="pl-4 text-slate-600 flex-shrink-0"><FlaskConical size={15} /></span>
        <select value={value} onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-transparent px-3 py-3.5 text-sm text-white focus:outline-none appearance-none cursor-pointer"
          style={{ colorScheme: "dark" }}>
          <option value="" disabled className="bg-slate-900">Sélectionnez une spécialité…</option>
          {options.map((o) => <option key={o} value={o} className="bg-slate-900">{o}</option>)}
        </select>
        <ChevronDown size={14} className="absolute right-4 text-slate-600 pointer-events-none" />
      </div>
      {error && <p className="text-[11px] text-red-400 pl-1">{error}</p>}
    </div>
  );
}

// ─── password strength ────────────────────────────────────────────────────────
function PwdStrength({ pwd }: { pwd: string }) {
  if (!pwd) return null;
  const lvl = pwd.length < 4 ? 1 : pwd.length < 7 ? 2 : pwd.length < 10 ? 3 : 4;
  const colors = ["", "bg-red-400", "bg-yellow-400", "bg-sky-400", "bg-emerald-400"];
  const labels = ["", "Très faible", "Faible", "Correct", "Fort ✓"];
  return (
    <div className="space-y-1">
      <div className="flex gap-1">
        {[1,2,3,4].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= lvl ? colors[lvl] : "bg-white/8"}`} />
        ))}
      </div>
      <p className="text-[10px] text-slate-600 pl-0.5">{labels[lvl]}</p>
    </div>
  );
}

// ─── success flash ────────────────────────────────────────────────────────────
function SuccessFlash({ message, color }: { message: string; color: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-4">
      <div className={`w-16 h-16 rounded-full ${color} flex items-center justify-center shadow-2xl`}>
        <CheckCircle size={32} className="text-white" strokeWidth={2.5} />
      </div>
      <p className="text-white font-bold text-lg">{message}</p>
      <div className="flex items-center gap-2 text-slate-500 text-sm">
        <span className="w-3 h-3 border-2 border-slate-600 border-t-slate-300 rounded-full animate-spin" />
        Redirection en cours…
      </div>
    </div>
  );
}

// ─── submit button ────────────────────────────────────────────────────────────
function SubmitBtn({ loading, label, gradient }: { loading: boolean; label: string; gradient: string }) {
  return (
    <button type="submit" disabled={loading}
      className={`group w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-200 bg-gradient-to-r ${gradient} text-white shadow-xl hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}>
      {loading
        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{label}</>
        : <>{label} <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" /></>}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CITIZEN REGISTER
// ═══════════════════════════════════════════════════════════════════════════════
function CitizenRegister() {
  const [f, setF] = useState({ nom: "", email: "", password: "", confirm: "" });
  const [showP, setShowP] = useState(false);
  const [showC, setShowC] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();

  const upd = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF(p => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.nom.trim()) e.nom = "Nom requis";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Email invalide";
    if (f.password.length < 8) e.password = "8 caractères minimum";
    if (f.password !== f.confirm) e.confirm = "Les mots de passe ne correspondent pas";
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
  ev.preventDefault();
  if (!validate()) return;
  setLoading(true);
  try {
    const res = await authAPI.register({
      name: `${f.nom}`,
      email: f.email,
      password: f.password,
      password_confirmation: f.confirm,
      role: "citoyen",
    });
    localStorage.setItem("kanda_token", res.token);
    localStorage.setItem("kanda_user", JSON.stringify(res.user));
    setDone(true);
    setTimeout(() => router.push("/citoyen/accueil"), 1500);
  } catch (err: any) {
    setErrors({ general: err.message });
  } finally {
    setLoading(false);
  }
};
  if (done) return <SuccessFlash message="Compte créé !" color="bg-gradient-to-br from-sky-400 to-blue-600" />;

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <Field label="Nom complet" icon={<User size={15} />} placeholder="Jean-Baptiste Okoro"
        value={f.nom} onChange={upd("nom")} error={errors.nom} autoComplete="name" />
      <Field label="Adresse email" icon={<Mail size={15} />} placeholder="exemple@kandapalu.org"
        type="email" value={f.email} onChange={upd("email")} error={errors.email} autoComplete="email" />
      <Field label="Mot de passe" icon={<Lock size={15} />} placeholder="8 caractères minimum"
        type={showP ? "text" : "password"} value={f.password} onChange={upd("password")} error={errors.password}
        rightEl={<button type="button" onClick={() => setShowP(!showP)} className="text-slate-600 hover:text-slate-300 transition">{showP ? <EyeOff size={14} /> : <Eye size={14} />}</button>} />
      <PwdStrength pwd={f.password} />
      <Field label="Confirmer le mot de passe" icon={<Lock size={15} />} placeholder="••••••••"
        type={showC ? "text" : "password"} value={f.confirm} onChange={upd("confirm")} error={errors.confirm}
        rightEl={<button type="button" onClick={() => setShowC(!showC)} className="text-slate-600 hover:text-slate-300 transition">{showC ? <EyeOff size={14} /> : <Eye size={14} />}</button>} />
      <SubmitBtn loading={loading} label="S'inscrire" gradient="from-sky-500 to-blue-600" />
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CITIZEN LOGIN
// ═══════════════════════════════════════════════════════════════════════════════
function CitizenLogin() {
  const [f, setF] = useState({ email: "", password: "" });
  const [showP, setShowP] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();

  const upd = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF(p => ({ ...p, [k]: e.target.value }));

  const submit = async (ev: React.FormEvent) => {
  ev.preventDefault();
  if (!f.email || !f.password) { setError("Veuillez remplir tous les champs."); return; }
  setLoading(true);
  try {
    const res = await authAPI.login({ email: f.email, password: f.password });
    localStorage.setItem("kanda_token", res.token);
    localStorage.setItem("kanda_user", JSON.stringify(res.user));
    setDone(true);
    setTimeout(() => router.push("/citoyen/accueil"), 1500);
  } catch (err: any) {
    setError(err.message || "Identifiants incorrects.");
  } finally {
    setLoading(false);
  }
};
  if (done) return <SuccessFlash message="Connexion réussie !" color="bg-gradient-to-br from-sky-400 to-blue-600" />;

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <Field label="Adresse email" icon={<Mail size={15} />} placeholder="exemple@kandapalu.org"
        type="email" value={f.email} onChange={upd("email")} autoComplete="email" />
      <Field label="Mot de passe" icon={<Lock size={15} />} placeholder="••••••••"
        type={showP ? "text" : "password"} value={f.password} onChange={upd("password")}
        rightEl={<button type="button" onClick={() => setShowP(!showP)} className="text-slate-600 hover:text-slate-300 transition">{showP ? <EyeOff size={14} /> : <Eye size={14} />}</button>} />
      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3">
          <Shield size={13} className="flex-shrink-0" /><p className="text-xs">{error}</p>
        </div>
      )}
      <div className="flex justify-end">
        <Link href="/auth/forgot-password" className="text-xs text-sky-400 hover:text-sky-300 transition font-medium">Mot de passe oublié ?</Link>
      </div>
      <SubmitBtn loading={loading} label="Se connecter" gradient="from-sky-500 to-blue-600" />
      <div className="flex items-center justify-center gap-4 pt-1">
        {[{ icon: <Shield size={11} />, l: "Anonyme" }, { icon: <Activity size={11} />, l: "Sécurisé" }, { icon: <Sparkles size={11} />, l: "Gratuit" }].map(({ icon, l }) => (
          <div key={l} className="flex items-center gap-1 text-slate-700 text-[10px] font-semibold uppercase tracking-wide">{icon}{l}</div>
        ))}
      </div>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MEDICAL REGISTER
// ═══════════════════════════════════════════════════════════════════════════════
function MedicalRegister() {
  const [f, setF] = useState({ prenom: "", nom: "", email: "", matricule: "", specialite: "", departement: "", password: "", confirm: "" });
  const [showP, setShowP] = useState(false);
  const [showC, setShowC] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const upd = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF(p => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.prenom.trim()) e.prenom = "Prénom requis";
    if (!f.nom.trim()) e.nom = "Nom requis";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Email professionnel invalide";
    if (!f.matricule.trim()) e.matricule = "Numéro d'identification requis";
    if (!f.specialite) e.specialite = "Spécialité requise";
    if (f.password.length < 8) e.password = "8 caractères minimum";
    if (f.password !== f.confirm) e.confirm = "Les mots de passe ne correspondent pas";
    return e;
  };

 const submit = async (ev: React.FormEvent) => {
  ev.preventDefault();
  if (!f.email || !f.password) { setError("Veuillez remplir tous les champs."); return; }
  setLoading(true);
  try {
    const res = await authAPI.register({
      name: `${f.prenom} ${f.nom}`,
      email: f.email,
      password: f.password,
      password_confirmation: f.confirm,
      role: "medecin",
      matricule: f.matricule,
      specialite: f.specialite,
      departement: f.departement,
    });
    localStorage.setItem("kanda_token", res.token);
    localStorage.setItem("kanda_user", JSON.stringify(res.user));
    setDone(true);
    setTimeout(() => router.push("/medical/dashboard"), 1500);
  } catch (err: any) {
    setError(err.message || "Erreur lors de la création du compte.");
    setErrors(prev => ({ ...prev, general: err.message }));
  } finally {
    setLoading(false);
  }
};

  if (done) return <SuccessFlash message="Compte médical créé !" color="bg-gradient-to-br from-emerald-400 to-teal-600" />;

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Prénom" icon={<User size={14} />} placeholder="Marie"
          value={f.prenom} onChange={upd("prenom")} error={errors.prenom} autoComplete="given-name" />
        <Field label="Nom" icon={<User size={14} />} placeholder="Dupont"
          value={f.nom} onChange={upd("nom")} error={errors.nom} autoComplete="family-name" />
      </div>
      <Field label="Email professionnel" icon={<Mail size={14} />} placeholder="dr.dupont@hopital.org"
        type="email" value={f.email} onChange={upd("email")} error={errors.email} autoComplete="email" />
      <Field label="N° d'identification professionnel" icon={<Hash size={14} />} placeholder="Ex: RPPS-123456789"
        value={f.matricule} onChange={upd("matricule")} error={errors.matricule} />
      <SelectField label="Spécialité / Département" value={f.specialite}
        onChange={(v) => setF(p => ({ ...p, specialite: v }))} options={SPECIALTIES} error={errors.specialite} />
      <Field label="Établissement (optionnel)" icon={<Building2 size={14} />} placeholder="CHU de Yaoundé"
        value={f.departement} onChange={upd("departement")} />
      <Field label="Mot de passe" icon={<Lock size={14} />} placeholder="8 caractères minimum"
        type={showP ? "text" : "password"} value={f.password} onChange={upd("password")} error={errors.password}
        rightEl={<button type="button" onClick={() => setShowP(!showP)} className="text-slate-600 hover:text-slate-300 transition">{showP ? <EyeOff size={14} /> : <Eye size={14} />}</button>} />
      <PwdStrength pwd={f.password} />
      <Field label="Confirmer le mot de passe" icon={<Lock size={14} />} placeholder="••••••••"
        type={showC ? "text" : "password"} value={f.confirm} onChange={upd("confirm")} error={errors.confirm}
        rightEl={<button type="button" onClick={() => setShowC(!showC)} className="text-slate-600 hover:text-slate-300 transition">{showC ? <EyeOff size={14} /> : <Eye size={14} />}</button>} />
      <div className="flex items-start gap-2.5 bg-emerald-400/5 border border-emerald-400/15 rounded-xl p-3">
        <Shield size={13} className="text-emerald-400 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Votre numéro professionnel sera vérifié par notre équipe. Confirmation par email sous 24h.
        </p>
      </div>
      <SubmitBtn loading={loading} label="Créer mon compte médical" gradient="from-emerald-500 to-teal-600" />
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MEDICAL LOGIN
// ═══════════════════════════════════════════════════════════════════════════════
function MedicalLogin() {
  const [f, setF] = useState({ email: "", password: "" });
  const [showP, setShowP] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const upd = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF(p => ({ ...p, [k]: e.target.value }));

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!f.email || !f.password) { setError("Veuillez remplir tous les champs."); return; }
    setError("");
    setLoading(true);
    try {
      const res = await authAPI.login({ email: f.email, password: f.password });
      localStorage.setItem("kanda_token", res.token);
      localStorage.setItem("kanda_user", JSON.stringify(res.user));
      setDone(true);
      setTimeout(() => { window.location.href = "/medical/dashboard"; }, 700);
    } catch (err: any) {
      setError(err.message || "Identifiants incorrects.");
    } finally {
      setLoading(false);
    }
  };

  if (done) return <SuccessFlash message="Accès autorisé !" color="bg-gradient-to-br from-emerald-400 to-teal-600" />;

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <Field label="Email professionnel" icon={<Mail size={15} />} placeholder="dr.dupont@hopital.org"
        type="email" value={f.email} onChange={upd("email")} autoComplete="email" />
      <Field label="Mot de passe" icon={<Lock size={15} />} placeholder="••••••••"
        type={showP ? "text" : "password"} value={f.password} onChange={upd("password")}
        rightEl={<button type="button" onClick={() => setShowP(!showP)} className="text-slate-600 hover:text-slate-300 transition">{showP ? <EyeOff size={14} /> : <Eye size={14} />}</button>} />
      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3">
          <Shield size={13} className="flex-shrink-0" /><p className="text-xs">{error}</p>
        </div>
      )}
      <div className="flex justify-end">
        <Link href="/auth/forgot-password" className="text-xs text-emerald-400 hover:text-emerald-300 transition font-medium">Mot de passe oublié ?</Link>
      </div>
      <SubmitBtn loading={loading} label="Accéder au tableau de bord" gradient="from-emerald-500 to-teal-600" />
      <div className="flex items-center gap-2 bg-emerald-400/5 border border-emerald-400/15 rounded-xl px-4 py-3">
        <Stethoscope size={13} className="text-emerald-400 flex-shrink-0" />
        <p className="text-[11px] text-slate-500">Accès réservé au personnel médical certifié.</p>
      </div>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
type Space = "citizen" | "medical";
type AuthMode = "register" | "login";

export default function AuthPage() {
  const [space, setSpace] = useState<Space>("citizen");
  const [mode, setMode] = useState<AuthMode>("register");
  const mounted = useMounted();
  const router = useRouter(); // ✅ ajouter cette ligne

  const isCitizen = space === "citizen";
  const accentGrad = isCitizen ? "from-sky-500 to-blue-600" : "from-emerald-500 to-teal-600";

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative"
      style={{
        background: "linear-gradient(145deg,#020c1b 0%,#080f1e 40%,#050d18 70%,#020b17 100%)",
        fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif",
      }}
    >
      <Background space={space} />

      {/* LOGO */}
      <div className="relative z-10 flex flex-col items-center mb-6 transition-all duration-700"
        style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(-12px)" }}>
        <div className="relative mb-3">
          <div className={`absolute inset-0 rounded-2xl blur-xl scale-150 animate-pulse opacity-30 bg-gradient-to-br ${accentGrad}`} style={{ animationDuration: "3s" }} />
          <div className={`relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl bg-gradient-to-br ${accentGrad} transition-all duration-500`}>
            {isCitizen
              ? <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 2L3 7v10l9 5 9-5V7L12 2z" stroke="white" strokeWidth="2" strokeLinejoin="round" fill="rgba(255,255,255,0.1)" /><path d="M12 7v10M7.5 9.5l4.5 2.5 4.5-2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" /></svg>
              : <Stethoscope size={26} className="text-white" />
            }
          </div>
        </div>
        <h1 className="text-2xl font-black tracking-[0.2em] text-white uppercase">KANDA PALU</h1>
      </div>

      {/* SPACE SWITCHER */}
      <div className="relative z-10 flex gap-1 p-1 rounded-2xl border border-white/8 mb-6"
        style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)", opacity: mounted ? 1 : 0, transition: "opacity .6s ease .1s" }}>
        {([["citizen", "Espace Citoyen"], ["medical", "Espace Médical"]] as [Space, string][]).map(([s, label]) => (
          <button key={s} onClick={() => { setSpace(s); setMode("register"); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-300
              ${space === s ? `bg-gradient-to-r ${s === "citizen" ? "from-sky-500 to-blue-600" : "from-emerald-500 to-teal-600"} text-white shadow-lg` : "text-slate-500 hover:text-slate-300"}`}>
            {s === "citizen" ? <User size={13} /> : <Stethoscope size={13} />}
            {label}
          </button>
        ))}
      </div>

      {/* CARD */}
      <div className="relative z-10 w-full max-w-md transition-all duration-700"
        style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(16px)" }}>
        <div className="rounded-3xl border border-white/8 overflow-hidden"
          style={{
            background: "linear-gradient(145deg,rgba(255,255,255,0.055) 0%,rgba(255,255,255,0.02) 100%)",
            backdropFilter: "blur(28px)",
            boxShadow: "0 40px 100px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.07)",
          }}>
          {/* Tabs */}
          <div className="flex border-b border-white/6 relative">
            <div className={`absolute bottom-0 h-0.5 bg-gradient-to-r ${accentGrad} rounded-full transition-all duration-300`}
              style={{ left: mode === "register" ? "0%" : "50%", width: "50%" }} />
            {(["register", "login"] as AuthMode[]).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-4 text-[11px] font-bold tracking-[0.12em] uppercase transition-colors duration-200 ${mode === m ? "text-white" : "text-slate-600 hover:text-slate-400"}`}>
                {m === "register" ? "Créer un compte" : "Se connecter"}
              </button>
            ))}
          </div>

          <div className="px-6 py-6">
            {/* Heading */}
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1">
                {isCitizen ? <User size={14} className="text-sky-400" /> : <Stethoscope size={14} className="text-emerald-400" />}
                <span className={`text-[10px] font-black tracking-[0.15em] uppercase ${isCitizen ? "text-sky-400" : "text-emerald-400"}`}>
                  {isCitizen ? "Espace Citoyen" : "Espace Médical"}
                </span>
              </div>
              <h2 className="text-lg font-black text-white">
                {mode === "register"
                  ? isCitizen ? "Créez votre compte 👋" : "Inscription professionnelle 🩺"
                  : isCitizen ? "Content de vous revoir" : "Accès professionnel sécurisé"}
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                {mode === "register"
                  ? isCitizen ? "Rejoignez la plateforme de santé publique communautaire." : "Créez votre profil médical certifié."
                  : isCitizen ? "Connectez-vous à votre espace citoyen." : "Accédez à votre tableau de bord médical."}
              </p>
            </div>

            {/* Form */}
            <div key={`${space}-${mode}`} style={{ animation: "fadeSlideIn .25s ease forwards" }}>
              {isCitizen
                ? mode === "register" ? <CitizenRegister /> : <CitizenLogin />
                : mode === "register" ? <MedicalRegister /> : <MedicalLogin />}
            </div>
          </div>
        </div>

        {/* Switch mode */}
        <p className="text-center text-sm text-slate-600 mt-4">
          {mode === "register" ? "Déjà un compte ?" : "Pas encore de compte ?"}{" "}
          <button onClick={() => setMode(mode === "register" ? "login" : "register")}
            className={`font-semibold transition ${isCitizen ? "text-sky-400 hover:text-sky-300" : "text-emerald-400 hover:text-emerald-300"}`}>
            {mode === "register" ? "Se connecter" : "Créer un compte"}
          </button>
        </p>
      </div>

      {/* FOOTER */}
      <div className="relative z-10 mt-7 text-center" style={{ opacity: mounted ? 1 : 0, transition: "opacity .6s ease .3s" }}>
        <div className="flex items-center justify-center gap-4 mb-2">
          {[{ icon: <Shield size={11} />, l: "Données chiffrées" }, { icon: <CheckCircle size={11} />, l: "Certifié OMS" }, { icon: <Activity size={11} />, l: "RGPD conforme" }].map(({ icon, l }) => (
            <div key={l} className="flex items-center gap-1 text-slate-700 text-[10px] font-semibold uppercase tracking-wide">{icon}{l}</div>
          ))}
        </div>
        <p className="text-slate-700 text-[11px]">© 2024 KANDA PALU · Plateforme Intégrée de Lutte contre le Paludisme</p>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}