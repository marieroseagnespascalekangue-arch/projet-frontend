"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Activity, BarChart3, Bell, ChevronLeft, ChevronRight,
  AlertTriangle, FileText, Users, MapPin, Settings,
  LogOut, Shield, X, CheckCircle, TrendingUp,
  TrendingDown, Minus, Clock, Eye, Download,
  RefreshCw, Filter, Search, Zap, Heart,
  Thermometer, Droplets, Bug, Wind, Calendar,
  ArrowUpRight, Info, Plus, MoreHorizontal,
  Radio, Wifi, WifiOff, Signal, FlaskConical,
} from "lucide-react";
import { useMedicalStore } from "@/store/medicalStore";
import NotificationBell from "@/components/medical/NotificationBell";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type NavSection = "dashboard" | "surveillance" | "rapports" | "districts" | "alertes" | "patients" | "parametres";
type AlertNiveau = "critique" | "eleve" | "modere" | "info";
type AgentStatut = "actif" | "repos" | "urgence" | "hors-ligne";

interface CasSignale {
  id: string; patient: string; age: number; quartier: string;
  maladie: string; statut: "nouveau" | "suivi" | "gueri" | "hospitalise";
  date: string; agent: string; transmission: number;
}
interface AlerteSurveillance {
  id: string; titre: string; description: string;
  niveau: AlertNiveau; quartier: string; cas: number;
  time: string; active: boolean;
}
interface AgentTerrain {
  id: string; nom: string; initials: string; zone: string;
  statut: AgentStatut; casTraites: number; signal: number;
  lastReport: string;
}

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const niveauConfig: Record<AlertNiveau, { label: string; color: string; bg: string; border: string }> = {
  critique: { label: "Critique",  color: "#ef4444", bg: "rgba(239,68,68,0.1)",  border: "rgba(239,68,68,0.25)"  },
  eleve:    { label: "Élevé",     color: "#fb923c", bg: "rgba(251,146,60,0.1)", border: "rgba(251,146,60,0.25)" },
  modere:   { label: "Modéré",    color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.25)" },
  info:     { label: "Info",      color: "#38bdf8", bg: "rgba(56,189,248,0.1)", border: "rgba(56,189,248,0.25)" },
};

const casStatutConfig: Record<string, { label: string; color: string; bg: string }> = {
  nouveau:     { label: "Nouveau",       color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
  suivi:       { label: "En suivi",      color: "#38bdf8", bg: "rgba(56,189,248,0.1)"  },
  gueri:       { label: "Guéri",         color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  hospitalise: { label: "Hospitalisé",   color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
};

const agentStatutConfig: Record<AgentStatut, { label: string; color: string; icon: React.ReactNode }> = {
  actif:       { label: "Actif",      color: "#34d399", icon: <Radio size={10}/>    },
  repos:       { label: "En repos",   color: "#64748b", icon: <Minus size={10}/>    },
  urgence:     { label: "Urgence",    color: "#ef4444", icon: <Zap size={10}/>      },
  "hors-ligne":{ label: "Hors ligne", color: "#334155", icon: <WifiOff size={10}/>  },
};

// ─── DATA ─────────────────────────────────────────────────────────────────────
const maladies = ["Paludisme", "Grippe", "Typhoïde", "Dengue", "Hépatite A", "COVID-19"];
const couleursMaladies: Record<string, string> = {
  "Paludisme": "#ef4444", "Grippe": "#38bdf8", "Typhoïde": "#f59e0b",
  "Dengue": "#fb923c", "Hépatite A": "#a78bfa", "COVID-19": "#34d399",
};

const weeklyTrend = [
  { day: "Lun", palu: 24, grippe: 18, typhoid: 8,  dengue: 5  },
  { day: "Mar", palu: 31, grippe: 22, typhoid: 10, dengue: 7  },
  { day: "Mer", palu: 19, grippe: 28, typhoid: 6,  dengue: 4  },
  { day: "Jeu", palu: 42, grippe: 16, typhoid: 12, dengue: 9  },
  { day: "Ven", palu: 38, grippe: 20, typhoid: 9,  dengue: 11 },
  { day: "Sam", palu: 55, grippe: 14, typhoid: 15, dengue: 8  },
  { day: "Dim", palu: 47, grippe: 19, typhoid: 11, dengue: 6  },
];

const alertesSurveillance: AlerteSurveillance[] = [
  { id: "A1", titre: "Cluster Paludisme — Akwa Nord",      description: "82 cas confirmés en 48h. Taux de transmission R=2.1. Équipes déployées.", niveau: "critique", quartier: "Akwa",    cas: 82, time: "Il y a 12 min", active: true  },
  { id: "A2", titre: "Pic grippal inhabituel — Deido",     description: "Hausse de 340% des consultations grippes. Surveillance sentinelle activée.",niveau: "eleve",    quartier: "Deido",   cas: 31, time: "Il y a 2h",    active: true  },
  { id: "A3", titre: "Cas groupés fièvre typhoïde",        description: "5 cas liés à une même source hydrique — investigation en cours.",           niveau: "modere",   quartier: "Bali",    cas: 5,  time: "Il y a 4h",    active: true  },
  { id: "A4", titre: "Mise à jour protocole OMS",          description: "Nouvelles directives traitement paludisme — formation agents requise.",      niveau: "info",     quartier: "Global",  cas: 0,  time: "Ce matin",     active: false },
];

const casSurveillance: CasSignale[] = [
  { id: "C001", patient: "J. Mbarga",    age: 34, quartier: "Akwa",     maladie: "Paludisme",  statut: "hospitalise", date: "Auj. 09h15", agent: "Dr. K. Biya",  transmission: 2.1 },
  { id: "C002", patient: "F. Diallo",    age: 28, quartier: "Bonanjo",  maladie: "Grippe",     statut: "suivi",       date: "Auj. 10h30", agent: "Inf. A. Ngo",  transmission: 0.8 },
  { id: "C003", patient: "P. Ekani",     age: 52, quartier: "Deido",    maladie: "Typhoïde",   statut: "gueri",       date: "Hier 16h",   agent: "Dr. M. Foe",   transmission: 0.3 },
  { id: "C004", patient: "A. Mohamadou", age: 19, quartier: "Bali",     maladie: "Paludisme",  statut: "suivi",       date: "Hier 14h",   agent: "Dr. K. Biya",  transmission: 1.4 },
  { id: "C005", patient: "C. Fouda",     age: 45, quartier: "New Bell", maladie: "Hépatite A", statut: "hospitalise", date: "Auj. 08h",   agent: "Inf. R. Seme", transmission: 1.9 },
  { id: "C006", patient: "R. Tchamba",   age: 31, quartier: "Makepe",   maladie: "Grippe",     statut: "gueri",       date: "Il y a 2j",  agent: "Dr. M. Foe",   transmission: 0.6 },
  { id: "C007", patient: "I. Hamidou",   age: 67, quartier: "Ndokoti",  maladie: "Paludisme",  statut: "hospitalise", date: "Auj. 11h45", agent: "Dr. K. Biya",  transmission: 2.4 },
  { id: "C008", patient: "N. Essomba",   age: 23, quartier: "Bepanda",  maladie: "Dengue",     statut: "nouveau",     date: "Hier 09h30", agent: "Inf. A. Ngo",  transmission: 1.1 },
];

const agentsTerrain: AgentTerrain[] = [
  { id: "AG1", nom: "Dr. Kotto Biya",      initials: "KB", zone: "Akwa / Bonanjo",    statut: "urgence",     casTraites: 24, signal: 95, lastReport: "Il y a 5 min"  },
  { id: "AG2", nom: "Inf. Aline Ngo",      initials: "AN", zone: "Deido / Bepanda",   statut: "actif",       casTraites: 18, signal: 88, lastReport: "Il y a 18 min" },
  { id: "AG3", nom: "Dr. Marc Foe",        initials: "MF", zone: "Bali / New Bell",   statut: "actif",       casTraites: 31, signal: 72, lastReport: "Il y a 32 min" },
  { id: "AG4", nom: "Inf. Rose Seme",      initials: "RS", zone: "Makepe / Ndokoti",  statut: "repos",       casTraites: 9,  signal: 60, lastReport: "Il y a 2h"     },
  { id: "AG5", nom: "Dr. Paul Nkeng",      initials: "PN", zone: "Logpom / Bonassama",statut: "actif",       casTraites: 14, signal: 91, lastReport: "Il y a 12 min" },
  { id: "AG6", nom: "Inf. Sylvie Ebode",   initials: "SE", zone: "Cité des Palmiers", statut: "hors-ligne",  casTraites: 0,  signal: 0,  lastReport: "Il y a 8h"     },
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

function useCountUp(target: number, active: boolean, duration = 900) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let s = 0; const step = target / (duration / 16);
    const t = setInterval(() => {
      s += step;
      if (s >= target) { setVal(target); clearInterval(t); }
      else setVal(Math.floor(s));
    }, 16);
    return () => clearInterval(t);
  }, [target, active, duration]);
  return val;
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

// Live pulse indicator
function LivePulse({ color = "#34d399" }: { color?: string }) {
  return (
    <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60" style={{ background: color, animationDuration: "1.5s" }} />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: color }} />
    </span>
  );
}

// Signal bar
function SignalBar({ value }: { value: number }) {
  const bars = [25, 50, 75, 100];
  const color = value === 0 ? "#334155" : value < 50 ? "#f59e0b" : value < 80 ? "#38bdf8" : "#34d399";
  return (
    <div className="flex items-end gap-0.5 h-3.5">
      {bars.map((threshold, i) => (
        <div key={i} className="w-1 rounded-sm transition-all"
          style={{ height: `${25 + i * 18}%`, background: value >= threshold ? color : "rgba(255,255,255,0.1)" }} />
      ))}
    </div>
  );
}

// Stacked bar chart
function StackedBarChart() {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 300); return () => clearTimeout(t); }, []);
  const maxVal = Math.max(...weeklyTrend.map(d => d.palu + d.grippe + d.typhoid + d.dengue));

  return (
    <div>
      <div className="flex items-center gap-4 mb-5 flex-wrap">
        {[["Paludisme","#ef4444"],["Grippe","#38bdf8"],["Typhoïde","#f59e0b"],["Dengue","#fb923c"]].map(([l,c]) => (
          <div key={l} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: c as string }} />
            <span className="text-[10px] font-semibold text-slate-500">{l}</span>
          </div>
        ))}
      </div>
      <div className="flex items-end gap-3 h-36">
        {weeklyTrend.map(({ day, palu, grippe, typhoid, dengue }, i) => {
          const total = palu + grippe + typhoid + dengue;
          const h = (total / maxVal) * 100;
          return (
            <div key={day} className="flex-1 flex flex-col items-center gap-1.5 group relative">
              {/* Tooltip */}
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 space-y-0.5">
                <p className="text-white font-black">{day} — {total} cas</p>
                <p style={{ color: "#ef4444" }}>Palu: {palu}</p>
                <p style={{ color: "#38bdf8" }}>Grippe: {grippe}</p>
                <p style={{ color: "#f59e0b" }}>Typhoïde: {typhoid}</p>
              </div>
              {/* Bar segments */}
              <div className="w-full flex flex-col-reverse rounded-lg overflow-hidden transition-all duration-700"
                style={{ height: animated ? `${h}%` : "0%", minHeight: animated ? 4 : 0 }}>
                <div style={{ flex: palu,    background: "#ef4444", opacity: 0.85 }} />
                <div style={{ flex: grippe,  background: "#38bdf8", opacity: 0.85 }} />
                <div style={{ flex: typhoid, background: "#f59e0b", opacity: 0.85 }} />
                <div style={{ flex: dengue,  background: "#fb923c", opacity: 0.85 }} />
              </div>
              <span className="text-[9px] font-bold text-slate-600">{day}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// KPI Card
function KpiCard({ label, value, suffix = "", color, icon, change, up, index }: {
  label: string; value: number; suffix?: string; color: string;
  icon: React.ReactNode; change: string; up: boolean; index: number;
}) {
  const { ref, inView } = useInView();
  const count = useCountUp(value, inView);
  const trendColor = up ? "#34d399" : "#ef4444";
  const TIcon = up ? TrendingUp : TrendingDown;
  return (
    <div ref={ref}
      className="relative rounded-2xl border border-white/6 overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 group"
      style={{
        background: "rgba(255,255,255,0.025)", backdropFilter: "blur(10px)",
        opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)",
        transition: `opacity .5s ease ${index * 0.07}s, transform .5s ease ${index * 0.07}s`,
      }}>
      <div className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg,${color},transparent)` }} />
      <div className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl opacity-0 group-hover:opacity-20 transition-opacity"
        style={{ background: color }} />
      <div className="flex items-start justify-between mb-4">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{ color: trendColor, background: `${trendColor}12` }}>
          <TIcon size={9} />{change}
        </div>
      </div>
      <p className="text-2xl font-black text-white leading-none mb-1">{count.toLocaleString()}{suffix}</p>
      <p className="text-[11px] text-slate-500 font-medium">{label}</p>
    </div>
  );
}

// Alerte row
function AlerteRow({ alerte, onDismiss }: { alerte: AlerteSurveillance; onDismiss: () => void }) {
  const nc = niveauConfig[alerte.niveau];
  return (
    <div className="flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200 hover:border-white/10 group"
      style={{ background: `${nc.color}05`, borderColor: nc.border }}>
      <div className="flex items-center gap-2 flex-shrink-0 mt-0.5">
        {alerte.active ? <LivePulse color={nc.color} /> : <div className="w-2.5 h-2.5 rounded-full" style={{ background: nc.color, opacity: 0.4 }} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full"
            style={{ color: nc.color, background: nc.bg, border: `1px solid ${nc.border}` }}>
            {nc.label}
          </span>
          <p className="text-sm font-bold text-white leading-tight">{alerte.titre}</p>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed mb-2">{alerte.description}</p>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-600 flex items-center gap-1"><MapPin size={9}/>{alerte.quartier}</span>
          {alerte.cas > 0 && <span className="text-[10px] font-bold" style={{ color: nc.color }}>{alerte.cas} cas</span>}
          <span className="text-[10px] text-slate-600 flex items-center gap-1"><Clock size={9}/>{alerte.time}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-1.5 rounded-lg text-slate-600 hover:text-sky-400 hover:bg-sky-400/8 transition-all">
          <Eye size={13} />
        </button>
        <button onClick={onDismiss} className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/8 transition-all">
          <X size={13} />
        </button>
      </div>
    </div>
  );
}

// Cas row
function CasRow({ cas, index }: { cas: CasSignale; index: number }) {
  const { ref, inView } = useInView();
  const sc = casStatutConfig[cas.statut];
  const mc = couleursMaladies[cas.maladie] ?? "#64748b";
  const highTransmission = cas.transmission > 1.5;

  return (
    <div ref={ref}
      className="group grid grid-cols-6 items-center px-4 py-3.5 hover:bg-white/[0.025] transition-colors rounded-xl"
      style={{ opacity: inView ? 1 : 0, transform: inView ? "none" : "translateY(8px)", transition: `all .4s ease ${index * 0.04}s` }}>
      {/* Patient */}
      <div className="flex items-center gap-2.5 col-span-1">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black text-white flex-shrink-0"
          style={{ background: `${mc}25`, border: `1px solid ${mc}35` }}>
          {cas.patient.split(" ").map(n => n[0]).join("").toUpperCase()}
        </div>
        <div>
          <p className="text-xs font-bold text-white leading-none">{cas.patient}</p>
          <p className="text-[10px] text-slate-600 mt-0.5">{cas.age} ans</p>
        </div>
      </div>
      {/* Maladie */}
      <div className="col-span-1">
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{ color: mc, background: `${mc}15` }}>
          {cas.maladie}
        </span>
      </div>
      {/* Quartier */}
      <div className="col-span-1">
        <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={9}/>{cas.quartier}</p>
      </div>
      {/* Statut */}
      <div className="col-span-1">
        <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
          style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>
      </div>
      {/* Taux transmission */}
      <div className="col-span-1 flex items-center gap-1.5">
        <p className="text-sm font-black" style={{ color: highTransmission ? "#ef4444" : "#34d399" }}>
          {cas.transmission}
        </p>
        {highTransmission ? <TrendingUp size={11} className="text-red-400" /> : <TrendingDown size={11} className="text-emerald-400" />}
      </div>
      {/* Date + Agent */}
      <div className="col-span-1">
        <p className="text-[10px] text-slate-400">{cas.date}</p>
        <p className="text-[10px] text-slate-600">{cas.agent}</p>
      </div>
    </div>
  );
}

// Agent card
function AgentCard({ agent, index }: { agent: AgentTerrain; index: number }) {
  const { ref, inView } = useInView();
  const sc = agentStatutConfig[agent.statut];
  const isUrgence = agent.statut === "urgence";

  return (
    <div ref={ref}
      className="flex items-center gap-3 p-3.5 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5"
      style={{
        background: isUrgence ? "rgba(239,68,68,0.04)" : "rgba(255,255,255,0.025)",
        borderColor: isUrgence ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.06)",
        opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(16px)",
        transition: `all .45s ease ${index * 0.06}s`,
      }}>
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black text-white"
          style={{ background: isUrgence ? "linear-gradient(135deg,#ef4444,#dc2626)" : "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
          {agent.initials}
        </div>
        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-slate-900 flex items-center justify-center"
          style={{ background: sc.color }}>
          <span style={{ color: "white" }}>{sc.icon}</span>
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="text-xs font-bold text-white truncate">{agent.nom}</p>
          {isUrgence && <span className="text-[9px] font-black text-red-400 bg-red-400/10 border border-red-400/20 rounded-full px-1.5 py-0.5 animate-pulse">SOS</span>}
        </div>
        <p className="text-[10px] text-slate-600 truncate flex items-center gap-1"><MapPin size={8}/>{agent.zone}</p>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-[10px] text-slate-500">{agent.casTraites} cas traités</span>
          <span className="text-[10px] text-slate-700">·</span>
          <span className="text-[10px] text-slate-600 flex items-center gap-0.5"><Clock size={8}/>{agent.lastReport}</span>
        </div>
      </div>

      {/* Signal */}
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <SignalBar value={agent.signal} />
        <span className="text-[9px] font-bold" style={{ color: sc.color }}>{sc.label}</span>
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
    { id: "dashboard",    label: "Tableau de bord",  icon: <BarChart3 size={17}/>,                    href: "/medical/dashboard"    },
    { id: "surveillance", label: "Surveillance",      icon: <Activity size={17}/>,       badge: 3,    href: "/medical/surveillance"  },
    { id: "districts",   label: "Par district",       icon: <MapPin size={17}/>,                      href: "/medical/districts"     },
    { id: "rapports",    label: "Rapports",            icon: <FileText size={17}/>,                    href: "/medical/rapports"      },
    { id: "alertes",     label: "Alertes",             icon: <AlertTriangle size={17}/>,  badge: 3,    href: "/medical/alertes"      },
    { id: "patients",    label: "Patients",            icon: <Users size={17}/>,                       href: "/medical/patients"      },
    { id: "parametres",    label: "Paramètres",          icon: <Settings size={17}/>,                   href: "/medical/parametres"     },
  ];
  const isActive = (id: NavSection) => id === "surveillance";

  return (
    <aside className={`flex-shrink-0 flex flex-col transition-all duration-300 border-r border-white/6 ${collapsed ? "w-[72px]" : "w-60"}`}
      style={{ background: "linear-gradient(180deg,#0a1628 0%,#060f1e 100%)" }}>

      <div className={`flex items-center gap-3 h-14 border-b border-white/6 flex-shrink-0 ${collapsed ? "justify-center" : "px-5"}`}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0">
          <Shield size={15} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-white font-black text-xs tracking-[0.15em] uppercase leading-none">KANDA PALU</p>
            <p className="text-emerald-400/60 text-[9px] tracking-widest uppercase mt-0.5">Surveillance Méd.</p>
          </div>
        )}
      </div>

      {!collapsed && <DoctorCard collapsed={collapsed} />}

      <nav className="flex-1 px-2 pt-2 space-y-0.5 overflow-y-auto">
        {nav.map(({ id, label, icon, badge, href }) => {
          const active = isActive(id);
          return (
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
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 border border-white/10 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-xl z-50">
                  {label}
                </div>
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
export default function SurveillancePage() {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [alertes, setAlertes] = useState(alertesSurveillance);
  const [activeTab, setActiveTab] = useState<"cas" | "agents" | "alertes">("cas");
  const [searchCas, setSearchCas] = useState("");
  const [filterMaladie, setFilterMaladie] = useState("toutes");
  const [lastRefresh, setLastRefresh] = useState("À l'instant");

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const dismissAlerte = (id: string) => setAlertes(prev => prev.filter(a => a.id !== id));

  const filteredCas = casSurveillance.filter(c => {
    const matchQ = !searchCas || c.patient.toLowerCase().includes(searchCas.toLowerCase()) || c.quartier.toLowerCase().includes(searchCas.toLowerCase());
    const matchM = filterMaladie === "toutes" || c.maladie === filterMaladie;
    return matchQ && matchM;
  });

  const agentsActifs = agentsTerrain.filter(a => a.statut === "actif" || a.statut === "urgence").length;

  return (
    <div className="h-screen flex overflow-hidden"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 45%,#040d1a 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] rounded-full opacity-[0.04] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)", animationDuration: "9s" }} />
        <div className="absolute bottom-0 right-1/3 w-80 h-80 rounded-full opacity-[0.03] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "7s", animationDelay: "3s" }} />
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
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <LivePulse /> Surveillance
            </span>
          </div>
          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-400/20 bg-emerald-400/6">
              <LivePulse />
              <span className="text-[11px] font-bold text-emerald-400">EN DIRECT</span>
              <span className="text-[10px] text-slate-600">· {lastRefresh}</span>
            </div>
            <button
              onClick={() => setLastRefresh("À l'instant")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/8 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-xs font-bold">
              <RefreshCw size={12} /> Actualiser
            </button>
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(12px)", transition: "all .5s ease" }}>
          <div className="px-6 py-6 max-w-7xl space-y-6">

            {/* Hero */}
            <div className="flex items-end justify-between flex-wrap gap-4">
              <div>
                <p className="text-[10px] font-black tracking-[0.2em] text-emerald-400/70 uppercase mb-1">Médical · Temps réel</p>
                <h1 className="text-4xl font-black text-white leading-tight tracking-tight">
                  Surveillance<br/>
                  <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">Épidémiologique</span>
                </h1>
                <p className="text-slate-400 text-sm mt-2 max-w-lg leading-relaxed">
                  Monitoring en temps réel des cas signalés, alertes sanitaires et équipes de terrain actives dans toute la zone métropolitaine.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
                  <Filter size={15} /> Filtres avancés
                </button>
                <button className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
                  <Download size={15} /> Exporter
                </button>
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: "Cas actifs",        value: 2840, suffix: "",  color: "#ef4444", icon: <Activity size={15}/>,     change: "+8.4%",  up: false },
                { label: "Nouveaux (24h)",    value: 169,  suffix: "",  color: "#f59e0b", icon: <TrendingUp size={15}/>,   change: "+12%",   up: false },
                { label: "Agents terrain",    value: agentsActifs, suffix:"", color: "#34d399", icon:<Users size={15}/>,   change: "+2",     up: true  },
                { label: "Alertes actives",   value: alertes.filter(a => a.active).length, suffix:"", color:"#fb923c", icon:<AlertTriangle size={15}/>,change:"+1",up:false},
                { label: "Taux guérison",     value: 91,   suffix: "%", color: "#a78bfa", icon: <Heart size={15}/>,        change: "+1.3%",  up: true  },
                { label: "Tests aujourd'hui", value: 1284, suffix: "",  color: "#38bdf8", icon: <FlaskConical size={15}/>, change: "+5%",    up: true  },
              ].map((k, i) => <KpiCard key={k.label} {...k} index={i} />)}
            </div>

            {/* Urgences banner */}
            {alertes.filter(a => a.niveau === "critique" && a.active).length > 0 && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-red-500/30 animate-pulse"
                style={{ background: "rgba(239,68,68,0.06)", animationDuration: "3s" }}>
                <Zap size={16} className="text-red-400 flex-shrink-0" />
                <p className="text-sm font-bold text-red-300">
                  {alertes.filter(a => a.niveau === "critique" && a.active).length} alerte(s) critique(s) active(s) — Intervention immédiate requise
                </p>
                <button onClick={() => setActiveTab("alertes")}
                  className="ml-auto text-[11px] font-black text-red-400 border border-red-400/30 rounded-xl px-3 py-1.5 hover:bg-red-400/10 transition-all flex-shrink-0">
                  Voir les alertes →
                </button>
              </div>
            )}

            {/* Chart + Alertes rapides */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

              {/* Trend chart */}
              <div className="lg:col-span-2 rounded-2xl border border-white/6 p-6"
                style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(10px)" }}>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-sm font-black text-white">Cas par maladie — 7 jours</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Distribution hebdomadaire par pathologie</p>
                  </div>
                  <button className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-slate-300 transition-colors">
                    <Download size={11} /> Export
                  </button>
                </div>
                <StackedBarChart />
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5 text-slate-600 text-[10px]">
                  <span>Semaine du {new Date(Date.now() - 6 * 86400000).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} au {new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
                  <Link href="/medical/rapports" className="flex items-center gap-1 text-sky-400 hover:text-sky-300 font-bold transition-colors">
                    Rapport complet <ArrowUpRight size={10} />
                  </Link>
                </div>
              </div>

              {/* Active alerts quick view */}
              <div className="rounded-2xl border border-white/6 overflow-hidden"
                style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(10px)" }}>
                <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                  <p className="text-sm font-bold text-white flex items-center gap-2">
                    <LivePulse /> Alertes actives
                  </p>
                  <span className="text-[10px] font-black text-red-400 bg-red-400/10 border border-red-400/20 rounded-full px-2 py-0.5">
                    {alertes.filter(a => a.active).length} ACTIVES
                  </span>
                </div>
                <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
                  {alertes.slice(0, 4).map(a => {
                    const nc = niveauConfig[a.niveau];
                    return (
                      <div key={a.id} className="flex items-start gap-2.5 p-3 rounded-xl border transition-colors hover:bg-white/[0.02]"
                        style={{ borderColor: `${nc.color}20`, background: `${nc.color}04` }}>
                        {a.active ? <LivePulse color={nc.color} /> : <div className="w-2.5 h-2.5 rounded-full mt-0.5 flex-shrink-0" style={{ background: nc.color, opacity: 0.4 }} />}
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold text-slate-200 leading-snug truncate">{a.titre}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full" style={{ color: nc.color, background: nc.bg }}>{nc.label}</span>
                            <span className="text-[10px] text-slate-600">{a.time}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="px-4 pb-4">
                  <button onClick={() => setActiveTab("alertes")}
                    className="w-full py-2.5 rounded-xl border border-white/8 text-xs font-bold text-slate-400 hover:text-white hover:border-white/15 hover:bg-white/5 transition-all">
                    Voir toutes les alertes
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 rounded-2xl border border-white/6"
              style={{ background: "rgba(255,255,255,0.02)" }}>
              {([
                ["cas",     `Cas signalés (${filteredCas.length})`,         <Activity size={13}/>],
                ["agents",  `Agents terrain (${agentsTerrain.length})`,     <Users size={13}/>   ],
                ["alertes", `Alertes (${alertes.length})`,                  <AlertTriangle size={13}/>],
              ] as const).map(([tab, label, icon]) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-200
                    ${activeTab === tab
                      ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg"
                      : "text-slate-500 hover:text-slate-300"}`}>
                  {icon}{label}
                </button>
              ))}
            </div>

            {/* ── TAB: CAS ── */}
            {activeTab === "cas" && (
              <div className="rounded-2xl border border-white/6 overflow-hidden"
                style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(10px)" }}>

                {/* Search + filter */}
                <div className="px-5 py-4 border-b border-white/5 flex items-center gap-3 flex-wrap">
                  <div className="relative flex-1 min-w-40">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input type="text" value={searchCas} onChange={e => setSearchCas(e.target.value)}
                      placeholder="Patient, quartier…"
                      className="w-full bg-white/5 border border-white/8 focus:border-sky-400/40 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none transition-all" />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button onClick={() => setFilterMaladie("toutes")}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-all ${filterMaladie === "toutes" ? "bg-sky-500 text-white" : "border border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}>
                      Toutes
                    </button>
                    {maladies.map(m => (
                      <button key={m} onClick={() => setFilterMaladie(m)}
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition-all ${filterMaladie === m ? "text-white" : "border border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}
                        style={filterMaladie === m ? { background: couleursMaladies[m], boxShadow: `0 2px 8px ${couleursMaladies[m]}40` } : {}}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Table header */}
                <div className="grid grid-cols-6 px-4 py-3 border-b border-white/5 bg-white/[0.01]">
                  {["PATIENT","MALADIE","QUARTIER","STATUT","TAUX TRANS.","DATE / AGENT"].map(h => (
                    <p key={h} className="text-[9px] font-black tracking-widests text-slate-500 uppercase">{h}</p>
                  ))}
                </div>

                {/* Rows */}
                <div className="divide-y divide-white/4">
                  {filteredCas.length === 0 ? (
                    <div className="flex flex-col items-center py-14 text-center">
                      <Search size={20} className="text-slate-700 mb-2" />
                      <p className="text-sm font-bold text-white">Aucun cas trouvé</p>
                    </div>
                  ) : filteredCas.map((c, i) => <CasRow key={c.id} cas={c} index={i} />)}
                </div>

                <div className="px-5 py-3 border-t border-white/5 flex items-center justify-between">
                  <p className="text-[11px] text-slate-500">
                    <span className="text-white font-bold">{filteredCas.length}</span> cas affichés
                  </p>
                  <Link href="/medical/rapports"
                    className="flex items-center gap-1 text-[11px] font-bold text-sky-400 hover:text-sky-300 transition-colors">
                    Générer rapport <ArrowUpRight size={11} />
                  </Link>
                </div>
              </div>
            )}

            {/* ── TAB: AGENTS ── */}
            {activeTab === "agents" && (
              <div className="space-y-4 pb-6">
                {/* Status strip */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: "Actifs",      value: agentsTerrain.filter(a => a.statut === "actif").length,        color: "#34d399" },
                    { label: "Urgence",     value: agentsTerrain.filter(a => a.statut === "urgence").length,      color: "#ef4444" },
                    { label: "En repos",    value: agentsTerrain.filter(a => a.statut === "repos").length,        color: "#64748b" },
                    { label: "Hors ligne",  value: agentsTerrain.filter(a => a.statut === "hors-ligne").length,   color: "#334155" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="rounded-2xl border border-white/6 p-4 flex items-center gap-3"
                      style={{ background: "rgba(255,255,255,0.025)" }}>
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
                      <div>
                        <p className="text-xl font-black text-white leading-none">{value}</p>
                        <p className="text-[10px] text-slate-600 font-medium mt-0.5">{label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-white/6 overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.025)" }}>
                  <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                    <p className="text-sm font-bold text-white">Agents de terrain</p>
                    <div className="flex items-center gap-2">
                      <LivePulse />
                      <span className="text-[11px] font-bold text-emerald-400">{agentsActifs} connectés</span>
                    </div>
                  </div>
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {agentsTerrain.map((a, i) => <AgentCard key={a.id} agent={a} index={i} />)}
                  </div>
                </div>
              </div>
            )}

            {/* ── TAB: ALERTES ── */}
            {activeTab === "alertes" && (
              <div className="space-y-4 pb-6">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold text-slate-500">
                    <span className="text-white">{alertes.length}</span> alertes · <span style={{ color: "#ef4444" }}>{alertes.filter(a => a.active).length} actives</span>
                  </p>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/8 text-slate-500 hover:text-slate-300 text-[11px] font-bold bg-white/[0.02] transition-all">
                    <Filter size={11} /> Filtrer
                  </button>
                </div>

                <div className="space-y-2.5">
                  {alertes.length === 0 ? (
                    <div className="flex flex-col items-center py-16 text-center rounded-2xl border border-white/6"
                      style={{ background: "rgba(255,255,255,0.02)" }}>
                      <CheckCircle size={24} className="text-emerald-400 mb-3" />
                      <p className="text-white font-bold text-lg mb-1">Aucune alerte active</p>
                      <p className="text-slate-500 text-sm">La situation épidémiologique est sous contrôle.</p>
                    </div>
                  ) : alertes.map(a => (
                    <AlerteRow key={a.id} alerte={a} onDismiss={() => dismissAlerte(a.id)} />
                  ))}
                </div>
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}