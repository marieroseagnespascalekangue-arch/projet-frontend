"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Bell, LogOut, Search, Download, Calendar,
  MapPin, TrendingUp, TrendingDown, Minus, AlertTriangle,
  FileText, Users, Activity, ChevronRight,
  BarChart3, RefreshCw, MoreHorizontal,
  Shield, ChevronLeft, Clock,
  ArrowUpRight, CheckCircle, X, Info, Settings,
  Zap, // ✅ ajouté pour bottom stats strip
} from "lucide-react";
import { useMedicalStore } from "@/store/medicalStore";
import NotificationBell from "@/components/medical/NotificationBell";

// ─── TYPES & CONFIG ──────────────────────────────────────────────────────────
type DashSection = "dashboard" | "surveillance" | "rapports" | "districts" | "alertes" | "patients" | "parametres";
type PeriodeType = "7 jours" | "14 jours" | "30 jours" | "3 mois" | "6 mois";

const risqueConfig: Record<string, { color: string; bg: string; label: string }> = {
  faible:  { color: "#34d399", bg: "rgba(52,211,153,0.1)",  label: "Faible"  },
  modere:  { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  label: "Modéré"  },
  eleve:   { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   label: "Élevé"   },
};

// ─── DATA SIMULÉE PAR PÉRIODE ─────────────────────────────────────────────────
const dataParPeriode: Record<PeriodeType, {
  weeklyData: { day: string; actual: number; projected: number }[];
  kpis: { label: string; value: string; change: string; up: boolean; color: string; icon: any }[];
  districts: { nom: string; totalCas: number; nouveaux: number; taux: number; tendance: string; risque: string }[];
  bottomStats: { label: string; value: string; color: string }[];
}> = {
  "7 jours": {
    weeklyData: [
      { day: "Lun", actual: 120, projected: 150 },
      { day: "Mar", actual: 240, projected: 200 },
      { day: "Mer", actual: 310, projected: 290 },
      { day: "Jeu", actual: 450, projected: 410 },
      { day: "Ven", actual: 520, projected: 490 },
      { day: "Sam", actual: 610, projected: 580 },
      { day: "Dim", actual: 590, projected: 620 },
    ],
    kpis: [
      { label: "Cas actifs total",      value: "3 440",  change: "+4.2%",  up: false, color: "#ef4444", icon: Activity },
      { label: "Nouveaux cas (24h)",    value: "89",     change: "+6.1%",  up: false, color: "#f59e0b", icon: TrendingUp },
      { label: "Taux de guérison",      value: "94.1%",  change: "+0.5%",  up: true,  color: "#34d399", icon: CheckCircle },
      { label: "Districts surveillés",  value: "6 / 8",  change: "Stable", up: true,  color: "#38bdf8", icon: MapPin },
      { label: "Capacité hospit.",      value: "62%",    change: "-1%",    up: true,  color: "#a78bfa", icon: Users },
      { label: "Alertes actives",       value: "1",      change: "-1",     up: true,  color: "#fb923c", icon: AlertTriangle },
    ],
    districts: [
      { nom: "Hopital Laquintini de Douala",   totalCas: 1204, nouveaux: 32, taux: 1.8, tendance: "up",     risque: "eleve"  },
      { nom: "Hopital General de Douala",       totalCas: 615,  nouveaux: 4,  taux: 0.5, tendance: "down",   risque: "faible" },
      { nom: "Hopital de District de Deido",   totalCas: 354,  nouveaux: 1,  taux: 0.2, tendance: "stable", risque: "faible" },
      { nom: "Polyclinique Odyssee",            totalCas: 841,  nouveaux: 18, taux: 1.1, tendance: "up",     risque: "modere" },
      { nom: "Clinique Rose",                   totalCas: 176,  nouveaux: 2,  taux: 0.4, tendance: "down",   risque: "faible" },
      { nom: "Hopital de District de Newbell",  totalCas: 250,  nouveaux: 5,  taux: 0.7, tendance: "stable", risque: "faible" },
    ],
    bottomStats: [
      { label: "Tests effectués (24h)",  value: "412",   color: "#38bdf8" },
      { label: "Tests positifs",         value: "89",    color: "#ef4444" },
      { label: "Patients traités",       value: "247",   color: "#34d399" },
      { label: "Équipes de terrain",     value: "9",     color: "#a78bfa" },
    ],
  },
  "14 jours": {
    weeklyData: [
      { day: "Lun", actual: 320,  projected: 380  },
      { day: "Mar", actual: 485,  projected: 460  },
      { day: "Mer", actual: 520,  projected: 530  },
      { day: "Jeu", actual: 710,  projected: 680  },
      { day: "Ven", actual: 890,  projected: 820  },
      { day: "Sam", actual: 1050, projected: 960  },
      { day: "Dim", actual: 980,  projected: 1100 },
    ],
    kpis: [
      { label: "Cas actifs total",      value: "13 682", change: "+8.4%",  up: false, color: "#ef4444", icon: Activity },
      { label: "Nouveaux cas (24h)",    value: "169",    change: "+12.1%", up: false, color: "#f59e0b", icon: TrendingUp },
      { label: "Taux de guérison",      value: "91.2%",  change: "+1.3%",  up: true,  color: "#34d399", icon: CheckCircle },
      { label: "Districts surveillés",  value: "6 / 8",  change: "Stable", up: true,  color: "#38bdf8", icon: MapPin },
      { label: "Capacité hospit.",      value: "78%",    change: "-2%",    up: true,  color: "#a78bfa", icon: Users },
      { label: "Alertes actives",       value: "3",      change: "+1",     up: false, color: "#fb923c", icon: AlertTriangle },
    ],
    districts: [
      { nom: "Hopital Laquintini de Douala",   totalCas: 4102, nouveaux: 82, taux: 2.3, tendance: "up",     risque: "eleve"  },
      { nom: "Hopital General de Douala",       totalCas: 2215, nouveaux: 12, taux: 0.8, tendance: "down",   risque: "modere" },
      { nom: "Hopital de District de Deido",   totalCas: 1154, nouveaux: 2,  taux: 0.3, tendance: "stable", risque: "faible" },
      { nom: "Polyclinique Odyssee",            totalCas: 3341, nouveaux: 47, taux: 1.9, tendance: "up",     risque: "eleve"  },
      { nom: "Clinique Rose",                   totalCas: 876,  nouveaux: 5,  taux: 0.5, tendance: "down",   risque: "faible" },
      { nom: "Hopital de District de Newbell",  totalCas: 1890, nouveaux: 23, taux: 1.1, tendance: "stable", risque: "modere" },
    ],
    bottomStats: [
      { label: "Tests effectués (24h)",  value: "1 284", color: "#38bdf8" },
      { label: "Tests positifs",         value: "169",   color: "#ef4444" },
      { label: "Patients traités",       value: "847",   color: "#34d399" },
      { label: "Équipes de terrain",     value: "23",    color: "#a78bfa" },
    ],
  },
  "30 jours": {
    weeklyData: [
      { day: "Lun", actual: 600,  projected: 650  },
      { day: "Mar", actual: 720,  projected: 700  },
      { day: "Mer", actual: 810,  projected: 850  },
      { day: "Jeu", actual: 990,  projected: 950  },
      { day: "Ven", actual: 1100, projected: 1150 },
      { day: "Sam", actual: 1350, projected: 1200 },
      { day: "Dim", actual: 1200, projected: 1300 },
    ],
    kpis: [
      { label: "Cas actifs total",      value: "28 450", change: "+14.2%", up: false, color: "#ef4444", icon: Activity },
      { label: "Nouveaux cas (24h)",    value: "310",    change: "+18.3%", up: false, color: "#f59e0b", icon: TrendingUp },
      { label: "Taux de guérison",      value: "88.5%",  change: "-2.1%",  up: false, color: "#34d399", icon: CheckCircle },
      { label: "Districts surveillés",  value: "7 / 8",  change: "+1",     up: true,  color: "#38bdf8", icon: MapPin },
      { label: "Capacité hospit.",      value: "85%",    change: "+4%",    up: false, color: "#a78bfa", icon: Users },
      { label: "Alertes actives",       value: "5",      change: "+2",     up: false, color: "#fb923c", icon: AlertTriangle },
    ],
    districts: [
      { nom: "Hopital Laquintini de Douala",   totalCas: 9240,  nouveaux: 145, taux: 2.9, tendance: "up",     risque: "eleve"  },
      { nom: "Hopital General de Douala",       totalCas: 4510,  nouveaux: 35,  taux: 1.1, tendance: "stable", risque: "modere" },
      { nom: "Hopital de District de Deido",   totalCas: 2310,  nouveaux: 8,   taux: 0.4, tendance: "stable", risque: "faible" },
      { nom: "Polyclinique Odyssee",            totalCas: 7120,  nouveaux: 92,  taux: 2.1, tendance: "up",     risque: "eleve"  },
      { nom: "Clinique Rose",                   totalCas: 1980,  nouveaux: 11,  taux: 0.6, tendance: "down",   risque: "faible" },
      { nom: "Hopital de District de Newbell",  totalCas: 3290,  nouveaux: 41,  taux: 1.4, tendance: "up",     risque: "modere" },
    ],
    bottomStats: [
      { label: "Tests effectués (24h)",  value: "2 890", color: "#38bdf8" },
      { label: "Tests positifs",         value: "310",   color: "#ef4444" },
      { label: "Patients traités",       value: "1 940", color: "#34d399" },
      { label: "Équipes de terrain",     value: "34",    color: "#a78bfa" },
    ],
  },
  "3 mois": {
    weeklyData: [
      { day: "Lun", actual: 1500, projected: 1400 },
      { day: "Mar", actual: 1650, projected: 1600 },
      { day: "Mer", actual: 1800, projected: 1850 },
      { day: "Jeu", actual: 2100, projected: 2000 },
      { day: "Ven", actual: 2300, projected: 2200 },
      { day: "Sam", actual: 2600, projected: 2450 },
      { day: "Dim", actual: 2400, projected: 2500 },
    ],
    kpis: [
      { label: "Cas actifs total",      value: "74 190", change: "+5.1%",  up: false, color: "#ef4444", icon: Activity },
      { label: "Nouveaux cas (24h)",    value: "540",    change: "-4.2%",  up: true,  color: "#f59e0b", icon: TrendingUp },
      { label: "Taux de guérison",      value: "90.4%",  change: "+2.1%",  up: true,  color: "#34d399", icon: CheckCircle },
      { label: "Districts surveillés",  value: "8 / 8",  change: "Max",    up: true,  color: "#38bdf8", icon: MapPin },
      { label: "Capacité hospit.",      value: "72%",    change: "-6%",    up: true,  color: "#a78bfa", icon: Users },
      { label: "Alertes actives",       value: "2",      change: "-3",     up: true,  color: "#fb923c", icon: AlertTriangle },
    ],
    districts: [
      { nom: "Hopital Laquintini de Douala",   totalCas: 24100, nouveaux: 210, taux: 2.1, tendance: "down",   risque: "modere" },
      { nom: "Hopital General de Douala",       totalCas: 14200, nouveaux: 95,  taux: 0.9, tendance: "down",   risque: "modere" },
      { nom: "Hopital de District de Deido",   totalCas: 8900,  nouveaux: 22,  taux: 0.3, tendance: "down",   risque: "faible" },
      { nom: "Polyclinique Odyssee",            totalCas: 18400, nouveaux: 140, taux: 1.6, tendance: "stable", risque: "modere" },
      { nom: "Clinique Rose",                   totalCas: 4200,  nouveaux: 15,  taux: 0.5, tendance: "down",   risque: "faible" },
      { nom: "Hopital de District de Newbell",  totalCas: 7390,  nouveaux: 58,  taux: 1.0, tendance: "down",   risque: "faible" },
    ],
    bottomStats: [
      { label: "Tests effectués (24h)",  value: "6 120", color: "#38bdf8" },
      { label: "Tests positifs",         value: "540",   color: "#ef4444" },
      { label: "Patients traités",       value: "4 280", color: "#34d399" },
      { label: "Équipes de terrain",     value: "41",    color: "#a78bfa" },
    ],
  },
  "6 mois": {
    weeklyData: [
      { day: "Lun", actual: 2200, projected: 2400 },
      { day: "Mar", actual: 2800, projected: 2600 },
      { day: "Mer", actual: 3100, projected: 3200 },
      { day: "Jeu", actual: 3900, projected: 3700 },
      { day: "Ven", actual: 4400, projected: 4100 },
      { day: "Sam", actual: 5100, projected: 4800 },
      { day: "Dim", actual: 4800, projected: 5200 },
    ],
    kpis: [
      { label: "Cas actifs total",      value: "142 300", change: "-11.4%", up: true,  color: "#ef4444", icon: Activity },
      { label: "Nouveaux cas (24h)",    value: "210",     change: "-24.5%", up: true,  color: "#f59e0b", icon: TrendingUp },
      { label: "Taux de guérison",      value: "93.8%",   change: "+5.4%",  up: true,  color: "#34d399", icon: CheckCircle },
      { label: "Districts surveillés",  value: "8 / 8",   change: "Stable", up: true,  color: "#38bdf8", icon: MapPin },
      { label: "Capacité hospit.",      value: "51%",     change: "-18%",   up: true,  color: "#a78bfa", icon: Users },
      { label: "Alertes actives",       value: "0",       change: "-4",     up: true,  color: "#fb923c", icon: AlertTriangle },
    ],
    districts: [
      { nom: "Hopital Laquintini de Douala",   totalCas: 48500, nouveaux: 65,  taux: 1.5, tendance: "down", risque: "faible" },
      { nom: "Hopital General de Douala",       totalCas: 29100, nouveaux: 34,  taux: 0.7, tendance: "down", risque: "faible" },
      { nom: "Hopital de District de Deido",   totalCas: 19400, nouveaux: 5,   taux: 0.2, tendance: "down", risque: "faible" },
      { nom: "Polyclinique Odyssee",            totalCas: 32100, nouveaux: 42,  taux: 1.2, tendance: "down", risque: "faible" },
      { nom: "Clinique Rose",                   totalCas: 9100,  nouveaux: 3,   taux: 0.4, tendance: "down", risque: "faible" },
      { nom: "Hopital de District de Newbell",  totalCas: 14100, nouveaux: 11,  taux: 0.8, tendance: "down", risque: "faible" },
    ],
    bottomStats: [
      { label: "Tests effectués (24h)",  value: "9 840", color: "#38bdf8" },
      { label: "Tests positifs",         value: "210",   color: "#ef4444" },
      { label: "Patients traités",       value: "7 120", color: "#34d399" },
      { label: "Équipes de terrain",     value: "56",    color: "#a78bfa" },
    ],
  },
};

const rapports = [
  { nom: "Weekly_Infection_Summary_V4.pdf",    type: "pdf", taille: "4.2 MB", date: "Il y a 2 heures", color: "#ef4444" },
  { nom: "District_Contact_Tracing_Log.pdf",   type: "pdf", taille: "1.1 MB", date: "Hier",            color: "#34d399" },
  { nom: "Hospital_Capacity_Briefing.pdf",     type: "pdf", taille: "840 KB", date: "Il y a 2 jours",  color: "#38bdf8" },
  { nom: "Paludisme_Seasonal_Forecast_Q2.pdf", type: "pdf", taille: "2.3 MB", date: "Il y a 3 jours",  color: "#f59e0b" },
];

const alertes = [
  { msg: "Cluster de 82 cas confirmés — Hopital Laquintini de Douala", color: "#ef4444", time: "Il y a 30 min", level: "CRITIQUE"  },
  { msg: "Résultats PCR en attente — Lot 7 laboratoire Bonanjo",       color: "#f59e0b", time: "Il y a 2h",    level: "ATTENTION" },
  { msg: "Mise à jour protocole OMS : Paludisme P. falciparum",        color: "#38bdf8", time: "Ce matin",     level: "INFO"      },
];

// ─── HOOKS ────────────────────────────────────────────────────────────────────
function useCountUp(target: number, active: boolean, duration = 800) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const step = target / (duration / 16);
    const t = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(t); }
      else setVal(Math.floor(start));
    }, 16);
    return () => clearInterval(t);
  }, [target, active, duration]);
  return val;
}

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

// ─── TRANSMISSION CHART ───────────────────────────────────────────────────────
function TransmissionChart({ weeklyData, selectedDay, onSelect }: {
  weeklyData: { day: string; actual: number; projected: number }[];
  selectedDay: string;
  onSelect: (d: string) => void;
}) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    setAnimated(false);
    const t = setTimeout(() => setAnimated(true), 150);
    return () => clearTimeout(t);
  }, [weeklyData]);

  const maxVal = Math.max(...weeklyData.map(d => Math.max(d.actual, d.projected))) || 1;

  return (
    <div>
      <div className="flex items-center gap-5 mb-5 print:hidden">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#1a3a5c]" />
          <span className="text-[11px] font-semibold text-slate-400">RÉEL</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full border-2 border-slate-500" style={{ background: "rgba(100,116,139,0.3)" }} />
          <span className="text-[11px] font-semibold text-slate-500">PROJETÉ</span>
        </div>
      </div>

      <div className="flex items-end gap-2 h-44 mb-3">
        {weeklyData.map(({ day, actual, projected }) => {
          const aH = (actual / maxVal) * 100;
          const pH = (projected / maxVal) * 100;
          const isSelected = selectedDay === day;
          return (
            <button key={day} onClick={() => onSelect(day)}
              className="flex-1 flex flex-col items-center gap-1 group relative"
              style={{ height: "100%" }}>
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 print:hidden">
                <p className="text-white">{day}</p>
                <p className="text-sky-400">Réel: {actual.toLocaleString()}</p>
                <p className="text-slate-400">Proj: {projected.toLocaleString()}</p>
              </div>
              <div className="w-full flex-1 flex items-end gap-0.5">
                <div className="flex-1 rounded-t-lg transition-all duration-500"
                  style={{ height: animated ? `${pH}%` : "0%", background: isSelected ? "rgba(100,116,139,0.5)" : "rgba(100,116,139,0.2)" }} />
                <div className="flex-1 rounded-t-lg transition-all duration-500"
                  style={{
                    height: animated ? `${aH}%` : "0%",
                    background: isSelected ? "linear-gradient(to top,#1a3a5c,#2563eb)" : "linear-gradient(to top,#0f2240,#1a3a5c)",
                    boxShadow: isSelected ? "0 0 16px rgba(37,99,235,0.4)" : "none",
                  }} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        {weeklyData.map(({ day }) => (
          <button key={day} onClick={() => onSelect(day)}
            className="flex-1 text-center text-[10px] font-bold transition-colors"
            style={{ color: selectedDay === day ? "#38bdf8" : "#475569" }}>
            {day}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── KPI CARD ─────────────────────────────────────────────────────────────────
function KpiCard({ kpi, index }: { kpi: any; index: number }) {
  const { ref, inView } = useInView();
  const Icon = kpi.icon;
  const numericVal = parseInt(kpi.value.replace(/[^0-9]/g, "")) || 0;
  const countVal = useCountUp(numericVal, inView);

  const displayVal = kpi.value.includes("%")
    ? `${countVal}%`
    : kpi.value.includes("/")
    ? kpi.value
    : `${countVal.toLocaleString()} ${kpi.value.split(" ").slice(1).join(" ")}`.trim();

  return (
    <div ref={ref}
      className="relative rounded-2xl border border-white/6 overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 group cursor-default"
      style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(10px)" }}>
      <div className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg,${kpi.color},transparent)` }} />
      <div className="flex items-start justify-between mb-4 print:hidden">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: `${kpi.color}15`, border: `1px solid ${kpi.color}25` }}>
          <Icon size={16} style={{ color: kpi.color }} />
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{
            color: kpi.up ? "#34d399" : kpi.change === "Stable" || kpi.change === "Max" ? "#64748b" : "#ef4444",
            background: kpi.up ? "rgba(52,211,153,0.1)" : kpi.change === "Stable" || kpi.change === "Max" ? "rgba(100,116,139,0.1)" : "rgba(239,68,68,0.1)",
          }}>
          {kpi.change !== "Stable" && kpi.change !== "Max" && (kpi.up ? <TrendingUp size={9}/> : <TrendingDown size={9}/>)}
          {kpi.change}
        </div>
      </div>
      <p className="text-2xl font-black text-white leading-none mb-1">{displayVal}</p>
      <p className="text-[11px] text-slate-500 font-medium">{kpi.label}</p>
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
function Sidebar({ active, setActive, collapsed, setCollapsed }: {
  active: DashSection; setActive: (s: DashSection) => void;
  collapsed: boolean; setCollapsed: (v: boolean) => void;
}) {
  // ✅ Tous les items ont un href → navigation Next.js fiable
  const nav: { id: DashSection; label: string; icon: React.ReactNode; badge?: number; href: string }[] = [
    { id: "dashboard",    label: "Tableau de bord",  icon: <BarChart3 size={17}/>,                   href: "/medical/dashboard" },
    { id: "surveillance", label: "Surveillance",      icon: <Activity size={17}/>,       badge: 3,   href: "/medical/surveillance" },
    { id: "districts",   label: "Par district",       icon: <MapPin size={17}/>,                     href: "/medical/districts"  },
    { id: "rapports",    label: "Rapports",            icon: <FileText size={17}/>,                   href: "/medical/rapports"  },
    { id: "alertes",     label: "Alertes",             icon: <AlertTriangle size={17}/>,  badge: 3,   href: "/medical/alertes" },
    { id: "patients",    label: "Patients",            icon: <Users size={17}/>,                      href: "/medical/patients"  },
    { id: "parametres",    label: "Paramètres",          icon: <Settings size={17}/>,                   href: "/medical/parametres" },
  ];

  return (
    <aside className={`flex-shrink-0 flex flex-col transition-all duration-300 border-r border-white/6 print:hidden ${collapsed ? "w-[72px]" : "w-60"}`}
      style={{ background: "linear-gradient(180deg,#0a1628 0%,#060f1e 100%)" }}>

      <div className={`flex items-center gap-3 h-14 border-b border-white/6 flex-shrink-0 ${collapsed ? "justify-center" : "px-5"}`}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-lg">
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
          const isActive = active === id;
          const commonClass = `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative group
            ${collapsed ? "justify-center" : ""}
            ${isActive ? "text-white" : "text-slate-500 hover:text-slate-200 hover:bg-white/5"}`;
          const activeStyle = isActive ? { background: "rgba(52,211,153,0.12)" } : {};
          const inner = (
            <>
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-emerald-400" />}
              <span style={{ color: isActive ? "#34d399" : undefined }}>{icon}</span>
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
            </>
          );

          // ✅ Toujours un <Link> — navigation fiable vers la bonne page
          return (
            <Link key={id} href={href} className={commonClass} style={activeStyle}>
              {inner}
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
          <LogOut size={15} />
          {!collapsed && <span>Déconnexion</span>}
        </Link>
      </div>
    </aside>
  );
}

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────
export default function MedicalDashboardPage() {
  const [activeSection, setActiveSection] = useState<DashSection>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [selectedDay, setSelectedDay] = useState("Jeu");
  const [periode, setPeriode] = useState<PeriodeType>("14 jours");
  const [searchDistrict, setSearchDistrict] = useState("");
  const [showPeriode, setShowPeriode] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState<number[]>([]);

  useEffect(() => { setMounted(true); }, []);

  const currentData = dataParPeriode[periode];
  const filteredDistricts = currentData.districts.filter(d =>
    !searchDistrict || d.nom.toLowerCase().includes(searchDistrict.toLowerCase())
  );
  const selectedData = currentData.weeklyData.find(d => d.day === selectedDay);

  // ✅ Génère un vrai fichier HTML téléchargeable qui s'ouvre proprement dans le navigateur
  const generateHTML = (title: string, bodyContent: string) => {
    return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"/><title>${title}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Segoe UI',Arial,sans-serif;background:#fff;color:#111;padding:32px;font-size:12px;line-height:1.6}
  h1{font-size:22px;font-weight:900;color:#0f172a;margin-bottom:4px}
  h2{font-size:15px;font-weight:800;color:#1e3a5f;margin:20px 0 8px;border-bottom:2px solid #e2e8f0;padding-bottom:6px}
  .header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;padding-bottom:16px;border-bottom:3px solid #0ea5e9}
  .brand{font-size:11px;font-weight:900;letter-spacing:0.15em;color:#0ea5e9;text-transform:uppercase}
  .date{font-size:11px;color:#64748b}
  table{width:100%;border-collapse:collapse;margin:10px 0}
  th{background:#f8fafc;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#64748b;padding:8px 10px;text-align:left;border-bottom:2px solid #e2e8f0}
  td{padding:9px 10px;border-bottom:1px solid #f1f5f9;font-size:11px;color:#334155}
  .stat-row{display:flex;gap:16px;margin:12px 0;flex-wrap:wrap}
  .stat-box{flex:1;min-width:120px;background:#f8fafc;border-radius:10px;padding:12px 16px;border-left:4px solid #0ea5e9}
  .stat-val{font-size:20px;font-weight:900;color:#0f172a}
  .stat-lbl{font-size:10px;color:#64748b;margin-top:2px;text-transform:uppercase;letter-spacing:0.08em}
  .footer{margin-top:40px;padding-top:16px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:10px;color:#94a3b8}
  .badge{display:inline-block;padding:2px 8px;border-radius:99px;font-size:10px;font-weight:700}
  .red{background:#fee2e2;color:#dc2626} .green{background:#dcfce7;color:#16a34a}
  .yellow{background:#fef9c3;color:#ca8a04} .blue{background:#dbeafe;color:#2563eb}
</style></head><body>${bodyContent}
<div class="footer"><span>KANDA PALU — Système de Surveillance Épidémiologique</span><span>Exporté le ${new Date().toLocaleDateString("fr-FR", { dateStyle: "full" })}</span></div>
</body></html>`;
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const handleExportGlobalPDF = () => {
    const d = currentData;
    const rows = d.districts.map(dist =>
      `<tr><td><strong>${dist.nom}</strong></td><td>${dist.totalCas.toLocaleString()}</td><td>+${dist.nouveaux}</td><td>${dist.taux}%</td><td>${dist.risque}</td></tr>`
    ).join("");
    const kpiBoxes = d.kpis.map(k =>
      `<div class="stat-box"><div class="stat-val">${k.value}</div><div class="stat-lbl">${k.label}</div></div>`
    ).join("");
    const html = generateHTML("Tableau de Bord — KANDA PALU", `
      <div class="header">
        <div><div class="brand">KANDA PALU</div><h1>Tableau de Bord Épidémiologique</h1><div class="date">Période : ${periode} · Zone Métropolitaine</div></div>
        <div class="date">Exporté le ${new Date().toLocaleDateString("fr-FR")}</div>
      </div>
      <h2>Indicateurs clés (${periode})</h2>
      <div class="stat-row">${kpiBoxes}</div>
      <h2>Répartition par district</h2>
      <table><thead><tr><th>District</th><th>Total cas</th><th>Nouveaux (24h)</th><th>Taux mortalité</th><th>Risque</th></tr></thead>
      <tbody>${rows}</tbody></table>
    `);
    downloadFile(`KANDA_PALU_Dashboard_${periode.replace(" ","_")}_${new Date().toISOString().slice(0,10)}.html`, html);
  };

  const handleDownloadRapport = (fileName: string) => {
    const html = generateHTML(fileName, `
      <div class="header">
        <div><div class="brand">KANDA PALU</div><h1>${fileName.replace(/\.(pdf|csv|docx|xlsx)$/i,"")}</h1></div>
        <div class="date">Téléchargé le ${new Date().toLocaleDateString("fr-FR")}</div>
      </div>
      <h2>Rapport récent</h2>
      <p style="color:#475569;margin:8px 0">Ce document contient les données épidémiologiques associées au rapport sélectionné.</p>
      <div class="stat-row">
        ${currentData.kpis.slice(0,4).map(k => `<div class="stat-box"><div class="stat-val">${k.value}</div><div class="stat-lbl">${k.label}</div></div>`).join("")}
      </div>
      <h2>Districts actifs</h2>
      <table><thead><tr><th>District</th><th>Total cas</th><th>Nouveaux</th><th>Risque</th></tr></thead>
      <tbody>${currentData.districts.map(d=>`<tr><td>${d.nom}</td><td>${d.totalCas.toLocaleString()}</td><td>+${d.nouveaux}</td><td>${d.risque}</td></tr>`).join("")}</tbody></table>
    `);
    downloadFile(`${fileName.replace(/\s+/g,"_").replace(/\.(pdf|csv|docx|xlsx)$/i,"")}_${new Date().toISOString().slice(0,10)}.html`, html);
  };

  const bottomStatIcons = [
    <Zap size={16}/>,
    <AlertTriangle size={16}/>,
    <CheckCircle size={16}/>,
    <Users size={16}/>,
  ];

  return (
    <div className="h-screen flex overflow-hidden"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 45%,#040d1a 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      <style jsx global>{`
        @keyframes fadeInRow {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media print {
          body { background: #020b18 !important; color: white; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>

      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 print:hidden">
        <div className="absolute -top-40 left-1/3 w-[600px] h-[600px] rounded-full opacity-[0.04] blur-3xl"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)" }} />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full opacity-[0.03] blur-3xl"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)" }} />
      </div>

      <Sidebar active={activeSection} setActive={setActiveSection} collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">

        {/* TOP BAR */}
        <header className="flex-shrink-0 h-14 border-b border-white/6 flex items-center justify-between px-6 bg-[#020b18]/88 backdrop-blur-xl">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-slate-600 uppercase">
              <span>Région</span>
              <ChevronRight size={10} />
              <span className="text-emerald-400">Zone Métropolitaine</span>
            </div>
            <p className="text-sm font-black text-white leading-tight">Surveillance Épidémiologique Nationale</p>
          </div>
          <div className="flex items-center gap-3 print:hidden">

            {/* Période selector */}
            <div className="relative">
              <button onClick={() => setShowPeriode(!showPeriode)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white transition-all text-xs font-bold bg-white/5">
                <Calendar size={13} /> {periode}
                <ChevronLeft size={11} className={`transition-transform ${showPeriode ? "-rotate-90" : "rotate-90"}`} />
              </button>
              {showPeriode && (
                <div className="absolute right-0 top-full mt-1 z-50 rounded-xl border border-white/10 overflow-hidden shadow-2xl bg-[#050c19]/97 backdrop-blur-md min-w-[140px]">
                  {(["7 jours","14 jours","30 jours","3 mois","6 mois"] as PeriodeType[]).map(p => (
                    <button key={p} onClick={() => { setPeriode(p); setShowPeriode(false); setSelectedDay("Jeu"); }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold hover:bg-white/8 transition-colors ${p === periode ? "text-emerald-400" : "text-slate-400"}`}>
                      {p}
                      {p === periode && <CheckCircle size={11} className="text-emerald-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={handleExportGlobalPDF}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-emerald-400/25 text-emerald-400 hover:bg-emerald-400/8 transition-all text-xs font-bold bg-emerald-400/5">
              <Download size={13} /> Télécharger PDF
            </button>

            <NotificationBell />
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto" style={{ opacity: mounted ? 1 : 0, transition: "opacity .3s ease" }}>
          <div className="px-6 py-6 space-y-6 max-w-7xl">

            {/* Alertes */}
            <div className="space-y-2 print:hidden">
              {alertes.map(({ msg, color, time, level }, i) => (
                dismissedAlerts.includes(i) ? null : (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 rounded-xl border"
                    style={{ background: `${color}06`, borderColor: `${color}20` }}>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse" style={{ background: color }} />
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ color, background: `${color}15` }}>{level}</span>
                    <p className="flex-1 text-xs text-slate-300 leading-snug">{msg}</p>
                    <span className="text-[10px] text-slate-600 flex-shrink-0 flex items-center gap-1">
                      <Clock size={9}/>{time}
                    </span>
                    <button onClick={() => setDismissedAlerts(p => [...p, i])}
                      className="text-slate-700 hover:text-slate-400 transition-colors flex-shrink-0">
                      <X size={12}/>
                    </button>
                  </div>
                )
              ))}
            </div>

            {/* Barre de Recherche */}
            <div className="relative print:hidden">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="text"
                placeholder="Rechercher un district, un patient ou des tendances…"
                className="w-full rounded-2xl border border-white/8 pl-11 pr-4 py-3.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-400/40 bg-white/4" />
            </div>

            {/* KPIs dynamiques */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {currentData.kpis.map((k, i) => <KpiCard key={`${k.label}-${periode}`} kpi={k} index={i} />)}
            </div>

            {/* Graphique + Rapports récents */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

              {/* Transmission Chart */}
              <div className="lg:col-span-2 rounded-2xl border border-white/6 p-6 bg-white/[0.025] backdrop-blur-md">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h2 className="text-base font-black text-white">Tendances de la vitesse de transmission</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Moyenne mobile ({periode})</p>
                  </div>
                </div>
                <TransmissionChart
                  weeklyData={currentData.weeklyData}
                  selectedDay={selectedDay}
                  onSelect={setSelectedDay}
                />
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/6 text-slate-500 text-xs">
                  <div className="flex items-center gap-2">
                    <Info size={13} />
                    <span className="font-semibold">{selectedDay}</span>
                    {selectedData && (
                      <span>
                        · Réel : <span className="text-sky-400 font-bold">{selectedData.actual.toLocaleString()}</span>
                        {" "}· Proj : <span className="text-slate-400">{selectedData.projected.toLocaleString()}</span>
                      </span>
                    )}
                  </div>
                  {/* ✅ Lien vers la page rapports complète */}
                  <Link href="/medical/rapports"
                    className="flex items-center gap-1 text-sky-400 hover:text-sky-300 font-bold transition-colors">
                    VOIR LE MODÈLE COMPLET <ArrowUpRight size={11} />
                  </Link>
                </div>
              </div>

              {/* Rapports récents */}
              <div className="rounded-2xl border border-white/6 overflow-hidden bg-white/[0.025] backdrop-blur-md print:hidden">
                <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Rapports Récents</h3>
                  {/* ✅ Lien "Voir tous" vers la page rapports */}
                  <Link href="/medical/rapports"
                    className="flex items-center gap-1 text-[11px] font-bold text-sky-400 hover:text-sky-300 transition-colors">
                    Voir tous <ArrowUpRight size={11}/>
                  </Link>
                </div>
                <div className="p-4 space-y-3">
                  {rapports.map(({ nom, taille, date, color }) => (
                    <div key={nom}
                      className="flex items-center justify-between gap-3 group bg-white/[0.01] hover:bg-white/[0.03] p-2 rounded-xl border border-transparent hover:border-white/5 transition-all">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10 flex-shrink-0">
                          <FileText size={18} style={{ color }} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-200 truncate">{nom}</p>
                          <p className="text-[10px] text-slate-600 mt-0.5">{date} · {taille}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownloadRapport(nom)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/5 bg-white/5 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/10 transition-all flex-shrink-0"
                        title={`Télécharger ${nom}`}>
                        <Download size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                {/* ✅ Bouton bas "Voir tous les documents" */}
                <div className="px-4 pb-4">
                  <Link href="/medical/rapports"
                    className="w-full flex items-center justify-center py-2.5 rounded-xl border border-white/8 text-xs font-bold text-slate-400 hover:text-white hover:border-white/15 hover:bg-white/5 transition-all">
                    Voir tous les documents
                  </Link>
                </div>
              </div>
            </div>

            {/* Table des Districts dynamique */}
            <div className="rounded-2xl border border-white/6 overflow-hidden bg-white/[0.025] backdrop-blur-md">
              <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between flex-wrap gap-3 print:hidden">
                <h3 className="text-sm font-bold text-white">Répartition par District ({periode})</h3>
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input type="text" value={searchDistrict} onChange={e => setSearchDistrict(e.target.value)}
                    placeholder="Filtrer les districts…"
                    className="bg-white/5 border border-white/8 rounded-xl pl-8 pr-4 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-sky-400/30 w-48" />
                </div>
              </div>

              {/* Header */}
              <div className="grid grid-cols-5 px-5 py-3 border-b border-white/5 bg-white/[0.01]">
                {["NOM DU DISTRICT","TOTAL DES CAS","NOUVEAUX (24H)","TAUX MORTALITÉ","RISQUE"].map(h => (
                  <p key={h} className="text-[9px] font-black tracking-widests text-slate-500 uppercase">{h}</p>
                ))}
              </div>

              {/* Lignes */}
              <div className="divide-y divide-white/4">
                {filteredDistricts.map((d, i) => {
                  const rc = risqueConfig[d.risque] || { color: "#64748b", bg: "rgba(100,116,139,0.1)", label: d.risque };
                  const TrendIcon = d.tendance === "up" ? TrendingUp : d.tendance === "down" ? TrendingDown : Minus;
                  const trendColor = d.tendance === "up" ? "#ef4444" : d.tendance === "down" ? "#34d399" : "#64748b";
                  return (
                    <div key={d.nom}
                      className="grid grid-cols-5 px-5 py-4 hover:bg-white/[0.025] transition-colors cursor-pointer group"
                      style={{ animation: `fadeInRow .3s ease ${i * 0.05}s forwards` }}>
                      <div className="flex items-center gap-2 pr-4">
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: rc.color }} />
                        <p className="text-sm font-bold text-sky-400 group-hover:text-sky-300 transition-colors leading-snug">{d.nom}</p>
                      </div>
                      <div><p className="text-sm font-black text-white">{d.totalCas.toLocaleString()}</p></div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-black" style={{ color: d.nouveaux > 20 ? "#ef4444" : "#34d399" }}>+{d.nouveaux}</p>
                        <TrendIcon size={12} style={{ color: trendColor }} />
                      </div>
                      <div><p className="text-sm font-semibold text-slate-300">{d.taux}%</p></div>
                      <div>
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full"
                          style={{ color: rc.color, background: rc.bg }}>{rc.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredDistricts.length === 0 && (
                <div className="flex flex-col items-center py-12 text-center">
                  <Search size={20} className="text-slate-700 mb-2" />
                  <p className="text-sm font-bold text-white">Aucun district trouvé</p>
                </div>
              )}
            </div>

            {/* ✅ BOTTOM STATS STRIP — données dynamiques par période */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-4">
              {currentData.bottomStats.map(({ label, value, color }, i) => (
                <div key={label} className="rounded-2xl border border-white/6 p-4 flex items-center gap-3"
                  style={{ background: "rgba(255,255,255,0.02)" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                    <span style={{ color }}>{bottomStatIcons[i]}</span>
                  </div>
                  <div>
                    <p className="text-lg font-black text-white leading-none">{value}</p>
                    <p className="text-[10px] text-slate-600 font-medium mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}