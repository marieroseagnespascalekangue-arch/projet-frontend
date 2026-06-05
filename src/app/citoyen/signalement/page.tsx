"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Home, User, Thermometer, Wind, Battery, Brain,
  Shield, Phone, Send, ChevronRight, CheckCircle,
  Droplets, Eye, Zap, Heart, ArrowLeft, Stethoscope,
  AlertCircle, Clock, MapPin, Star,
} from "lucide-react";
import { useSignalementStore } from "@/store/signalementStore";

// ─── DATA ─────────────────────────────────────────────────────────────────────
const symptomes = [
  { id: "fievre",    label: "Fièvre",         desc: "Température > 38°C",       icon: Thermometer, gradient: "from-red-500 to-orange-500",    accent: "#ef4444", border: "rgba(239,68,68,0.25)",   bg: "rgba(239,68,68,0.06)"   },
  { id: "toux",      label: "Toux",            desc: "Sèche ou grasse",          icon: Wind,        gradient: "from-blue-500 to-cyan-500",     accent: "#38bdf8", border: "rgba(56,189,248,0.25)",  bg: "rgba(56,189,248,0.06)"  },
  { id: "fatigue",   label: "Fatigue",         desc: "Faiblesse générale",       icon: Battery,     gradient: "from-yellow-500 to-amber-500",  accent: "#f59e0b", border: "rgba(245,158,11,0.25)",  bg: "rgba(245,158,11,0.06)"  },
  { id: "maux_tete", label: "Maux de tête",    desc: "Douleur persistante",      icon: Brain,       gradient: "from-purple-500 to-violet-500", accent: "#a78bfa", border: "rgba(167,139,250,0.25)", bg: "rgba(167,139,250,0.06)" },
  { id: "nausee",    label: "Nausées",         desc: "Vomissements possibles",   icon: Droplets,    gradient: "from-teal-500 to-emerald-500",  accent: "#34d399", border: "rgba(52,211,153,0.25)",  bg: "rgba(52,211,153,0.06)"  },
  { id: "vision",    label: "Troubles vision", desc: "Flou, douleurs oculaires", icon: Eye,         gradient: "from-indigo-500 to-blue-500",   accent: "#818cf8", border: "rgba(129,140,248,0.25)", bg: "rgba(129,140,248,0.06)" },
  { id: "frissons",  label: "Frissons",        desc: "Tremblements & froid",     icon: Zap,         gradient: "from-sky-500 to-blue-500",      accent: "#0ea5e9", border: "rgba(14,165,233,0.25)",  bg: "rgba(14,165,233,0.06)"  },
  { id: "douleur",   label: "Douleurs corps",  desc: "Courbatures générales",    icon: Heart,       gradient: "from-pink-500 to-rose-500",     accent: "#f472b6", border: "rgba(244,114,182,0.25)", bg: "rgba(244,114,182,0.06)" },
];

const durees = [
  { id: "1j",  label: "1",   sub: "Jour"  },
  { id: "2-3", label: "2-3", sub: "Jours" },
  { id: "4-7", label: "4-7", sub: "Jours" },
  { id: "7+",  label: "7+",  sub: "Jours" },
];

const intensites = [
  { id: "leger",   label: "Légère",  dot: "#34d399", desc: "Gêne mineure, activités normales"             },
  { id: "modere",  label: "Modérée", dot: "#f59e0b", desc: "Gêne notable, certaines activités difficiles" },
  { id: "severe",  label: "Sévère",  dot: "#fb923c", desc: "Difficultés importantes, repos nécessaire"    },
  { id: "extreme", label: "Extrême", dot: "#ef4444", desc: "Incapacité totale, consultation urgente"      },
];

const tranches = ["< 18 ans", "18-30 ans", "31-45 ans", "46-60 ans", "61-75 ans", "> 75 ans"];

// ─── STEP BAR ─────────────────────────────────────────────────────────────────
function StepBar({ step }: { step: number }) {
  const steps = ["Symptômes", "Intensité", "Profil", "Résumé"];
  return (
    <div className="flex items-center w-full mb-8">
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = step > idx;
        const active = step === idx;
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all duration-300
                ${done   ? "bg-gradient-to-br from-cyan-400 to-sky-600 text-white shadow-lg shadow-cyan-500/30" :
                  active ? "text-white ring-2 ring-sky-400/50" : "text-slate-600"}`}
                style={active ? { background: "rgba(56,189,248,0.15)", border: "1px solid rgba(56,189,248,0.3)" } :
                       !done  ? { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" } : {}}>
                {done ? <CheckCircle size={14} /> : idx}
              </div>
              <span className={`text-[9px] font-bold tracking-wide uppercase whitespace-nowrap
                ${active ? "text-sky-400" : done ? "text-cyan-500" : "text-slate-600"}`}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 h-0.5 mx-1 mb-4 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                <div className={`h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all duration-700 ${done ? "w-full" : "w-0"}`} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── SUCCESS ──────────────────────────────────────────────────────────────────
function SuccessScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 40%,#040d1a 100%)" }}>
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10 blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)", animationDuration: "4s" }} />
      </div>
      <div className="relative mb-8 z-10">
        <div className="absolute inset-0 w-32 h-32 rounded-full animate-ping opacity-20"
          style={{ background: "#34d399", animationDuration: "2s" }} />
        <div className="absolute inset-2 w-28 h-28 rounded-full animate-ping opacity-10"
          style={{ background: "#34d399", animationDuration: "2.5s" }} />
        <div className="relative w-24 h-24 rounded-full flex items-center justify-center shadow-2xl"
          style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)", boxShadow: "0 0 40px rgba(52,211,153,0.4)" }}>
          <CheckCircle size={44} className="text-white" strokeWidth={2.5} />
        </div>
      </div>
      <h2 className="relative z-10 text-3xl font-black text-white mb-3 tracking-tight">Rapport envoyé !</h2>
      <p className="relative z-10 text-slate-400 text-sm leading-relaxed max-w-xs mb-4">
        Merci pour votre contribution anonyme. Votre signalement aide à protéger votre communauté.
      </p>
      <div className="relative z-10 flex items-center gap-2 mb-10">
        {[...Array(5)].map((_, i) => <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />)}
        <span className="text-slate-600 text-xs ml-1">Impact communautaire</span>
      </div>
      <div className="relative z-10 grid grid-cols-3 gap-3 w-full max-w-sm mb-10">
        {[{ value: "2 847", label: "Signalements ce mois" }, { value: "98%", label: "Anonymat garanti" }, { value: "< 24h", label: "Analyse des données" }].map(({ value, label }) => (
          <div key={label} className="rounded-2xl p-3 text-center border border-white/6" style={{ background: "rgba(255,255,255,0.04)" }}>
            <p className="text-white font-black text-lg leading-none">{value}</p>
            <p className="text-slate-600 text-[10px] mt-1 leading-tight">{label}</p>
          </div>
        ))}
      </div>
      <Link href="/citoyen/accueil"
        className="relative z-10 flex items-center gap-2 text-white font-bold px-8 py-3.5 rounded-2xl text-sm tracking-wide shadow-xl hover:scale-105 active:scale-95 transition-transform"
        style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)", boxShadow: "0 8px 24px rgba(52,211,153,0.3)" }}>
        <Home size={16} /> Retour à l'accueil
      </Link>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function SignalementPage() {
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [duree, setDuree] = useState("2-3");
  const [intensite, setIntensite] = useState("modere");
  const [tranche, setTranche] = useState("");
  const [zone, setZone] = useState("");
  const [notes, setNotes] = useState("");
  // ✅ Identité citoyen
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [mounted, setMounted] = useState(false);

  const addSignalement = useSignalementStore(s => s.addSignalement);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const toggle = (id: string) =>
    setSelected((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);

  // ✅ Soumettre → sauvegarder dans le store partagé
  const handleSubmit = () => {
    const selectedLabels = selected.map(id => symptomes.find(s => s.id === id)?.label ?? id);
    const dureeObj = durees.find(d => d.id === duree);
    const intensiteObj = intensites.find(i => i.id === intensite);
    addSignalement({
      prenom: prenom.trim() || "Anonyme",
      nom: nom.trim() || "",
      tranche,
      zone,
      symptomes: selected,
      symptomesLabels: selectedLabels,
      duree,
      dureeLabel: dureeObj ? `${dureeObj.label} ${dureeObj.sub}` : duree,
      intensite,
      intensiteLabel: intensiteObj?.label ?? intensite,
      notes,
    });
    setSubmitted(true);
  };

  if (submitted) return <SuccessScreen />;

  return (
    <div className="min-h-screen"
      style={{
        // ✅ MÊME FOND BLEU NUIT que toutes les autres pages
        background: "linear-gradient(160deg,#020b18 0%,#050f1e 40%,#040d1a 70%,#020a16 100%)",
        fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif",
      }}>

      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.05] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "8s" }} />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-[0.03] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)", animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute inset-0 opacity-[0.015]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }} />
      </div>

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 border-b border-white/6"
        style={{ background: "rgba(2,11,24,0.88)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-2xl mx-auto px-5 h-14 flex items-center justify-between">
          {/* LEFT */}
          <div className="flex items-center gap-3">
            <Link href="/citoyen/accueil"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all group text-xs font-bold">
              <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform duration-200" />
              Accueil
            </Link>
            <div className="w-px h-4 bg-white/10" />
            <Link href="/citoyen/accueil" className="flex items-center gap-2 group">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Home size={13} className="text-white" />
              </div>
              <span className="font-black tracking-[0.18em] text-white text-sm uppercase hidden sm:block">KANDA PALU</span>
            </Link>
          </div>
          {/* RIGHT */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500">Étape {step}/4</span>
            <button className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <User size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-2xl mx-auto px-5 py-8 pb-20"
        style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(12px)", transition: "all .5s ease" }}>

        {/* HERO BAND */}
        <div className="relative rounded-3xl overflow-hidden mb-8 p-6 border border-white/8"
          style={{ background: "linear-gradient(135deg,#0f1f35 0%,#1a3a5c 60%,#1a6eb5 100%)" }}>
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-cyan-400/8 -translate-y-12 translate-x-12" />
          <div className="absolute bottom-0 left-0 w-28 h-28 rounded-full bg-white/4 translate-y-10 -translate-x-8" />
          <div className="relative flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0" style={{ backdropFilter: "blur(8px)" }}>
              <Stethoscope size={22} className="text-cyan-300" />
            </div>
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] text-cyan-400 uppercase mb-1">Signalement Rapide</p>
              <h1 className="text-xl font-black text-white leading-tight mb-1">Partagez votre état de santé</h1>
              <p className="text-sm text-white/40 leading-relaxed">Anonyme · Sécurisé · Utile pour votre communauté</p>
            </div>
          </div>
          {/* Progress bar */}
          <div className="relative mt-5 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
            <div className="h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${(step / 4) * 100}%`, background: "linear-gradient(90deg,#34d399,#38bdf8)" }} />
          </div>
        </div>

        <StepBar step={step} />

        {/* ═══════════════════════════════
            STEP 1 — Symptômes
        ═══════════════════════════════ */}
        {step === 1 && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-black text-white mb-1">Quels symptômes ressentez-vous ?</h2>
              <p className="text-sm text-slate-500">Sélectionnez tous les symptômes qui s'appliquent.</p>
            </div>

            {/* Symptômes grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {symptomes.map(({ id, label, desc, icon: Icon, gradient, accent, border, bg }) => {
                const on = selected.includes(id);
                return (
                  <button key={id} onClick={() => toggle(id)}
                    className="relative flex flex-col items-start gap-3 p-4 rounded-2xl border-2 transition-all duration-200 text-left group hover:-translate-y-0.5"
                    style={{
                      background: on ? bg : "rgba(255,255,255,0.025)",
                      borderColor: on ? border : "rgba(255,255,255,0.06)",
                      boxShadow: on ? `0 4px 20px ${accent}18` : "none",
                    }}>
                    {/* Selected check */}
                    {on && (
                      <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: accent }}>
                        <CheckCircle size={12} className="text-white" strokeWidth={3} />
                      </div>
                    )}
                    {/* Top stripe */}
                    {on && <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: `linear-gradient(90deg,${accent},transparent)` }} />}

                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${gradient} shadow-sm`}>
                      <Icon size={18} className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-bold leading-snug" style={{ color: on ? accent : "#e2e8f0" }}>{label}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Durée */}
            <div className="rounded-2xl border border-white/6 p-5 mb-6" style={{ background: "rgba(255,255,255,0.025)" }}>
              <div className="flex items-center gap-2 mb-4">
                <Clock size={14} className="text-sky-400" />
                <p className="text-[10px] font-black tracking-[0.15em] text-slate-500 uppercase">Durée des symptômes</p>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {durees.map(({ id, label, sub }) => (
                  <button key={id} onClick={() => setDuree(id)}
                    className="flex flex-col items-center py-3.5 rounded-xl border transition-all duration-200"
                    style={{
                      background: duree === id ? "linear-gradient(135deg,#0ea5e9,#2563eb)" : "rgba(255,255,255,0.03)",
                      borderColor: duree === id ? "rgba(14,165,233,0.5)" : "rgba(255,255,255,0.06)",
                      boxShadow: duree === id ? "0 4px 16px rgba(14,165,233,0.25)" : "none",
                    }}>
                    <span className="text-lg font-black leading-none" style={{ color: duree === id ? "#fff" : "#94a3b8" }}>{label}</span>
                    <span className="text-[10px] mt-1 font-semibold" style={{ color: duree === id ? "rgba(255,255,255,0.6)" : "#475569" }}>{sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => setStep(2)} disabled={selected.length === 0}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-sm tracking-wide text-white transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: selected.length > 0 ? "0 8px 24px rgba(14,165,233,0.3)" : "none" }}>
              Continuer — Étape 2 <ChevronRight size={17} />
            </button>
            {selected.length === 0 && <p className="text-center text-xs text-slate-600 mt-2">Sélectionnez au moins un symptôme</p>}

            <Link href="/citoyen/accueil"
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-white/8 text-slate-500 hover:text-white hover:border-white/15 hover:bg-white/5 transition-all duration-200 text-sm font-bold group">
              <Home size={14} className="group-hover:scale-110 transition-transform" />
              Retourner à l'accueil
            </Link>
          </div>
        )}

        {/* ═══════════════════════════════
            STEP 2 — Intensité
        ═══════════════════════════════ */}
        {step === 2 && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-black text-white mb-1">Quelle est l'intensité ?</h2>
              <p className="text-sm text-slate-500">Évaluez l'intensité globale de vos symptômes.</p>
            </div>
            <div className="space-y-3 mb-6">
              {intensites.map(({ id, label, dot, desc }) => {
                const on = intensite === id;
                return (
                  <button key={id} onClick={() => setIntensite(id)}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 text-left"
                    style={{
                      background: on ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.025)",
                      borderColor: on ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.06)",
                      boxShadow: on ? "0 4px 20px rgba(0,0,0,0.3)" : "none",
                    }}>
                    <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ background: dot, boxShadow: on ? `0 0 10px ${dot}` : "none" }} />
                    <div className="flex-1">
                      <p className="text-sm font-bold" style={{ color: on ? "#f1f5f9" : "#94a3b8" }}>{label}</p>
                      <p className="text-xs mt-0.5 text-slate-600">{desc}</p>
                    </div>
                    {on && <CheckCircle size={16} className="text-sky-400 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>

            {intensite === "extreme" && (
              <div className="rounded-2xl border border-red-500/20 p-4 flex gap-3 mb-6"
                style={{ background: "rgba(239,68,68,0.05)" }}>
                <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-black text-red-400 uppercase tracking-wide mb-1">Urgence médicale</p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    En cas de symptômes extrêmes, appelez immédiatement le <strong className="text-slate-300">15 (SAMU)</strong> ou les services d'urgence locaux.
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setStep(1)}
                className="flex items-center gap-1.5 px-5 py-4 rounded-2xl border border-white/10 text-slate-400 font-bold text-sm hover:text-white hover:border-white/20 hover:bg-white/5 transition-all">
                <ArrowLeft size={15} /> Retour
              </button>
              <button onClick={() => setStep(3)}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-sm tracking-wide text-white hover:scale-[1.01] active:scale-[0.99] transition-all"
                style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 8px 24px rgba(14,165,233,0.25)" }}>
                Continuer — Étape 3 <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════
            STEP 3 — Profil
        ═══════════════════════════════ */}
        {step === 3 && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-black text-white mb-1">Votre profil anonyme</h2>
              <p className="text-sm text-slate-500">Ces informations aident à comprendre les tendances de santé.</p>
            </div>

            {/* Tranche d'âge */}
            <div className="rounded-2xl border border-white/6 p-5 mb-4" style={{ background: "rgba(255,255,255,0.025)" }}>
              <div className="flex items-center gap-2 mb-4">
                <User size={14} className="text-sky-400" />
                <p className="text-[10px] font-black tracking-[0.15em] text-slate-500 uppercase">Tranche d'âge</p>
                <span className="ml-auto text-[10px] text-slate-700 font-medium">Optionnel</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {tranches.map((a) => (
                  <button key={a} onClick={() => setTranche(a)}
                    className="py-2.5 rounded-xl border text-xs font-bold transition-all"
                    style={{
                      background: tranche === a ? "linear-gradient(135deg,#0ea5e9,#2563eb)" : "rgba(255,255,255,0.03)",
                      borderColor: tranche === a ? "rgba(14,165,233,0.5)" : "rgba(255,255,255,0.06)",
                      color: tranche === a ? "#fff" : "#64748b",
                    }}>
                    {a}
                  </button>
                ))}
              </div>
            </div>

            {/* Zone */}
            <div className="rounded-2xl border border-white/6 p-5 mb-4" style={{ background: "rgba(255,255,255,0.025)" }}>
              <div className="flex items-center gap-2 mb-3">
                <User size={14} className="text-sky-400" />
                <p className="text-[10px] font-black tracking-[0.15em] text-slate-500 uppercase">Votre identité</p>
                <span className="ml-auto text-[10px] text-slate-700 font-medium">Optionnel</span>
              </div>
              <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                Renseignez votre nom pour que votre signalement soit transmis au dossier médical. Sinon, il restera anonyme.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative flex items-center rounded-xl border border-white/8 bg-white/[0.04] focus-within:border-sky-400/40 transition-all">
                  <User size={13} className="ml-3.5 text-slate-600 flex-shrink-0" />
                  <input type="text" value={prenom} onChange={e => setPrenom(e.target.value)}
                    placeholder="Prénom"
                    className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-slate-700 focus:outline-none" />
                </div>
                <div className="relative flex items-center rounded-xl border border-white/8 bg-white/[0.04] focus-within:border-sky-400/40 transition-all">
                  <User size={13} className="ml-3.5 text-slate-600 flex-shrink-0" />
                  <input type="text" value={nom} onChange={e => setNom(e.target.value)}
                    placeholder="Nom de famille"
                    className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-slate-700 focus:outline-none" />
                </div>
              </div>
            </div>

            {/* Zone */}
            <div className="rounded-2xl border border-white/6 p-5 mb-4" style={{ background: "rgba(255,255,255,0.025)" }}>
              <div className="flex items-center gap-2 mb-3">
                <MapPin size={14} className="text-sky-400" />
                <p className="text-[10px] font-black tracking-[0.15em] text-slate-500 uppercase">Zone géographique</p>
                <span className="ml-auto text-[10px] text-slate-700 font-medium">Optionnel</span>
              </div>
              <div className="relative flex items-center rounded-xl border border-white/8 bg-white/[0.04] focus-within:border-sky-400/40 transition-all">
                <MapPin size={14} className="ml-3.5 text-slate-600 flex-shrink-0" />
                <input type="text" value={zone} onChange={(e) => setZone(e.target.value)}
                  placeholder="Ex: Quartier Nord, Springfield…"
                  className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-slate-700 focus:outline-none" />
              </div>
            </div>

            {/* Notes */}
            <div className="rounded-2xl border border-white/6 p-5 mb-6" style={{ background: "rgba(255,255,255,0.025)" }}>
              <div className="flex items-center gap-2 mb-3">
                <Stethoscope size={14} className="text-sky-400" />
                <p className="text-[10px] font-black tracking-[0.15em] text-slate-500 uppercase">Notes additionnelles</p>
                <span className="ml-auto text-[10px] text-slate-700 font-medium">Optionnel</span>
              </div>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Décrivez vos symptômes en détail, leur évolution, contexte particulier…"
                rows={4}
                className="w-full rounded-xl border border-white/8 bg-white/[0.04] focus:border-sky-400/40 px-4 py-3 text-sm text-white placeholder-slate-700 focus:outline-none resize-none transition-all" />
              <p className="text-right text-[10px] text-slate-700 mt-1">{notes.length}/500</p>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)}
                className="flex items-center gap-1.5 px-5 py-4 rounded-2xl border border-white/10 text-slate-400 font-bold text-sm hover:text-white hover:border-white/20 hover:bg-white/5 transition-all">
                <ArrowLeft size={15} /> Retour
              </button>
              <button onClick={() => setStep(4)}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-sm tracking-wide text-white hover:scale-[1.01] active:scale-[0.99] transition-all"
                style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 8px 24px rgba(14,165,233,0.25)" }}>
                Voir le résumé <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════
            STEP 4 — Résumé
        ═══════════════════════════════ */}
        {step === 4 && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-black text-white mb-1">Résumé du signalement</h2>
              <p className="text-sm text-slate-500">Vérifiez vos informations avant d'envoyer.</p>
            </div>

            {/* Summary card */}
            <div className="rounded-3xl border border-white/8 overflow-hidden mb-4" style={{ background: "rgba(255,255,255,0.03)" }}>
              {/* Header */}
              <div className="px-5 py-4 border-b border-white/6 flex items-center gap-3"
                style={{ background: "linear-gradient(135deg,rgba(14,165,233,0.08),rgba(37,99,235,0.05))" }}>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-md"
                  style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
                  <Stethoscope size={18} className="text-white" />
                </div>
                <div>
                  <p className="text-xs font-black text-sky-400 tracking-wide">RAPPORT MÉDICAL ANONYME</p>
                  <p className="text-[11px] text-slate-500">{new Date().toLocaleDateString("fr-FR", { dateStyle: "long" })}</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5 rounded-full px-2.5 py-1 border border-emerald-400/20"
                  style={{ background: "rgba(52,211,153,0.08)" }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-bold text-emerald-400">Anonyme</span>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* Symptômes */}
                <div>
                  <p className="text-[10px] font-black tracking-widest text-slate-600 uppercase mb-2">Symptômes</p>
                  <div className="flex flex-wrap gap-2">
                    {selected.map((id) => {
                      const s = symptomes.find((s) => s.id === id)!;
                      return (
                        <span key={id} className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border"
                          style={{ color: s.accent, background: s.bg, borderColor: s.border }}>
                          <s.icon size={11} />{s.label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <p className="text-[10px] font-black tracking-widest text-slate-600 uppercase mb-1">Durée</p>
                    <p className="text-sm font-bold text-slate-200">
                      {durees.find((d) => d.id === duree)?.label} {durees.find((d) => d.id === duree)?.sub}
                    </p>
                  </div>
                  <div className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <p className="text-[10px] font-black tracking-widests text-slate-600 uppercase mb-1">Intensité</p>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: intensites.find((i) => i.id === intensite)?.dot }} />
                      <p className="text-sm font-bold text-slate-200">{intensites.find((i) => i.id === intensite)?.label}</p>
                    </div>
                  </div>
                </div>

                {(tranche || zone || prenom || nom) && (
                  <div className="grid grid-cols-2 gap-3">
                    {(prenom || nom) && (
                      <div className="rounded-xl p-3 border border-white/5 col-span-2" style={{ background: "rgba(56,189,248,0.04)", borderColor: "rgba(56,189,248,0.15)" }}>
                        <p className="text-[10px] font-black tracking-widests text-sky-400 uppercase mb-1">Patient identifié</p>
                        <p className="text-sm font-bold text-white">{prenom} {nom}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Ce signalement sera visible dans l'espace médical</p>
                      </div>
                    )}
                    {tranche && (
                      <div className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.03)" }}>
                        <p className="text-[10px] font-black tracking-widests text-slate-600 uppercase mb-1">Âge</p>
                        <p className="text-sm font-bold text-slate-200">{tranche}</p>
                      </div>
                    )}
                    {zone && (
                      <div className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.03)" }}>
                        <p className="text-[10px] font-black tracking-widests text-slate-600 uppercase mb-1">Zone</p>
                        <p className="text-sm font-bold text-slate-200 truncate">{zone}</p>
                      </div>
                    )}
                  </div>
                )}

                {notes && (
                  <div className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.03)" }}>
                    <p className="text-[10px] font-black tracking-widests text-slate-600 uppercase mb-1">Notes</p>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Confidentialité */}
            <div className="rounded-2xl border border-sky-500/15 p-4 flex gap-3 mb-6"
              style={{ background: "rgba(56,189,248,0.04)" }}>
              <Shield size={16} className="text-sky-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-black tracking-widest text-sky-400 uppercase mb-1">Confidentialité & Confiance</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Votre rapport est totalement anonyme. Les données sont utilisées uniquement pour la surveillance épidémiologique. Aucune donnée personnelle n'est collectée sans consentement.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(3)}
                className="flex items-center gap-1.5 px-5 py-4 rounded-2xl border border-white/10 text-slate-400 font-bold text-sm hover:text-white hover:border-white/20 hover:bg-white/5 transition-all">
                <ArrowLeft size={15} /> Retour
              </button>
              <button onClick={handleSubmit}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-sm tracking-wide text-white hover:scale-[1.01] active:scale-[0.99] transition-all"
                style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 8px 28px rgba(14,165,233,0.3)" }}>
                <Send size={16} /> Envoyer le rapport
              </button>
            </div>

            <div className="flex items-center gap-2 justify-center mt-6">
              <Phone size={12} className="text-slate-700 flex-shrink-0" />
              <p className="text-xs text-slate-600 text-center leading-relaxed">
                Urgence médicale ? Appelez immédiatement les services de secours.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}