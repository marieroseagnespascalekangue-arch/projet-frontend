"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Home, User, Shield, MapPin, Clock, ChevronRight,
  AlertTriangle, CheckCircle, Activity, Thermometer,
  Cross, Pill, Bell, Phone, Navigation, TrendingUp,
  TrendingDown, Minus, Droplets, Bug, Wind, Eye,
  Users, Hospital, Siren, Info, ArrowLeft,
  HeartPulse, Zap, ChevronDown, ExternalLink, Star,
} from "lucide-react";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type RiskLevel = "faible" | "modere" | "eleve" | "critique";

// ─── DATA ─────────────────────────────────────────────────────────────────────
const RISK_CONFIG: Record<RiskLevel, {
  label: string; color: string; bg: string; border: string;
  glow: string; barColor: string; barWidth: string; pulse: boolean;
}> = {
  faible:   { label: "Faible risque",   color: "#34d399", bg: "rgba(52,211,153,0.08)",  border: "rgba(52,211,153,0.25)",  glow: "rgba(52,211,153,0.15)",  barColor: "from-emerald-400 to-teal-400",     barWidth: "25%",  pulse: false },
  modere:   { label: "Risque modéré",   color: "#f59e0b", bg: "rgba(245,158,11,0.08)",  border: "rgba(245,158,11,0.25)",  glow: "rgba(245,158,11,0.15)",  barColor: "from-yellow-400 to-amber-400",     barWidth: "55%",  pulse: false },
  eleve:    { label: "Risque élevé",    color: "#ef4444", bg: "rgba(239,68,68,0.08)",   border: "rgba(239,68,68,0.25)",   glow: "rgba(239,68,68,0.15)",   barColor: "from-orange-400 to-red-500",       barWidth: "78%",  pulse: true  },
  critique: { label: "Risque critique", color: "#dc2626", bg: "rgba(220,38,38,0.12)",   border: "rgba(220,38,38,0.35)",   glow: "rgba(220,38,38,0.25)",   barColor: "from-red-500 to-rose-600",         barWidth: "95%",  pulse: true  },
};

const sites = [
  { id: 1, name: "CS de Nord-Villé",     type: "Centre de santé", distance: "800m",  status: "ouvert", statusColor: "#34d399", detail: "Urgences 24h/24",     icon: Cross,    rating: 4.8, beds: 45, wait: "~12 min" },
  { id: 2, name: "Pharmacie Centrale",   type: "Pharmacie",        distance: "1.2km", status: "ouvert", statusColor: "#34d399", detail: "Test Palu rapide",    icon: Pill,     rating: 4.6, beds: null, wait: "~5 min" },
  { id: 3, name: "Clinique Espoir",      type: "Clinique",         distance: "2.5km", status: "fermé",  statusColor: "#ef4444", detail: "Ouvre à 08:00",       icon: Hospital, rating: 4.9, beds: 120, wait: null },
  { id: 4, name: "Lab Médical Avenir",   type: "Laboratoire",      distance: "3.1km", status: "ouvert", statusColor: "#34d399", detail: "Analyses express",    icon: Activity, rating: 4.7, beds: null, wait: "~20 min" },
  { id: 5, name: "CHU District Nord",    type: "Hôpital",          distance: "4.8km", status: "ouvert", statusColor: "#34d399", detail: "Toutes spécialités",  icon: Hospital, rating: 4.5, beds: 380, wait: "~35 min" },
];

const metrics = [
  { label: "Cas actifs",           value: "12",    trend: "stable",  trendVal: "0%",    icon: Activity,     color: "#38bdf8" },
  { label: "Taux d'infection",     value: "0.02%", trend: "down",    trendVal: "-0.3%", icon: TrendingDown, color: "#34d399" },
  { label: "Tests positifs / j",   value: "3",     trend: "up",      trendVal: "+1",    icon: Thermometer,  color: "#f59e0b" },
  { label: "Guérisons ce mois",    value: "47",    trend: "up",      trendVal: "+8",    icon: HeartPulse,   color: "#a78bfa" },
  { label: "Hospitalisations",     value: "2",     trend: "stable",  trendVal: "0",     icon: Hospital,     color: "#fb923c" },
  { label: "Capacité hospitalière",value: "78%",   trend: "stable",  trendVal: "Vert",  icon: Users,        color: "#34d399" },
];

const advisories = [
  { text: "Maintenir la distance sociale dans les espaces publics fréquentés", icon: Users,    priority: "normale" },
  { text: "Une hygiène régulière des mains est fortement recommandée",           icon: Droplets, priority: "haute"   },
  { text: "Restez à jour avec les rappels de vaccination saisonniers",           icon: Pill,     priority: "normale" },
  { text: "Signaler tout symptôme grippal à votre agent de santé local",         icon: Bell,     priority: "haute"   },
];

const preventionTips = [
  { icon: Bug,      label: "Moustiquaires imprégnées", desc: "Dormir protégé chaque nuit" },
  { icon: Droplets, label: "Éliminer eaux stagnantes", desc: "Inspecter votre environnement" },
  { icon: Wind,     label: "Aérer les espaces",         desc: "Circulation d'air suffisante" },
  { icon: Eye,      label: "Surveiller les symptômes",  desc: "Fièvre, frissons, maux de tête" },
];

const history = [
  { week: "S-5", level: 2, label: "Faible" },
  { week: "S-4", level: 3, label: "Faible" },
  { week: "S-3", level: 5, label: "Modéré" },
  { week: "S-2", level: 4, label: "Modéré" },
  { week: "S-1", level: 3, label: "Faible" },
  { week: "Auj", level: 3, label: "Faible" },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(timer); }
      else setVal(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return val;
}

function useInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return { ref, inView: v };
}

// ─── RISK GAUGE ───────────────────────────────────────────────────────────────
function RiskGauge({ level }: { level: RiskLevel }) {
  const cfg = RISK_CONFIG[level];
  const [animated, setAnimated] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAnimated(true), 400); return () => clearTimeout(t); }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-bold tracking-wide">
        <span style={{ color: "#34d399" }}>Faible</span>
        <span style={{ color: "#f59e0b" }}>Modéré</span>
        <span style={{ color: "#ef4444" }}>Élevé</span>
        <span style={{ color: "#dc2626" }}>Critique</span>
      </div>

      {/* track */}
      <div className="relative h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
        {/* gradient fill */}
        <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out"
          style={{
            width: animated ? cfg.barWidth : "0%",
            background: `linear-gradient(90deg, #34d399, #f59e0b, #ef4444)`,
            boxShadow: `0 0 12px ${cfg.color}60`,
          }} />
        {/* tick marks */}
        {["25%","50%","75%"].map((pos) => (
          <div key={pos} className="absolute top-0 bottom-0 w-px" style={{ left: pos, background: "rgba(0,0,0,0.3)" }} />
        ))}
        {/* indicator dot */}
        <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-lg transition-all duration-1000 ease-out"
          style={{
            left: animated ? `calc(${cfg.barWidth} - 8px)` : "0",
            background: cfg.color,
            boxShadow: `0 0 10px ${cfg.color}`,
          }} />
      </div>

      <p className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>
        La transmission est stable mais nécessite une vigilance accrue dans votre secteur.
      </p>
    </div>
  );
}

// ─── MINI CHART ───────────────────────────────────────────────────────────────
function TrendChart() {
  const maxH = 8;
  return (
    <div className="flex items-end gap-1.5 h-12">
      {history.map(({ week, level, label }, i) => {
        const isLast = i === history.length - 1;
        const color = level <= 3 ? "#34d399" : level <= 5 ? "#f59e0b" : "#ef4444";
        return (
          <div key={week} className="flex flex-col items-center gap-1 flex-1 group relative">
            {/* tooltip */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 border border-white/10 rounded-lg px-2 py-1 text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
              style={{ color }}>
              {label}
            </div>
            <div
              className="w-full rounded-t-md transition-all duration-700"
              style={{
                height: `${(level / maxH) * 100}%`,
                background: isLast ? `linear-gradient(to top, ${color}, ${color}88)` : `${color}40`,
                border: isLast ? `1px solid ${color}` : "none",
                animationDelay: `${i * 0.1}s`,
              }}
            />
            <span className="text-[9px] font-bold" style={{ color: isLast ? color : "rgba(255,255,255,0.3)" }}>{week}</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── SITE CARD ────────────────────────────────────────────────────────────────
function SiteCard({ site, index }: { site: typeof sites[0]; index: number }) {
  const { ref, inView } = useInView();
  const Icon = site.icon;
  const isOpen = site.status === "ouvert";

  return (
    <div ref={ref}
      className="group flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-300 hover:-translate-y-0.5"
      style={{
        background: "rgba(255,255,255,0.03)",
        borderColor: "rgba(255,255,255,0.07)",
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(16px)",
        transition: `opacity .45s ease ${index * 0.07}s, transform .45s ease ${index * 0.07}s, background .2s, border-color .2s`,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.12)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)";
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.07)";
      }}
    >
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: isOpen ? "rgba(52,211,153,0.1)" : "rgba(239,68,68,0.08)", border: `1px solid ${isOpen ? "rgba(52,211,153,0.2)" : "rgba(239,68,68,0.15)"}` }}>
        <Icon size={18} style={{ color: isOpen ? "#34d399" : "#f87171" }} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <p className="text-sm font-bold text-white truncate">{site.name}</p>
          <span className="text-[10px] font-black tracking-wide uppercase ml-2 flex-shrink-0"
            style={{ color: site.statusColor }}>
            {site.status}
          </span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs text-slate-500 font-medium">{site.type}</span>
          <span className="text-[10px] text-slate-600">•</span>
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <Navigation size={9} />{site.distance}
          </div>
          <span className="text-[10px] text-slate-600">•</span>
          <span className="text-[11px] text-slate-500">{site.detail}</span>
        </div>
        <div className="flex items-center gap-3 mt-1.5">
          <div className="flex items-center gap-1">
            <Star size={9} className="text-yellow-400 fill-yellow-400" />
            <span className="text-[10px] text-slate-500 font-medium">{site.rating}</span>
          </div>
          {site.beds && <span className="text-[10px] text-slate-600">{site.beds} lits</span>}
          {site.wait && <span className="text-[10px] px-1.5 py-0.5 rounded-md font-medium" style={{ background: "rgba(52,211,153,0.1)", color: "#34d399" }}>Attente {site.wait}</span>}
        </div>
      </div>

      <ChevronRight size={15} className="text-slate-700 group-hover:text-slate-400 transition-colors flex-shrink-0" />
    </div>
  );
}

// ─── METRIC CARD ─────────────────────────────────────────────────────────────
function MetricCard({ metric, index }: { metric: typeof metrics[0]; index: number }) {
  const { ref, inView } = useInView();
  const Icon = metric.icon;
  const trendIcon = metric.trend === "up" ? TrendingUp : metric.trend === "down" ? TrendingDown : Minus;
  const trendColor = metric.trend === "up"
    ? (metric.label.includes("Guérison") || metric.label.includes("Capacité") ? "#34d399" : "#ef4444")
    : metric.trend === "down" ? "#34d399" : "#94a3b8";
  const TrendIcon = trendIcon;

  return (
    <div ref={ref}
      className="relative rounded-2xl border p-4 overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.025)",
        borderColor: "rgba(255,255,255,0.07)",
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(20px)",
        transition: `opacity .5s ease ${index * 0.06}s, transform .5s ease ${index * 0.06}s`,
      }}>
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-full" style={{ background: `linear-gradient(90deg,${metric.color},transparent)` }} />
      <div className="absolute top-3 right-3 w-8 h-8 rounded-full opacity-10" style={{ background: metric.color }} />

      <div className="flex items-start justify-between mb-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `${metric.color}15`, border: `1px solid ${metric.color}25` }}>
          <Icon size={15} style={{ color: metric.color }} />
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full"
          style={{ color: trendColor, background: `${trendColor}12`, border: `1px solid ${trendColor}20` }}>
          <TrendIcon size={9} />{metric.trendVal}
        </div>
      </div>

      <p className="text-2xl font-black text-white leading-none mb-1">{metric.value}</p>
      <p className="text-[10px] text-slate-600 font-medium leading-tight">{metric.label}</p>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function StatutPage() {
  const [riskLevel] = useState<RiskLevel>("faible");
  const [activeTab, setActiveTab] = useState<"apercu" | "sites" | "historique">("apercu");
  const [mounted, setMounted] = useState(false);
  const [showAllSites, setShowAllSites] = useState(false);
  const cfg = RISK_CONFIG[riskLevel];
  const casCount = useCountUp(12, 1000);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const visibleSites = showAllSites ? sites : sites.slice(0, 3);

  return (
    <div className="min-h-screen"
      style={{
        background: "linear-gradient(160deg,#020b18 0%,#050f1e 40%,#040d1a 70%,#020a16 100%)",
        fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif",
      }}>

      {/* ── AMBIENT GLOWS ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full opacity-[0.06] blur-3xl animate-pulse"
          style={{ background: `radial-gradient(circle,${cfg.color},transparent 70%)`, animationDuration: "8s" }} />
        <div className="absolute top-1/2 -right-32 w-96 h-96 rounded-full opacity-[0.04] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#818cf8,transparent 70%)", animationDuration: "10s", animationDelay: "2s" }} />
        <div className="absolute -bottom-20 left-1/3 w-80 h-80 rounded-full opacity-[0.03] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)", animationDuration: "9s", animationDelay: "1s" }} />
        {/* noise */}
        <div className="absolute inset-0 opacity-[0.018]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }} />
      </div>

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 border-b border-white/6"
        style={{ background: "rgba(2,11,24,0.88)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-3xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/citoyen/accueil" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Home size={13} className="text-white" />
            </div>
            <span className="font-black tracking-[0.18em] text-white text-sm uppercase">KANDA PALU</span>
          </Link>
          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:border-white/15 transition-colors">
              <Bell size={15} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            </button>
            <button className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <User size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-5 pb-24">

        {/* ── BREADCRUMB + BACK BUTTON ── */}
<div className="pt-5 flex items-center justify-between">
  {/* Breadcrumb */}
  <div className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-slate-600 uppercase">
    <Link href="/citoyen/accueil" className="hover:text-slate-400 transition-colors flex items-center gap-1">
      <ArrowLeft size={11} /> Portail Citoyen
    </Link>
    <ChevronRight size={10} />
    <span style={{ color: cfg.color }}>Statut de ma Zone</span>
  </div>

  {/* Bouton retour accueil */}
  <Link
    href="/citoyen/accueil"
    className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/8 text-slate-400 hover:text-white hover:border-white/15 hover:bg-white/5 transition-all duration-200 text-xs font-bold"
  >
    <Home size={13} />
    <span className="hidden sm:block">Accueil</span>
  </Link>
</div>

        {/* ── HERO SECTION ── */}
        <div className="pt-4 pb-8"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(16px)", transition: "all .6s ease" }}>

          <div className="flex items-start justify-between mb-1">
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] text-slate-500 uppercase mb-1">Niveau de risque actuel</p>
              <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight">District Nord</h1>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-2xl border flex-shrink-0 mt-1"
              style={{ background: cfg.bg, borderColor: cfg.border }}>
              {cfg.pulse
                ? <span className="relative w-2.5 h-2.5 flex-shrink-0"><span className="absolute inset-0 rounded-full animate-ping" style={{ background: cfg.color, opacity: 0.5 }} /><span className="relative w-2.5 h-2.5 rounded-full" style={{ background: cfg.color }} /></span>
                : <CheckCircle size={14} style={{ color: cfg.color }} />
              }
              <span className="text-xs font-black" style={{ color: cfg.color }}>{cfg.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-2 mb-6">
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin size={11} className="text-slate-600" />Springfield Métropolitain
            </div>
            <span className="text-slate-700">·</span>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Clock size={11} className="text-slate-600" />Mise à jour : Aujourd'hui, 08:45
            </div>
          </div>

          {/* ── MAP BANNER ── */}
          <div className="relative rounded-3xl overflow-hidden mb-4 border border-white/8"
            style={{ background: "linear-gradient(135deg,#0a2a1a 0%,#0d3d2a 40%,#0a2535 100%)" }}>
            {/* topographic SVG pattern */}
            <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="rg" cx="55%" cy="45%"><stop offset="0%" stopColor="#34d399" stopOpacity="0.6"/><stop offset="100%" stopColor="#0d3d2a" stopOpacity="0"/></radialGradient>
              </defs>
              {[20,40,60,80,100,120,140].map((r,i)=>(
                <ellipse key={i} cx="220" cy="95" rx={r*1.6} ry={r} fill="none" stroke="#34d399" strokeWidth="0.8" opacity={0.15+i*0.04}/>
              ))}
              {[15,30,50,70,90,110].map((r,i)=>(
                <ellipse key={i} cx="120" cy="130" rx={r*1.2} ry={r*0.7} fill="none" stroke="#38bdf8" strokeWidth="0.6" opacity={0.08+i*0.02}/>
              ))}
              <circle cx="220" cy="95" r="6" fill="#34d399" opacity="0.9"/>
              <circle cx="220" cy="95" r="14" fill="#34d399" opacity="0.15"/>
              <circle cx="220" cy="95" r="24" fill="#34d399" opacity="0.06"/>
              <line x1="220" y1="95" x2="310" y2="60" stroke="#34d399" strokeWidth="0.8" strokeDasharray="4,4" opacity="0.4"/>
              <circle cx="310" cy="60" r="3" fill="#38bdf8" opacity="0.7"/>
              <line x1="220" y1="95" x2="150" y2="140" stroke="#34d399" strokeWidth="0.8" strokeDasharray="4,4" opacity="0.4"/>
              <circle cx="150" cy="140" r="3" fill="#f59e0b" opacity="0.7"/>
              <rect x="5" y="5" width="390" height="190" fill="url(#rg)" opacity="0.3"/>
            </svg>

            <div className="relative p-6">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-3 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                  <CheckCircle size={16} style={{ color: cfg.color }} />
                </div>
                <div>
                  <p className="text-[9px] font-black tracking-[0.15em] text-white/50 uppercase">Niveau de risque actuel</p>
                  <p className="text-base font-black" style={{ color: cfg.color }}>{cfg.label}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 text-[10px] font-black tracking-wide uppercase px-2.5 py-1 rounded-full border"
                  style={{ color: "#34d399", background: "rgba(52,211,153,0.1)", borderColor: "rgba(52,211,153,0.2)" }}>
                  <TrendingDown size={10} /> Tendance stable
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-black tracking-wide uppercase px-2.5 py-1 rounded-full border"
                  style={{ color: "#38bdf8", background: "rgba(56,189,248,0.1)", borderColor: "rgba(56,189,248,0.2)" }}>
                  <CheckCircle size={10} /> Accès ouvert
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-black tracking-wide uppercase px-2.5 py-1 rounded-full border"
                  style={{ color: "#a78bfa", background: "rgba(167,139,250,0.1)", borderColor: "rgba(167,139,250,0.2)" }}>
                  <Eye size={10} /> Surveillance active
                </span>
              </div>
            </div>
          </div>

          {/* Directives banner */}
          <div className="rounded-2xl border border-white/6 p-4 flex items-center justify-between"
            style={{ background: "rgba(255,255,255,0.02)" }}>
            <div>
              <p className="text-sm font-bold text-white">Directives pour votre zone</p>
              <p className="text-xs text-slate-500 mt-0.5">Dernière mise à jour : Aujourd'hui, 08:45</p>
            </div>
            <Link href="#directives"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition-all hover:scale-105"
              style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>
              Voir <ExternalLink size={11} />
            </Link>
          </div>
        </div>

        {/* ── RISK GAUGE CARD ── */}
        <div className="rounded-3xl border border-white/8 p-5 mb-4"
          style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)" }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}25` }}>
                <Activity size={15} style={{ color: cfg.color }} />
              </div>
              <p className="text-sm font-bold text-white">Risque Sanitaire</p>
            </div>
            <span className="text-[10px] font-black tracking-[0.15em] uppercase px-2.5 py-1 rounded-full"
              style={{ color: cfg.color, background: `${cfg.color}12`, border: `1px solid ${cfg.color}22` }}>
              {cfg.label}
            </span>
          </div>
          <RiskGauge level={riskLevel} />
        </div>

        {/* ── TABS ── */}
        <div className="flex gap-1 p-1 rounded-2xl border border-white/6 mb-5"
          style={{ background: "rgba(255,255,255,0.02)" }}>
          {([["apercu","Aperçu"],["sites","Sites à proximité"],["historique","Historique"]] as const).map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-200
                ${activeTab === tab
                  ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg"
                  : "text-slate-500 hover:text-slate-300"}`}>
              {label}
            </button>
          ))}
        </div>

        {/* ══ TAB: APERÇU ══ */}
        {activeTab === "apercu" && (
          <div className="space-y-4">

            {/* Metrics grid */}
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 mb-3 flex items-center gap-2">
                <TrendingUp size={11} /> Aperçu du district
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {metrics.map((m, i) => <MetricCard key={m.label} metric={m} index={i} />)}
              </div>
            </div>

            {/* Infra strip */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Cross,    label: "Centres dépistage", value: "3 sites", sub: "à proximité", color: "#38bdf8" },
                { icon: Hospital, label: "Capacité hospit.",  value: "Verte",   sub: "espace suffisant", color: "#34d399" },
                { icon: Siren,    label: "Statut d'alerte",   value: "Aucune",  sub: "menace active", color: "#a78bfa" },
              ].map(({ icon: Icon, label, value, sub, color }) => (
                <div key={label} className="rounded-2xl border border-white/6 p-3.5 text-center"
                  style={{ background: "rgba(255,255,255,0.02)" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2"
                    style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                    <Icon size={16} style={{ color }} />
                  </div>
                  <p className="text-[9px] font-black tracking-widest text-slate-600 uppercase mb-1">{label}</p>
                  <p className="text-sm font-black text-white leading-none">{value}</p>
                  <p className="text-[10px] text-slate-600 mt-0.5">{sub}</p>
                </div>
              ))}
            </div>

            {/* Official advisories */}
            <div id="directives" className="rounded-3xl border border-white/8 overflow-hidden"
              style={{ background: "linear-gradient(145deg,rgba(14,165,233,0.06),rgba(59,130,246,0.04))", backdropFilter: "blur(12px)" }}>
              <div className="px-5 py-4 border-b border-white/6 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(56,189,248,0.1)", border: "1px solid rgba(56,189,248,0.2)" }}>
                  <Shield size={16} className="text-sky-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Conseils officiels</p>
                  <p className="text-[11px] text-slate-500">Recommandations des autorités sanitaires</p>
                </div>
              </div>
              <div className="p-4 space-y-2.5">
                {advisories.map(({ text, icon: Icon, priority }, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl border"
                    style={{
                      background: priority === "haute" ? "rgba(56,189,248,0.04)" : "rgba(255,255,255,0.02)",
                      borderColor: priority === "haute" ? "rgba(56,189,248,0.15)" : "rgba(255,255,255,0.05)",
                    }}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: priority === "haute" ? "rgba(56,189,248,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${priority === "haute" ? "rgba(56,189,248,0.2)" : "rgba(255,255,255,0.06)"}` }}>
                      <Icon size={13} style={{ color: priority === "haute" ? "#38bdf8" : "#64748b" }} />
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed flex-1">{text}</p>
                    {priority === "haute" && (
                      <span className="text-[9px] font-black tracking-wide text-sky-400 bg-sky-400/10 border border-sky-400/20 rounded-full px-1.5 py-0.5 flex-shrink-0">PRIORITÉ</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="px-4 pb-4">
                <button className="w-full py-3.5 rounded-2xl text-sm font-bold tracking-wide border border-white/10 text-slate-200 hover:bg-white/5 transition-colors">
                  Voir les directives détaillées
                </button>
              </div>
            </div>

            {/* Prevention grid */}
            <div>
              <p className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 mb-3 flex items-center gap-2">
                <Shield size={11} /> Conseils de Prévention
              </p>
              <div className="grid grid-cols-2 gap-3">
                {preventionTips.map(({ icon: Icon, label, desc }) => (
                  <div key={label} className="rounded-2xl border border-white/6 p-4 text-center hover:border-white/10 transition-colors cursor-pointer group"
                    style={{ background: "rgba(255,255,255,0.02)" }}>
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform"
                      style={{ background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.15)" }}>
                      <Icon size={18} className="text-sky-400" />
                    </div>
                    <p className="text-xs font-bold text-white mb-1 leading-snug">{label}</p>
                    <p className="text-[10px] text-slate-600 leading-snug">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══ TAB: SITES ══ */}
        {activeTab === "sites" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black tracking-[0.2em] uppercase text-slate-500 flex items-center gap-2">
                <MapPin size={11} /> Sites à proximité
              </p>
              <span className="text-[11px] font-bold text-slate-500">{sites.length} établissements</span>
            </div>
            <div className="space-y-2.5">
              {visibleSites.map((site, i) => <SiteCard key={site.id} site={site} index={i} />)}
            </div>
            {!showAllSites && sites.length > 3 && (
              <button onClick={() => setShowAllSites(true)}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-white/8 text-sm font-bold text-slate-400 hover:text-white hover:border-white/15 transition-all"
                style={{ background: "rgba(255,255,255,0.02)" }}>
                <ChevronDown size={15} /> Voir {sites.length - 3} autres établissements
              </button>
            )}
          </div>
        )}

        {/* ══ TAB: HISTORIQUE ══ */}
        {activeTab === "historique" && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-white/8 p-5"
              style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(12px)" }}>
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm font-bold text-white flex items-center gap-2"><TrendingUp size={15} className="text-sky-400" />Évolution sur 6 semaines</p>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-2 py-0.5">Tendance favorable</span>
              </div>
              <TrendChart />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Pic le plus haut",  value: "Risque modéré", date: "S-3", color: "#f59e0b" },
                { label: "Niveau actuel",     value: "Faible risque", date: "Aujourd'hui", color: "#34d399" },
                { label: "Jours consécutifs", value: "14 jours",     date: "Faible risque", color: "#38bdf8" },
                { label: "Prévision J+7",     value: "Stable",       date: "Estimé", color: "#a78bfa" },
              ].map(({ label, value, date, color }) => (
                <div key={label} className="rounded-2xl border border-white/6 p-4"
                  style={{ background: "rgba(255,255,255,0.02)" }}>
                  <p className="text-[10px] font-black tracking-widest text-slate-600 uppercase mb-2">{label}</p>
                  <p className="text-sm font-black leading-none mb-1" style={{ color }}>{value}</p>
                  <p className="text-[10px] text-slate-600">{date}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-white/6 p-4"
              style={{ background: "rgba(255,255,255,0.02)" }}>
              <p className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-3">Événements sanitaires notables</p>
              <div className="space-y-3">
                {[
                  { date: "Aujourd'hui", text: "Niveau de risque maintenu en zone faible après analyse hebdomadaire", color: "#34d399", dot: true },
                  { date: "Il y a 7j",  text: "Légère hausse des cas grippaux — surveillance renforcée",             color: "#f59e0b", dot: false },
                  { date: "Il y a 14j", text: "Retour au niveau faible après épisode modéré de 2 semaines",          color: "#34d399", dot: false },
                  { date: "Il y a 21j", text: "Alerte modérée déclarée suite à cluster de cas groupés",              color: "#f59e0b", dot: false },
                ].map(({ date, text, color, dot }, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1" style={{ background: color }}>
                        {dot && <div className="w-2 h-2 rounded-full animate-ping" style={{ background: color, opacity: 0.5 }} />}
                      </div>
                      {i < 3 && <div className="w-px flex-1 mt-1" style={{ background: "rgba(255,255,255,0.06)" }} />}
                    </div>
                    <div className="pb-3">
                      <p className="text-[10px] font-bold mb-0.5" style={{ color }}>{date}</p>
                      <p className="text-xs text-slate-400 leading-relaxed">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── CONTACT CTA ── */}
        <div className="mt-6 rounded-3xl overflow-hidden"
          style={{ background: "linear-gradient(135deg,#0f1f35 0%,#1a3a5c 100%)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 blur-2xl" style={{ background: "#38bdf8" }} />
          </div>
          <div className="relative p-5 text-center">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
              style={{ background: "rgba(56,189,248,0.12)", border: "1px solid rgba(56,189,248,0.2)" }}>
              <Phone size={20} className="text-sky-400" />
            </div>
            <p className="text-base font-bold text-white mb-1">Contacter un agent</p>
            <p className="text-xs text-slate-500 mb-4">Disponible 24h/24 pour toute urgence sanitaire</p>
            <button className="w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide text-white hover:scale-[1.01] active:scale-[0.99] transition-transform shadow-xl"
              style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 8px 24px rgba(14,165,233,0.25)" }}>
              <span className="flex items-center justify-center gap-2">
                <Zap size={15} /> Contacter maintenant
              </span>
            </button>
          </div>
        </div>

      </main>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}