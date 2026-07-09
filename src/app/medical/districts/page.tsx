"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Shield, LogOut, Bell, Search, Download, Plus,
  ChevronLeft, ChevronRight, TrendingUp, TrendingDown,
  Minus, MapPin, Users, Activity, AlertTriangle,
  BarChart3, FileText, Settings, Eye, MoreHorizontal,
  X, CheckCircle, Save, ArrowLeft, Filter,
  Zap, Heart, Clock, ArrowUpRight, Info,
} from "lucide-react";
import { useMedicalStore } from "@/store/medicalStore";
import NotificationBell from "@/components/medical/NotificationBell";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type RisqueLevel = "critique" | "modere" | "stable" | "faible";
type NavSection = "dashboard" | "surveillance" | "rapports" | "districts" | "alertes" | "patients" | "parametres";

interface District {
  id: string;
  nom: string;
  region: string;
  idCode: string;
  risque: RisqueLevel;
  tauxTransmission: number;
  tendance: "up" | "down" | "stable";
  casActifs: number;
  lits: number;
  personnel: number;
  vaccination: number;
  description: string;
  lastUpdate: string;
  chartData: number[];
  equipes: number;
  featured?: boolean;
}

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const risqueConfig: Record<RisqueLevel, {
  label: string; color: string; bg: string; border: string; glow: string; pulse: boolean;
}> = {
  critique: { label: "RISQUE CRITIQUE", color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.25)",   glow: "rgba(239,68,68,0.15)",   pulse: true  },
  modere:   { label: "RISQUE MODÉRÉ",   color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.25)",  glow: "rgba(245,158,11,0.12)",  pulse: false },
  stable:   { label: "STABLE",          color: "#34d399", bg: "rgba(52,211,153,0.1)",  border: "rgba(52,211,153,0.25)",  glow: "rgba(52,211,153,0.1)",   pulse: false },
  faible:   { label: "FAIBLE RISQUE",   color: "#38bdf8", bg: "rgba(56,189,248,0.1)",  border: "rgba(56,189,248,0.25)",  glow: "rgba(56,189,248,0.08)",  pulse: false },
};

// ─── DATA ─────────────────────────────────────────────────────────────────────
const initDistricts: District[] = [
  {
    id: "DST-4402", nom: "Hopital Laquintini de Douala", region: "Région A", idCode: "DST-4402",
    risque: "critique", tauxTransmission: 1.82, tendance: "up", casActifs: 1240,
    lits: 85, personnel: 120, vaccination: 92, equipes: 6,
    description: "Zone de surveillance urbaine principale avec des installations de test à haute densité et des équipes d'intervention rapide.",
    lastUpdate: "Il y a 2 min",
    chartData: [20, 35, 28, 55, 42, 68, 80, 95, 88, 110, 98, 130],
    featured: true,
  },
  {
    id: "DST-9182", nom: "Hopital General de Douala", region: "Région C", idCode: "DST-9182",
    risque: "modere", tauxTransmission: 0.94, tendance: "down", casActifs: 412,
    lits: 72, personnel: 89, vaccination: 78, equipes: 4,
    description: "Secteur côtier avec surveillance renforcée des voies fluviales. Équipes mobiles déployées.",
    lastUpdate: "Il y a 1 heure",
    chartData: [80, 72, 65, 58, 70, 62, 55, 48, 52, 45, 42, 38],
  },
  {
    id: "DST-0052", nom: "Hopital de District de Deido", region: "Région B", idCode: "DST-0052",
    risque: "stable", tauxTransmission: 0.45, tendance: "stable", casActifs: 88,
    lits: 91, personnel: 67, vaccination: 95, equipes: 3,
    description: "Zone de hauts plateaux avec faible densité. Protocoles standards en vigueur.",
    lastUpdate: "Il y a 5 heures",
    chartData: [45, 42, 44, 41, 43, 45, 44, 42, 43, 44, 45, 45],
  },
  {
    id: "DST-7731", nom: "Polyclinique Odyssee", region: "Région D", idCode: "DST-7731",
    risque: "critique", tauxTransmission: 2.14, tendance: "up", casActifs: 2180,
    lits: 58, personnel: 145, vaccination: 61, equipes: 8,
    description: "Corridor commercial à forte mobilité. Clusters actifs identifiés dans 3 sous-zones.",
    lastUpdate: "Il y a 15 min",
    chartData: [30, 45, 62, 78, 95, 115, 130, 155, 170, 190, 210, 240],
  },
  {
    id: "DST-3310", nom: "Clinique Rose", region: "Région E", idCode: "DST-3310",
    risque: "faible", tauxTransmission: 0.28, tendance: "down", casActifs: 34,
    lits: 95, personnel: 52, vaccination: 98, equipes: 2,
    description: "Zone périphérique avec excellente couverture vaccinale. Situation sous contrôle.",
    lastUpdate: "Il y a 3 heures",
    chartData: [60, 52, 44, 38, 32, 28, 25, 22, 20, 18, 16, 14],
  },
  {
    id: "DST-5580", nom: "Hopital de District de Newbell", region: "Région F", idCode: "DST-5580",
    risque: "modere", tauxTransmission: 0.71, tendance: "stable", casActifs: 287,
    lits: 68, personnel: 78, vaccination: 82, equipes: 3,
    description: "District fluvial avec surveillance hydrologique. Campagne de prévention en cours.",
    lastUpdate: "Il y a 2 heures",
    chartData: [50, 55, 58, 52, 60, 58, 55, 60, 62, 58, 55, 57],
  },
];

const sitesTable = [
  { nom: "St. Jude Medical Center",        statut: "critique", cas24h: 18,  taux: 2.10 },
  { nom: "Regional Health Clinic B",       statut: "stable",   cas24h: 2,   taux: 0.82 },
  { nom: "District Lab Central",           statut: "modere",   cas24h: 7,   taux: 1.24 },
  { nom: "Poste de Santé Akwa Nord",       statut: "faible",   cas24h: 0,   taux: 0.31 },
  { nom: "Polyclinique Côtière",           statut: "critique", cas24h: 24,  taux: 2.88 },
  { nom: "Centre Vaccinal Bepanda",        statut: "stable",   cas24h: 1,   taux: 0.15 },
];

// ─── MINI SPARKLINE ───────────────────────────────────────────────────────────
function Sparkline({ data, color }: { data: number[]; color: string }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 400); return () => clearTimeout(t); }, []);
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 100; const h = 40;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 6) - 3}`).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-10 overflow-visible">
      <defs>
        <linearGradient id={`grad-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Area fill */}
      <polygon
        points={`0,${h} ${pts} ${w},${h}`}
        fill={`url(#grad-${color.replace("#","")})`}
        style={{ opacity: animated ? 1 : 0, transition: "opacity .8s ease" }}
      />
      {/* Line */}
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={animated ? "none" : "200"}
        strokeDashoffset={animated ? "0" : "200"}
        style={{ transition: "stroke-dashoffset 1.2s ease" }}
      />
    </svg>
  );
}

// ─── DISTRICT CARD ────────────────────────────────────────────────────────────
function DistrictCard({ district, onView, delay = 0 }: {
  district: District; onView: () => void; delay?: number;
}) {
  const rc = risqueConfig[district.risque];
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const TrendIcon = district.tendance === "up" ? TrendingUp : district.tendance === "down" ? TrendingDown : Minus;
  const trendColor = district.tendance === "up" ? "#ef4444" : district.tendance === "down" ? "#34d399" : "#64748b";

  return (
    <div ref={ref}
      className="relative rounded-3xl border overflow-hidden cursor-pointer group transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl"
      style={{
        background: "linear-gradient(145deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01))",
        borderColor: rc.border,
        backdropFilter: "blur(12px)",
        boxShadow: `0 0 0 1px ${rc.border}, 0 8px 32px ${rc.glow}`,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity .6s ease ${delay}ms, transform .6s ease ${delay}ms, box-shadow .3s`,
      }}
      onClick={onView}>

      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg,${rc.color},transparent)` }} />

      {/* Glow bg */}
      <div className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity"
        style={{ background: rc.color }} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            {/* Risk badge */}
            <div className="flex items-center gap-2 mb-2">
              {rc.pulse && (
                <span className="relative w-2 h-2 flex-shrink-0">
                  <span className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ background: rc.color }} />
                  <span className="relative w-2 h-2 rounded-full" style={{ background: rc.color }} />
                </span>
              )}
              <span className="text-[9px] font-black tracking-[0.15em] uppercase"
                style={{ color: rc.color }}>{rc.label}</span>
            </div>
            <h3 className="text-lg font-black text-white leading-tight group-hover:text-sky-100 transition-colors">
              {district.nom}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
              ID: {district.idCode} <span className="text-slate-700">·</span> {district.region}
            </p>
          </div>
          <button className="p-1.5 rounded-xl text-slate-600 hover:text-slate-300 hover:bg-white/8 transition-all opacity-0 group-hover:opacity-100"
            onClick={e => e.stopPropagation()}>
            <MoreHorizontal size={15} />
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-[9px] font-black tracking-[0.15em] text-slate-600 uppercase mb-1">Taux de Transmission</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-black" style={{ color: rc.color }}>{district.tauxTransmission.toFixed(2)}</p>
              <TrendIcon size={16} style={{ color: trendColor }} />
            </div>
          </div>
          <div>
            <p className="text-[9px] font-black tracking-[0.15em] text-slate-600 uppercase mb-1">Cas Actifs</p>
            <p className="text-2xl font-black text-white">{district.casActifs.toLocaleString()}</p>
          </div>
        </div>

        {/* Sparkline */}
        <div className="mb-4">
          <Sparkline data={district.chartData} color={rc.color} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/6">
          <div className="flex items-center gap-1.5 text-slate-600 text-[10px] font-medium">
            <Clock size={10} />
            {district.lastUpdate}
          </div>
          <button className="flex items-center gap-1.5 text-[11px] font-bold transition-colors hover:gap-2.5"
            style={{ color: rc.color }}>
            Voir l'analyse complète <ArrowUpRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── FEATURED DISTRICT ────────────────────────────────────────────────────────
function FeaturedDistrict({ district, onView }: { district: District; onView: () => void }) {
  const rc = risqueConfig[district.risque];
  return (
    <div className="relative rounded-3xl overflow-hidden cursor-pointer group border border-white/8 hover:-translate-y-1 transition-all duration-300 hover:shadow-2xl"
      style={{ background: "linear-gradient(135deg,#0a1e35 0%,#0f2845 60%,#0a1e35 100%)", boxShadow: `0 0 40px ${rc.glow}` }}
      onClick={onView}>

      {/* Map pattern */}
      <div className="relative h-36 overflow-hidden border-b border-white/6"
        style={{ background: "linear-gradient(135deg,#0a2a1a,#0d3d2a,#0a2535)" }}>
        <svg className="absolute inset-0 w-full h-full opacity-25" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="heatGrad" cx="40%" cy="45%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.6"/>
              <stop offset="100%" stopColor="#0d3d2a" stopOpacity="0"/>
            </radialGradient>
          </defs>
          {[20,40,60,80,100].map((r,i) => <ellipse key={i} cx="160" cy="75" rx={r*1.8} ry={r} fill="none" stroke="#ef4444" strokeWidth="0.6" opacity={0.06+i*0.04}/>)}
          {[15,30,50,70].map((r,i) => <ellipse key={i} cx="280" cy="60" rx={r*1.4} ry={r*0.8} fill="none" stroke="#38bdf8" strokeWidth="0.5" opacity={0.04+i*0.02}/>)}
          <rect x="5" y="5" width="390" height="140" fill="url(#heatGrad)" opacity="0.4"/>
          {/* District shapes */}
          {[[40,30,80,60],[130,20,100,50],[250,40,90,70],[60,80,70,50],[180,70,85,55]].map(([x,y,w,h],i) => (
            <rect key={i} x={x} y={y} width={w} height={h} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.8" rx="2"/>
          ))}
          <circle cx="160" cy="75" r="5" fill="#ef4444" opacity="0.9"/>
          <circle cx="160" cy="75" r="12" fill="#ef4444" opacity="0.2"/>
        </svg>
        {/* Live badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 bg-black/40 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          <span className="text-[10px] font-bold text-white/80 uppercase tracking-wide">Carte thermique en direct</span>
        </div>
        <div className="absolute top-3 right-3 px-2 py-1 rounded-lg border border-white/15 bg-black/40 backdrop-blur-sm">
          <span className="text-[10px] font-bold text-white/60">QG de District — Zone 01</span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-xl font-black text-white mb-1">{district.nom}</h3>
        <p className="text-xs text-slate-500 leading-relaxed mb-4">{district.description}</p>

        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: "LITS",      value: `${district.lits}%`,        color: "#38bdf8" },
            { label: "PERSONNEL", value: district.personnel.toString(), color: "#a78bfa" },
            { label: "VACC.",     value: `${district.vaccination}%`,  color: "#34d399" },
          ].map(({ label, value, color }) => (
            <div key={label} className="text-center rounded-2xl py-3 border border-white/6"
              style={{ background: "rgba(255,255,255,0.03)" }}>
              <p className="text-lg font-black" style={{ color }}>{value}</p>
              <p className="text-[9px] font-black tracking-widests text-slate-600 uppercase mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {[...Array(Math.min(district.equipes, 4))].map((_, i) => (
              <div key={i} className="w-7 h-7 rounded-full border-2 border-slate-900 flex items-center justify-center text-[9px] font-black text-white"
                style={{ background: `linear-gradient(135deg,${["#0ea5e9","#a78bfa","#34d399","#f59e0b"][i % 4]},${["#2563eb","#7c3aed","#059669","#d97706"][i % 4]})`, marginLeft: i > 0 ? "-6px" : "0" }}>
                {String.fromCharCode(65 + i)}
              </div>
            ))}
            {district.equipes > 4 && (
              <span className="text-[10px] font-bold text-slate-500 ml-1">+{district.equipes - 4}</span>
            )}
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02]"
            style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 4px 16px rgba(14,165,233,0.3)" }}>
            Ouvrir le tableau de bord
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── NEW DISTRICT MODAL ───────────────────────────────────────────────────────
function NewDistrictModal({ onClose, onSave }: {
  onClose: () => void; onSave: (d: District) => void;
}) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    nom: "", region: "", idCode: "", description: "",
    risque: "modere" as RisqueLevel,
    tauxTransmission: "", casActifs: "", lits: "",
    personnel: "", vaccination: "", equipes: "",
  });
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));
  const steps = ["Identification", "Indicateurs", "Ressources"];

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  const handleSave = () => {
    const newD: District = {
      id: `DST-${Math.floor(Math.random() * 9000 + 1000)}`,
      nom: form.nom, region: form.region,
      idCode: form.idCode || `DST-${Math.floor(Math.random() * 9000 + 1000)}`,
      risque: form.risque,
      tauxTransmission: parseFloat(form.tauxTransmission) || 0,
      tendance: "stable", casActifs: parseInt(form.casActifs) || 0,
      lits: parseInt(form.lits) || 0, personnel: parseInt(form.personnel) || 0,
      vaccination: parseInt(form.vaccination) || 0, equipes: parseInt(form.equipes) || 0,
      description: form.description,
      lastUpdate: "À l'instant",
      chartData: Array.from({ length: 12 }, () => Math.floor(Math.random() * 60 + 20)),
    };
    onSave(newD);
    onClose();
  };

  const canNext1 = form.nom.trim().length > 0 && form.region.trim().length > 0;
  const canNext2 = form.tauxTransmission.trim().length > 0;
  const canSave = form.personnel.trim().length > 0;

  const inputCls = "w-full bg-white/[0.04] border border-white/8 focus:border-sky-400/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-all";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 shadow-2xl"
        style={{ background: "linear-gradient(145deg,rgba(8,18,35,0.99),rgba(5,12,25,0.99))", backdropFilter: "blur(32px)", boxShadow: "0 40px 100px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)", animation: "modalIn .25s cubic-bezier(.22,1,.36,1)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(56,189,248,0.12)", border: "1px solid rgba(56,189,248,0.25)" }}>
              <MapPin size={18} className="text-sky-400" />
            </div>
            <div>
              <p className="text-base font-black text-white">Nouveau District</p>
              <p className="text-[11px] text-slate-500">Étape {step}/3 — {steps[step - 1]}</p>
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
              const done = step > idx; const active = step === idx;
              return (
                <div key={label} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all
                      ${done ? "bg-sky-400 text-white" : active ? "border-2 border-sky-400 text-sky-400 bg-sky-400/8" : "border border-white/15 text-slate-600"}`}>
                      {done ? <CheckCircle size={13} /> : idx}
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
        </div>

        <div className="px-6 py-4 space-y-4">

          {/* STEP 1 — Identification */}
          {step === 1 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                    Nom du district <span className="text-red-400">*</span>
                  </label>
                  <input value={form.nom} onChange={e => set("nom")(e.target.value)}
                    placeholder="Ex: Hopital Laquintini" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                    Région <span className="text-red-400">*</span>
                  </label>
                  <input value={form.region} onChange={e => set("region")(e.target.value)}
                    placeholder="Ex: Région A" className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Code ID (auto-généré si vide)</label>
                <input value={form.idCode} onChange={e => set("idCode")(e.target.value)}
                  placeholder="Ex: DST-4402" className={inputCls} />
              </div>
              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Niveau de risque initial</label>
                <div className="grid grid-cols-4 gap-2">
                  {(["faible","modere","stable","critique"] as RisqueLevel[]).map(r => {
                    const rc = risqueConfig[r];
                    return (
                      <button key={r} onClick={() => set("risque")(r)}
                        className="py-2.5 rounded-xl border text-[10px] font-bold transition-all"
                        style={{
                          borderColor: form.risque === r ? rc.border : "rgba(255,255,255,0.07)",
                          background: form.risque === r ? rc.bg : "rgba(255,255,255,0.02)",
                          color: form.risque === r ? rc.color : "#64748b",
                          boxShadow: form.risque === r ? `0 0 12px ${rc.glow}` : "none",
                        }}>
                        {r === "faible" ? "Faible" : r === "modere" ? "Modéré" : r === "stable" ? "Stable" : "Critique"}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Description</label>
                <textarea value={form.description} onChange={e => set("description")(e.target.value)}
                  rows={3} placeholder="Description du district, spécificités géographiques ou sanitaires…"
                  className={`${inputCls} resize-none`} />
              </div>
            </>
          )}

          {/* STEP 2 — Indicateurs */}
          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                    Taux de transmission (R0) <span className="text-red-400">*</span>
                  </label>
                  <input type="number" step="0.01" min="0" value={form.tauxTransmission} onChange={e => set("tauxTransmission")(e.target.value)}
                    placeholder="Ex: 1.82" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Cas actifs actuels</label>
                  <input type="number" min="0" value={form.casActifs} onChange={e => set("casActifs")(e.target.value)}
                    placeholder="Ex: 1240" className={inputCls} />
                </div>
              </div>

              {/* Risk preview */}
              <div className="rounded-2xl border p-4 flex items-center gap-3"
                style={{ borderColor: risqueConfig[form.risque].border, background: risqueConfig[form.risque].bg }}>
                <Info size={15} style={{ color: risqueConfig[form.risque].color }} />
                <div>
                  <p className="text-xs font-bold" style={{ color: risqueConfig[form.risque].color }}>
                    Niveau : {risqueConfig[form.risque].label}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {form.tauxTransmission ? `R0 = ${form.tauxTransmission}` : "Entrez le taux de transmission pour voir l'analyse"}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Taux de vaccination (%)</label>
                <div className="space-y-2">
                  <input type="range" min="0" max="100" value={form.vaccination || "0"}
                    onChange={e => set("vaccination")(e.target.value)} className="w-full accent-sky-400" />
                  <div className="flex justify-between text-[10px] text-slate-600">
                    <span>0%</span>
                    <span className="text-sky-400 font-bold">{form.vaccination || 0}% couverture vaccinale</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* STEP 3 — Ressources */}
          {step === 3 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                    Personnel médical <span className="text-red-400">*</span>
                  </label>
                  <input type="number" min="0" value={form.personnel} onChange={e => set("personnel")(e.target.value)}
                    placeholder="Ex: 120" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Capacité lits (%)</label>
                  <input type="number" min="0" max="100" value={form.lits} onChange={e => set("lits")(e.target.value)}
                    placeholder="Ex: 85" className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Équipes de terrain</label>
                <input type="number" min="0" value={form.equipes} onChange={e => set("equipes")(e.target.value)}
                  placeholder="Ex: 6" className={inputCls} />
              </div>

              {/* Récap */}
              <div className="rounded-2xl border border-sky-400/15 p-4" style={{ background: "rgba(56,189,248,0.04)" }}>
                <p className="text-[10px] font-black text-sky-400 uppercase tracking-widests mb-3">Récapitulatif</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Nom",         value: form.nom || "—"                    },
                    { label: "Région",      value: form.region || "—"                 },
                    { label: "Risque",      value: risqueConfig[form.risque].label     },
                    { label: "Taux R0",     value: form.tauxTransmission || "—"       },
                    { label: "Cas actifs",  value: form.casActifs || "0"              },
                    { label: "Vaccination", value: `${form.vaccination || 0}%`         },
                  ].map(({ label, value }) => (
                    <div key={label} className="rounded-xl p-2.5 border border-white/5" style={{ background: "rgba(255,255,255,0.03)" }}>
                      <p className="text-[9px] text-slate-600 uppercase font-black tracking-widests mb-0.5">{label}</p>
                      <p className="text-xs font-bold text-slate-200 truncate">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-6 py-5 border-t border-white/8">
          {step > 1 ? (
            <button onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
              <ArrowLeft size={14} /> Retour
            </button>
          ) : (
            <button onClick={onClose}
              className="px-4 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
              Annuler
            </button>
          )}
          <div className="flex-1" />
          {step < 3 ? (
            <button onClick={() => setStep(s => s + 1)}
              disabled={step === 1 ? !canNext1 : !canNext2}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg,#38bdf8,#2563eb)", boxShadow: "0 4px 16px rgba(56,189,248,0.3)" }}>
              Continuer →
            </button>
          ) : (
            <button onClick={handleSave} disabled={!canSave}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg,#34d399,#059669)", boxShadow: "0 4px 20px rgba(52,211,153,0.35)" }}>
              <Save size={15} /> Enregistrer le district
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes modalIn { from{opacity:0;transform:scale(0.95) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }
        input[type=range] { -webkit-appearance:none; appearance:none; height:4px; border-radius:4px; background:rgba(255,255,255,0.08); outline:none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; background:#38bdf8; cursor:pointer; box-shadow:0 0 8px rgba(56,189,248,0.4); }
      `}</style>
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
  const nav = [
    { id: "dashboard",    label: "Tableau de bord",  icon: <BarChart3 size={17}/>,     href: "/medical/dashboard" },
    { id: "surveillance", label: "Surveillance",      icon: <Activity size={17}/>,      href: "/medical/surveillance", badge: 3 },
    { id: "districts",   label: "Par district",       icon: <MapPin size={17}/>,        href: "/medical/districts"  },
    { id: "rapports",    label: "Rapports",            icon: <FileText size={17}/>,      href: "/medical/rapports"   },
    { id: "alertes",     label: "Alertes",             icon: <AlertTriangle size={17}/>, href: "/medical/alertes", badge: 3 },
    { id: "patients",    label: "Patients",            icon: <Users size={17}/>,         href: "/medical/patients"   },
    { id: "parametres",    label: "Paramètres",          icon: <Settings size={17}/>,                   href: "/medical/parametres"  },
  ];

  return (
    <aside className={`flex-shrink-0 flex flex-col transition-all duration-300 border-r border-white/6 ${collapsed ? "w-[72px]" : "w-60"}`}
      style={{ background: "linear-gradient(180deg,#0a1628 0%,#060f1e 100%)" }}>
      <div className={`flex items-center gap-3 h-14 border-b border-white/6 ${collapsed ? "justify-center" : "px-5"}`}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0">
          <Shield size={15} className="text-white" />
        </div>
        {!collapsed && <div><p className="text-white font-black text-xs tracking-[0.15em] uppercase">KANDA PALU</p><p className="text-emerald-400/60 text-[9px] tracking-widests uppercase mt-0.5">Surveillance Méd.</p></div>}
      </div>
      {!collapsed && <DoctorCard collapsed={collapsed} />}
      <nav className="flex-1 px-2 pt-2 space-y-0.5 overflow-y-auto">
        {nav.map(({ id, label, icon, href, badge }) => {
          const isActive = id === "districts";
          return (
            <Link key={id} href={href}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative group ${collapsed ? "justify-center" : ""} ${isActive ? "text-white" : "text-slate-500 hover:text-slate-200 hover:bg-white/5"}`}
              style={isActive ? { background: "rgba(56,189,248,0.12)" } : {}}>
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-sky-400" />}
              <span style={{ color: isActive ? "#38bdf8" : undefined }}>{icon}</span>
              {!collapsed && (<><span className="flex-1 text-xs font-semibold text-left">{label}</span>{badge && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-red-500 text-white">{badge}</span>}</>)}
              {collapsed && <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 border border-white/10 text-white text-xs rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-xl z-50">{label}</div>}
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
export default function DistrictsPage() {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [districts, setDistricts] = useState<District[]>(initDistricts);
  const [query, setQuery] = useState("");
  const [filterRisque, setFilterRisque] = useState<RisqueLevel | "tous">("tous");
  const [showNew, setShowNew] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const showSuccess = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(""), 3000); };

  const handleSaveNew = (d: District) => {
    setDistricts(prev => [d, ...prev]);
    showSuccess(`District "${d.nom}" créé avec succès !`);
  };

  // ✅ PDF download
  const handleDownloadPDF = () => {
    const content = `KANDA PALU — Districts Régionaux\n${"=".repeat(50)}\n\n${districts.map(d => `District: ${d.nom}\nRégion: ${d.region}\nID: ${d.idCode}\nRisque: ${risqueConfig[d.risque].label}\nTaux R0: ${d.tauxTransmission}\nCas actifs: ${d.casActifs}\nPersonnel: ${d.personnel}\nVaccination: ${d.vaccination}%\nDernière MAJ: ${d.lastUpdate}\n${"-".repeat(40)}\n`).join("\n")}\n\nGénéré le: ${new Date().toLocaleString("fr-FR")}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `Districts_Kanda_Palu_${Date.now()}.pdf`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    showSuccess("Téléchargement du PDF démarré !");
  };

  const filtered = districts.filter(d => {
    const matchQ = !query || d.nom.toLowerCase().includes(query.toLowerCase()) || d.region.toLowerCase().includes(query.toLowerCase()) || d.idCode.toLowerCase().includes(query.toLowerCase());
    const matchR = filterRisque === "tous" || d.risque === filterRisque;
    return matchQ && matchR;
  });

  const featured = filtered.find(d => d.featured) ?? filtered[0];
  const nonFeatured = filtered.filter(d => d !== featured);

  return (
    <div className="h-screen flex overflow-hidden"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 45%,#040d1a 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/3 w-[600px] h-[600px] rounded-full opacity-[0.04] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "9s" }} />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-[0.03] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)", animationDuration: "11s" }} />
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
            <span className="text-sky-400 font-bold">Districts</span>
          </div>
          <div className="flex items-center gap-3">
            {successMsg && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-400/20 bg-emerald-400/8 text-emerald-400 text-xs font-bold">
                <CheckCircle size={12}/> {successMsg}
              </div>
            )}
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(12px)", transition: "all .5s ease" }}>
          <div className="px-6 py-6 max-w-7xl space-y-6">

            {/* Page hero */}
            <div className="flex items-end justify-between flex-wrap gap-4">
              <div>
                <p className="text-[10px] font-black tracking-[0.2em] text-sky-400/70 uppercase mb-1">Médical · Zone Métropolitaine</p>
                <h1 className="text-4xl font-black text-white leading-tight tracking-tight">
                  Districts<br/>
                  <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">Régionaux</span>
                </h1>
                <p className="text-slate-400 text-sm mt-2 max-w-md leading-relaxed">
                  Surveillez les indicateurs de santé publique, les taux de transmission et l'allocation des ressources dans toutes les zones administratives actives.
                </p>
              </div>
              <div className="flex items-center gap-3">
                {/* ✅ "Télécharger PDF" (not Exporter) */}
                <button onClick={handleDownloadPDF}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-white/10 text-slate-300 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all text-sm font-bold">
                  <Download size={15}/> Télécharger PDF
                </button>
                {/* ✅ "Nouveau District" opens modal */}
                <button onClick={() => setShowNew(true)}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-black text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{ background: "linear-gradient(135deg,#38bdf8,#2563eb)", boxShadow: "0 4px 20px rgba(56,189,248,0.3)" }}>
                  <Plus size={15}/> Nouveau District
                </button>
              </div>
            </div>

            {/* Search + filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" value={query} onChange={e => setQuery(e.target.value)}
                  placeholder="Rechercher par nom, région…"
                  className="w-full rounded-2xl border border-white/8 pl-11 pr-4 py-3.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-sky-400/40 transition-all"
                  style={{ background: "rgba(255,255,255,0.04)" }} />
                {query && <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300"><X size={14}/></button>}
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Filter chips */}
                <div className="flex items-center gap-1.5 p-1 rounded-xl border border-white/6" style={{ background: "rgba(255,255,255,0.02)" }}>
                  <button onClick={() => setFilterRisque("tous")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filterRisque === "tous" ? "bg-white/10 text-white" : "text-slate-500 hover:text-slate-300"}`}>
                    Tous
                  </button>
                  {(["critique","modere","stable","faible"] as RisqueLevel[]).map(r => {
                    const rc = risqueConfig[r];
                    return (
                      <button key={r} onClick={() => setFilterRisque(r)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${filterRisque === r ? "text-white" : "text-slate-500 hover:text-slate-300"}`}
                        style={filterRisque === r ? { background: rc.bg, color: rc.color, boxShadow: `0 0 8px ${rc.glow}` } : {}}>
                        {r === "faible" ? "Faible" : r === "modere" ? "Modéré" : r === "stable" ? "Stable" : "Critique"}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] text-slate-500 ml-auto font-medium">
                  {filtered.length} district{filtered.length !== 1 ? "s" : ""} affiché{filtered.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            {/* KPI summary strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Districts actifs",   value: districts.length.toString(), color: "#38bdf8", icon: <MapPin size={16}/>      },
                { label: "Cas critiques",       value: districts.filter(d => d.risque === "critique").reduce((a, d) => a + d.casActifs, 0).toLocaleString(), color: "#ef4444", icon: <AlertTriangle size={16}/> },
                { label: "Personnel total",     value: districts.reduce((a, d) => a + d.personnel, 0).toLocaleString(), color: "#a78bfa", icon: <Users size={16}/>       },
                { label: "Vaccination moy.",    value: `${Math.round(districts.reduce((a, d) => a + d.vaccination, 0) / districts.length)}%`, color: "#34d399", icon: <CheckCircle size={16}/> },
              ].map(({ label, value, color, icon }) => (
                <div key={label} className="rounded-2xl border border-white/6 p-4 flex items-center gap-3"
                  style={{ background: "rgba(255,255,255,0.025)" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                    <span style={{ color }}>{icon}</span>
                  </div>
                  <div>
                    <p className="text-xl font-black text-white leading-none">{value}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-medium">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Featured + cards */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center py-20 text-center">
                <div className="w-16 h-16 rounded-2xl border border-white/8 flex items-center justify-center mb-4">
                  <Search size={24} className="text-slate-700" />
                </div>
                <p className="text-white font-bold text-lg mb-1">Aucun district trouvé</p>
                <p className="text-slate-500 text-sm mb-4">Modifiez votre recherche ou créez un nouveau district.</p>
                <button onClick={() => setShowNew(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02]"
                  style={{ background: "linear-gradient(135deg,#38bdf8,#2563eb)" }}>
                  <Plus size={14}/> Nouveau District
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Featured card (large) */}
                {featured && (
                  <div className="lg:col-span-1">
                    <FeaturedDistrict district={featured} onView={() => setSelectedDistrict(featured)} />
                  </div>
                )}
                {/* Grid cards */}
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {nonFeatured.slice(0, 4).map((d, i) => (
                    <DistrictCard key={d.id} district={d} onView={() => setSelectedDistrict(d)} delay={i * 80} />
                  ))}
                </div>
              </div>
            )}

            {/* Low activity districts */}
            {filtered.length > 5 && (
              <div className="rounded-2xl border border-white/6 overflow-hidden"
                style={{ background: "rgba(255,255,255,0.02)" }}>
                <div className="px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
                  <p className="text-sm font-bold text-white">Autres districts surveillés</p>
                  <span className="text-[11px] text-slate-500">{nonFeatured.slice(4).length} district{nonFeatured.slice(4).length !== 1 ? "s" : ""}</span>
                </div>
                <div className="divide-y divide-white/4">
                  {nonFeatured.slice(4).map((d, i) => {
                    const rc = risqueConfig[d.risque];
                    return (
                      <div key={d.id}
                        className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors cursor-pointer group"
                        onClick={() => setSelectedDistrict(d)}>
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: rc.color }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-200 truncate group-hover:text-sky-200 transition-colors">{d.nom}</p>
                          <p className="text-[10px] text-slate-600 mt-0.5">{d.region} · Activité minimale signalée lors du dernier cycle</p>
                        </div>
                        <div className="w-24">
                          <Sparkline data={d.chartData} color={rc.color} />
                        </div>
                        <span className="text-[10px] font-bold flex-shrink-0" style={{ color: rc.color }}>
                          {Math.round(d.casActifs / d.casActifs * 100 * (d.tauxTransmission / 3))}% RISQUE
                        </span>
                        <ChevronRight size={13} className="text-slate-700 group-hover:text-slate-400 transition-colors flex-shrink-0" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sites table */}
            <div className="rounded-2xl border border-white/6 overflow-hidden pb-4"
              style={{ background: "rgba(255,255,255,0.025)" }}>
              <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                <p className="text-sm font-bold text-white">Tous les sites de surveillance</p>
                <button className="text-slate-600 hover:text-slate-400 transition-colors"><Filter size={14}/></button>
              </div>
              <div className="grid grid-cols-4 px-5 py-3 border-b border-white/5">
                {["NOM DU SITE","STATUT","CAS (24H)","TAUX-R"].map(h => (
                  <p key={h} className="text-[9px] font-black tracking-widests text-slate-600 uppercase">{h}</p>
                ))}
              </div>
              <div className="divide-y divide-white/4">
                {sitesTable.map((s, i) => {
                  const rc = risqueConfig[s.statut as RisqueLevel];
                  return (
                    <div key={s.nom} className="grid grid-cols-4 px-5 py-3.5 items-center hover:bg-white/[0.02] transition-colors"
                      style={{ animation: `fadeIn .4s ease ${i * 0.05}s both` }}>
                      <p className="text-sm font-bold text-white leading-snug">{s.nom}</p>
                      <span className="text-[9px] font-black px-2 py-1 rounded-full w-fit"
                        style={{ color: rc.color, background: rc.bg, border: `1px solid ${rc.border}` }}>
                        {rc.label}
                      </span>
                      <p className="text-sm font-bold" style={{ color: s.cas24h > 10 ? "#ef4444" : "#34d399" }}>+{s.cas24h}</p>
                      <p className="text-sm font-bold text-slate-300">{s.taux.toFixed(2)}</p>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </main>
      </div>

      {/* ── MODALS ── */}
      {showNew && <NewDistrictModal onClose={() => setShowNew(false)} onSave={handleSaveNew} />}

      {/* Detail modal */}
      {selectedDistrict && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedDistrict(null)} />
          <div className="relative w-full max-w-md rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
            style={{ background: "rgba(5,12,25,0.98)", backdropFilter: "blur(32px)", animation: "modalIn .25s ease" }}>
            {(() => {
              const d = selectedDistrict;
              const rc = risqueConfig[d.risque];
              return (
                <>
                  <div className="px-6 py-5 border-b border-white/8 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        {rc.pulse && <span className="relative w-2 h-2"><span className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ background: rc.color }} /><span className="relative w-2 h-2 rounded-full" style={{ background: rc.color }} /></span>}
                        <span className="text-[9px] font-black tracking-widests uppercase" style={{ color: rc.color }}>{rc.label}</span>
                      </div>
                      <h2 className="text-xl font-black text-white">{d.nom}</h2>
                      <p className="text-[11px] text-slate-500 mt-0.5">ID: {d.idCode} · {d.region}</p>
                    </div>
                    <button onClick={() => setSelectedDistrict(null)} className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:bg-white/8 transition-all"><X size={15}/></button>
                  </div>
                  <div className="px-6 py-5 space-y-4">
                    <p className="text-sm text-slate-400 leading-relaxed">{d.description}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Taux R0",         value: d.tauxTransmission.toFixed(2), color: rc.color  },
                        { label: "Cas actifs",       value: d.casActifs.toLocaleString(),  color: "#ef4444" },
                        { label: "Personnel",        value: d.personnel.toString(),         color: "#a78bfa" },
                        { label: "Vaccination",      value: `${d.vaccination}%`,            color: "#34d399" },
                        { label: "Capacité lits",    value: `${d.lits}%`,                   color: "#38bdf8" },
                        { label: "Dernière MAJ",     value: d.lastUpdate,                   color: "#64748b" },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.025)" }}>
                          <p className="text-[9px] font-black tracking-widests text-slate-600 uppercase mb-1">{label}</p>
                          <p className="text-sm font-bold" style={{ color }}>{value}</p>
                        </div>
                      ))}
                    </div>
                    <Sparkline data={d.chartData} color={rc.color} />
                  </div>
                  <div className="flex gap-3 px-6 py-4 border-t border-white/8">
                    <button onClick={() => setSelectedDistrict(null)} className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white text-sm font-bold transition-all">Fermer</button>
                    <div className="flex-1" />
                    <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black text-white transition-all hover:scale-[1.02]"
                      style={{ background: "linear-gradient(135deg,#38bdf8,#2563eb)" }}>
                      <ArrowUpRight size={14}/> Analyse complète
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      <style>{`
        @keyframes modalIn { from{opacity:0;transform:scale(0.95) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes fadeIn  { from{opacity:0;transform:translateX(-6px)} to{opacity:1;transform:translateX(0)} }
      `}</style>
    </div>
  );
}