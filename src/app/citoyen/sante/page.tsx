"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search, ChevronRight, Home, User, BookOpen,
  Shield, Droplets, Apple, Bug, HeartPulse,
  Wind, Syringe, HelpCircle, MessageCircle,
  ArrowUpRight, Sparkles, X, ChevronDown,
  Clock, Eye, ThumbsUp, Share2, Bookmark,
  AlertTriangle, CheckCircle, TrendingUp,
  Activity, Thermometer, FlaskConical, Globe,
  Star, Users, Calendar, MapPin, Bell, Filter,
  ArrowLeft,
} from "lucide-react";
import { useSignalementStore } from "@/store/signalementStore";

// ─── DATA ─────────────────────────────────────────────────────────────────────
const alerts = [
  { icon: AlertTriangle, color: "#f59e0b", label: "Alerte modérée", text: "Hausse des cas de grippe dans la région Nord — Surveillance active en cours." },
  { icon: Activity,      color: "#38bdf8", label: "Mise à jour",    text: "Nouvelles recommandations OMS sur la vaccination anti-paludéenne disponibles." },
];

const categories = ["Tous", "Épidémiologie", "Prévention", "Vaccination", "Hygiène", "Alimentation", "Bien-être", "Environnement", "Zoonoses"];

const articles = [
  {
    id: 1, icon: HeartPulse, tag: "Épidémiologie", title: "Grippe (Saisonnière)",
    desc: "Comprendre les différentes souches, le calendrier de vaccination et les conseils de rétablissement pour la saison actuelle.",
    detail: "Les virus grippaux A et B circulent chaque année entre octobre et avril. La vaccination annuelle reste le moyen le plus efficace de se protéger.",
    symptoms: ["Fièvre > 38°C", "Toux sèche", "Courbatures", "Fatigue intense"],
    prevention: ["Vaccination annuelle", "Lavage des mains", "Port du masque", "Aération des locaux"],
    color: "#ef4444", bg: "from-red-950/60 to-red-900/20", border: "border-red-500/20", glow: "shadow-red-500/10",
    reads: "12.4k", updated: "Il y a 2 jours", duration: "8 min", level: "Risque modéré", levelColor: "#f59e0b", featured: true,
  },
  {
    id: 2, icon: Wind, tag: "Prévention", title: "Santé Respiratoire",
    desc: "Conseils sur la gestion de l'asthme, la protection contre la pollution et les infections virales courantes.",
    detail: "La pollution atmosphérique est responsable de 7 millions de décès prématurés par an selon l'OMS.",
    symptoms: ["Essoufflement", "Sifflements", "Toux chronique", "Oppression thoracique"],
    prevention: ["Surveiller l'indice qualité air", "Purificateurs d'air", "Éviter effort intense jours pic", "Traitement préventif"],
    color: "#38bdf8", bg: "from-sky-950/60 to-sky-900/20", border: "border-sky-500/20", glow: "shadow-sky-500/10",
    reads: "8.7k", updated: "Il y a 5 jours", duration: "6 min", level: "Information", levelColor: "#38bdf8",
  },
  {
    id: 3, icon: Syringe, tag: "Vaccination", title: "Calendrier de Vaccination",
    desc: "Maintenez à jour les vaccinations pour enfants, adultes et voyageurs requis pour la sécurité publique.",
    detail: "Le calendrier vaccinal est mis à jour chaque année. La couverture doit atteindre 95% pour créer une immunité collective efficace.",
    symptoms: ["Aucun symptôme préventif", "Réaction locale possible", "Légère fièvre transitoire"],
    prevention: ["Carnet de santé à jour", "Vaccins recommandés voyages", "Rappels adultes", "Vaccination grippe annuelle"],
    color: "#a78bfa", bg: "from-violet-950/60 to-violet-900/20", border: "border-violet-500/20", glow: "shadow-violet-500/10",
    reads: "15.2k", updated: "Il y a 1 jour", duration: "10 min", level: "Priorité haute", levelColor: "#ef4444",
  },
  {
    id: 4, icon: Droplets, tag: "Hygiène", title: "Maladies d'Origine Hydrique",
    desc: "Identifiez les symptômes du choléra, de la typhoïde et d'autres maladies liées à l'approvisionnement en eau.",
    detail: "L'eau contaminée est responsable de plus de 485 000 décès par diarrhée chaque année.",
    symptoms: ["Diarrhée aqueuse", "Vomissements", "Crampes abdominales", "Déshydratation"],
    prevention: ["Eau potable certifiée", "Filtration et chloration", "Cuisson des aliments", "Hygiène des mains"],
    color: "#06b6d4", bg: "from-cyan-950/60 to-cyan-900/20", border: "border-cyan-500/20", glow: "shadow-cyan-500/10",
    reads: "6.1k", updated: "Il y a 1 semaine", duration: "7 min", level: "Risque élevé", levelColor: "#ef4444",
  },
  {
    id: 5, icon: Apple, tag: "Alimentation", title: "Protocoles de Sécurité Alimentaire",
    desc: "Meilleures pratiques pour le stockage, la manipulation et l'identification des contaminations alimentaires.",
    detail: "600 millions de personnes tombent malades chaque année après avoir consommé des aliments contaminés.",
    symptoms: ["Nausées", "Vomissements", "Douleurs abdominales", "Fièvre légère"],
    prevention: ["Température conservation", "Cuisson à cœur", "Séparation cru/cuit", "Hygiène cuisine"],
    color: "#34d399", bg: "from-emerald-950/60 to-emerald-900/20", border: "border-emerald-500/20", glow: "shadow-emerald-500/10",
    reads: "9.3k", updated: "Il y a 3 jours", duration: "5 min", level: "Prévention", levelColor: "#34d399",
  },
  {
    id: 6, icon: HeartPulse, tag: "Bien-être", title: "Bien-être Communautaire",
    desc: "Ressources pour le stress, l'anxiété et les adaptations communautaires. Soutien psychosocial disponible.",
    detail: "1 personne sur 4 dans le monde sera touchée par un trouble mental au cours de sa vie.",
    symptoms: ["Stress chronique", "Troubles du sommeil", "Anxiété", "Isolement social"],
    prevention: ["Activité physique régulière", "Réseau social fort", "Sommeil suffisant", "Consultation spécialisée"],
    color: "#f472b6", bg: "from-pink-950/60 to-pink-900/20", border: "border-pink-500/20", glow: "shadow-pink-500/10",
    reads: "11.8k", updated: "Il y a 4 jours", duration: "9 min", level: "Information", levelColor: "#38bdf8",
  },
  {
    id: 7, icon: Bug, tag: "Environnement", title: "Contrôle des Vecteurs",
    desc: "Prévenez le paludisme, le Zika et le virus du Nil occidental grâce à la gestion environnementale.",
    detail: "Le paludisme tue plus de 600 000 personnes par an, principalement en Afrique subsaharienne.",
    symptoms: ["Fièvre cyclique", "Frissons", "Sueurs nocturnes", "Maux de tête"],
    prevention: ["Moustiquaires imprégnées", "Répulsifs cutanés", "Élimination eaux stagnantes", "Prophylaxie antipaludéenne"],
    color: "#fb923c", bg: "from-orange-950/60 to-orange-900/20", border: "border-orange-500/20", glow: "shadow-orange-500/10",
    reads: "7.5k", updated: "Il y a 2 jours", duration: "8 min", level: "Risque élevé", levelColor: "#ef4444",
  },
  {
    id: 8, icon: Shield, tag: "Zoonoses", title: "Menaces Zoonotiques",
    desc: "Comprendre comment les maladies passent des animaux aux humains. Rage, leptospirose : guide de prévention.",
    detail: "60% des maladies infectieuses connues chez l'homme sont d'origine animale.",
    symptoms: ["Variable selon pathogène", "Fièvre inexpliquée", "Contact animal récent", "Symptômes inhabituels"],
    prevention: ["Éviter contact animaux sauvages", "Vaccination animaux domestiques", "Protection manipulation", "Signalement morsures"],
    color: "#facc15", bg: "from-yellow-950/60 to-yellow-900/20", border: "border-yellow-500/20", glow: "shadow-yellow-500/10",
    reads: "4.9k", updated: "Il y a 6 jours", duration: "11 min", level: "Surveillance", levelColor: "#a78bfa",
  },
];

const faqs = [
  { q: "Comment signaler une épidémie potentielle dans ma région ?",    a: "Utilisez l'onglet 'Signalement' dans la navigation. Notre plateforme permet de soumettre des rapports anonymes 24h/24 et 7j/7. Chaque signalement est analysé sous 4 heures.",      icon: AlertTriangle, color: "#f59e0b" },
  { q: "Les informations sont-elles examinées par des experts ?",        a: "Oui, tout le contenu est fourni par notre réseau d'épidémiologistes et médecins spécialistes certifiés. Chaque article passe par un processus de révision rigoureux.",               icon: CheckCircle,   color: "#34d399" },
  { q: "Où puis-je trouver les centres de vaccination proches ?",        a: "Accédez à la carte interactive via la section 'Calendrier de Vaccination'. Plus de 340 centres de vaccination et pharmacies participantes avec leurs horaires en temps réel.",           icon: MapPin,        color: "#38bdf8" },
  { q: "À quelle fréquence le niveau d'alerte est-il mis à jour ?",     a: "Les niveaux d'alerte sont mis à jour en temps réel. Les données proviennent de 127 sites de dépistage communautaires et sont consolidées toutes les 4 heures.",                           icon: Activity,      color: "#a78bfa" },
  { q: "Comment accéder aux ressources médicales professionnelles ?",   a: "Les professionnels de santé peuvent créer un compte médical certifié via l'Espace Médical. Après vérification de votre numéro professionnel, vous aurez accès aux données détaillées.",   icon: FlaskConical,  color: "#f472b6" },
];

// small helper to render upcoming appointments section later

const stats = [
  { icon: BookOpen,  value: "120+",  label: "Articles vérifiés",     color: "#38bdf8" },
  { icon: Users,     value: "48k",   label: "Citoyens informés",     color: "#34d399" },
  { icon: Globe,     value: "12",    label: "Spécialités",           color: "#a78bfa" },
  { icon: Clock,     value: "48h",   label: "Mise à jour max",       color: "#fb923c" },
  { icon: Star,      value: "4.9/5", label: "Note des experts",      color: "#facc15" },
  { icon: Calendar,  value: "7j/7",  label: "Support disponible",    color: "#f472b6" },
];

// ─── HOOKS ────────────────────────────────────────────────────────────────────
function useInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: 0.12 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return { ref, inView: v };
}

// ─── ARTICLE CARD ─────────────────────────────────────────────────────────────
function ArticleCard({ article, index }: { article: typeof articles[0]; index: number }) {
  const { ref, inView } = useInView();
  const [saved, setSaved] = useState(false);
  const Icon = article.icon;
  return (
    <div ref={ref} className={`group relative flex flex-col rounded-2xl border ${article.border} overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl ${article.glow}`}
      style={{
        background: "linear-gradient(145deg,rgba(255,255,255,0.04) 0%,rgba(255,255,255,0.01) 100%)",
        backdropFilter: "blur(8px)",
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity .55s ease ${index * 0.06}s, transform .55s ease ${index * 0.06}s`,
      }}>
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg,${article.color},transparent)` }} />
      <div className="absolute inset-0 opacity-[0.04]" style={{ background: `radial-gradient(ellipse at top left,${article.color},transparent 60%)` }} />

      <div className="relative p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${article.color}15`, border: `1px solid ${article.color}28` }}>
            <Icon size={19} style={{ color: article.color }} />
          </div>
          <button onClick={(e) => { e.stopPropagation(); setSaved(!saved); }}
            className={`p-1.5 rounded-lg transition-colors ${saved ? "text-yellow-400" : "text-slate-600 hover:text-slate-400"}`}>
            <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="text-[10px] font-black tracking-[0.14em] uppercase px-2 py-0.5 rounded-full"
            style={{ color: article.color, background: `${article.color}12`, border: `1px solid ${article.color}22` }}>
            {article.tag}
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ color: article.levelColor, background: `${article.levelColor}10`, border: `1px solid ${article.levelColor}20` }}>
            {article.level}
          </span>
        </div>
        <h3 className="text-[15px] font-bold text-white mb-2 leading-snug">{article.title}</h3>
        <p className="text-xs text-slate-500 leading-relaxed mb-4 flex-1 line-clamp-3">{article.desc}</p>
        <div className="mb-4">
          <p className="text-[9px] font-black tracking-[0.15em] uppercase text-slate-600 mb-2">Symptômes clés</p>
          <div className="flex flex-wrap gap-1.5">
            {article.symptoms.slice(0, 3).map((s) => (
              <span key={s} className="text-[10px] text-slate-500 bg-white/[0.03] border border-white/6 rounded-lg px-2 py-0.5 font-medium">{s}</span>
            ))}
            {article.symptoms.length > 3 && (
              <span className="text-[10px] text-slate-600 bg-white/[0.02] border border-white/5 rounded-lg px-2 py-0.5">+{article.symptoms.length - 3}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 pt-3 border-t border-white/5 mb-3">
          <div className="flex items-center gap-1 text-slate-600 text-[10px]"><Eye size={10} />{article.reads}</div>
          <div className="flex items-center gap-1 text-slate-600 text-[10px]"><Clock size={10} />{article.duration}</div>
          <div className="flex items-center gap-1 text-slate-600 text-[10px]"><Calendar size={10} />{article.updated}</div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold transition-all duration-200 group-hover:gap-2.5" style={{ color: article.color }}>
            En savoir plus <ArrowUpRight size={12} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded-lg text-slate-700 hover:text-slate-400 transition-colors"><ThumbsUp size={12} /></button>
            <button className="p-1.5 rounded-lg text-slate-700 hover:text-slate-400 transition-colors"><Share2 size={12} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
function FaqItem({ faq, index }: { faq: typeof faqs[0]; index: number }) {
  const [open, setOpen] = useState(false);
  const Icon = faq.icon;
  return (
    <div className={`border border-white/6 rounded-2xl overflow-hidden transition-all duration-300 ${open ? "bg-white/[0.04]" : "bg-white/[0.02] hover:bg-white/[0.03]"}`}>
      <button className="w-full flex items-center gap-4 px-5 py-4 text-left" onClick={() => setOpen(!open)}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${faq.color}12`, border: `1px solid ${faq.color}22` }}>
          <Icon size={13} style={{ color: faq.color }} />
        </div>
        <span className="flex-1 text-sm font-semibold text-slate-200 leading-snug">{faq.q}</span>
        <ChevronDown size={15} className={`text-slate-500 flex-shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-5 pb-5">
          <div className="h-px bg-white/6 mb-4" />
          <p className="text-sm text-slate-400 leading-relaxed pl-11">{faq.a}</p>
        </div>
      )}
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function SantePage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [mounted, setMounted] = useState(false);
  const [expandedArticle, setExpandedArticle] = useState<number | null>(null);
  // Show upcoming appointments for citizen signalements (simplified)
  const { signalements } = useSignalementStore();
  const upcoming = signalements.filter(s => s.appointment && s.statut !== "traite");

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const filtered = articles.filter((a) => {
    const matchQ = !query || a.title.toLowerCase().includes(query.toLowerCase()) || a.tag.toLowerCase().includes(query.toLowerCase());
    const matchC = activeCategory === "Tous" || a.tag === activeCategory;
    return matchQ && matchC;
  });

  return (
    <div className="min-h-screen"
      style={{
        // ✅ MÊME FOND SOMBRE que Statut, Auth, etc.
        background: "linear-gradient(160deg,#020b18 0%,#050f1e 35%,#040d1a 65%,#020a16 100%)",
        fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif",
      }}>

      {/* Noise + ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full opacity-[0.06] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "7s" }} />
        <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full opacity-[0.04] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#818cf8,transparent 70%)", animationDuration: "9s", animationDelay: "2s" }} />
        <div className="absolute inset-0 opacity-[0.018]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }} />
      </div>

      {/* ══════════════════════════════════════════════════
          HEADER — logo + bouton retour accueil ✅
      ══════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 border-b border-white/6"
        style={{ background: "rgba(2,11,24,0.88)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-7xl mx-auto px-5 h-14 flex items-center justify-between">
          {/* LEFT — retour + logo */}
          <div className="flex items-center gap-3">
            {/* ✅ BOUTON RETOUR ACCUEIL */}
            <Link
              href="/citoyen/accueil"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all duration-200 group text-xs font-bold"
            >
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
            <span className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold tracking-[0.15em] text-sky-400/80 uppercase border border-sky-400/20 rounded-full px-3 py-1">
              <BookOpen size={11} /> Bibliothèque Santé
            </span>
            <button className="relative p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white transition-colors">
              <Bell size={15} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-400 rounded-full" />
            </button>
            <button className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-slate-500 hover:text-white transition-colors">
              <User size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-5 pb-24">

        {/* BREADCRUMB */}
        <div className="pt-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-slate-600 uppercase">
            <Link href="/citoyen/accueil" className="hover:text-slate-400 transition-colors flex items-center gap-1">
              <Home size={10} /> Portail Citoyen
            </Link>
            <ChevronRight size={10} />
            <span className="text-sky-400">Bibliothèque Santé</span>
          </div>
          {/* ✅ BOUTON RETOUR SECONDAIRE */}
          <Link href="/citoyen/accueil"
            className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full border border-sky-400/20 bg-sky-400/8 text-sky-400 hover:scale-105 transition-all duration-200">
            <ArrowLeft size={11} /> Retour
          </Link>
        </div>

        {/* ALERTS */}
        <div className="pt-4 space-y-2">
          {alerts.map((alert, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border px-4 py-2.5"
              style={{ background: `${alert.color}08`, borderColor: `${alert.color}22` }}>
              <alert.icon size={14} style={{ color: alert.color }} className="flex-shrink-0" />
              <span className="text-[10px] font-black tracking-[0.1em] uppercase flex-shrink-0" style={{ color: alert.color }}>{alert.label}</span>
              <span className="text-xs text-slate-400 leading-snug">{alert.text}</span>
              <button className="ml-auto text-slate-600 hover:text-slate-400 transition-colors flex-shrink-0"><X size={12} /></button>
            </div>
          ))}
        </div>

        {/* HERO */}
        <div className="pt-7 pb-10 relative"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(20px)", transition: "all .6s ease" }}>
          <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full opacity-[0.06] blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)" }} />
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.05] tracking-tight mb-4 max-w-3xl">
            Bibliothèque<br />d'Informations{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">Santé</span>
              <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-sky-400/60 to-transparent rounded-full" />
            </span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-2xl mb-8">
            Accédez à des informations vérifiées et examinées par des experts sur les maladies infectieuses, les préoccupations de santé saisonnières et les mesures préventives.
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-8">
            {stats.map(({ icon: Icon, value, label, color }) => (
              <div key={label} className="flex flex-col items-center text-center p-3 rounded-2xl border border-white/6 bg-white/[0.02]">
                <Icon size={16} style={{ color }} className="mb-1.5" />
                <p className="text-base font-black text-white leading-none">{value}</p>
                <p className="text-[10px] text-slate-600 mt-1 leading-tight">{label}</p>
              </div>
            ))}
          </div>
          {/* Upcoming appointments pulled from signalement store */}
          {upcoming.length > 0 && (
            <div className="mb-6 rounded-2xl border border-white/6 p-4 bg-white/[0.02]">
              <p className="text-[10px] font-black tracking-[0.15em] uppercase text-cyan-400 mb-2">Rendez-vous</p>
              <h3 className="text-lg font-black text-white mb-2">Prochains rendez-vous</h3>
              <div className="space-y-2">
                {upcoming.map(s => (
                  <div key={s.id} className="flex items-center justify-between rounded-xl p-3 border border-white/6" style={{ background: "rgba(255,255,255,0.02)" }}>
                    <div>
                      <p className="text-sm font-bold text-white">{s.prenom} {s.nom}</p>
                      <p className="text-xs text-slate-400">{s.appointment?.scheduledAt} — {s.appointment?.note}</p>
                    </div>
                    <div className="text-xs text-slate-500">Statut: {s.statut}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <div className="absolute inset-0 rounded-2xl blur-lg opacity-15" style={{ background: "linear-gradient(90deg,#38bdf8,#818cf8)" }} />
              <div className="relative flex items-center rounded-2xl border border-white/10 overflow-hidden" style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)" }}>
                <Search size={16} className="ml-4 text-slate-500 flex-shrink-0" />
                <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher des maladies ou des sujets…"
                  className="flex-1 bg-transparent px-3 py-3.5 text-sm text-white placeholder-slate-600 focus:outline-none" />
                {query && <button onClick={() => setQuery("")} className="mr-3 text-slate-600 hover:text-slate-300 transition-colors"><X size={14} /></button>}
              </div>
            </div>
            <button className="flex items-center gap-2 px-4 py-3.5 rounded-2xl border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white transition-colors text-sm font-semibold flex-shrink-0">
              <Filter size={15} /> Filtres
            </button>
          </div>
        </div>

        {/* CATEGORIES */}
        <div className="flex items-center gap-2 flex-wrap mb-6">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all duration-200
                ${activeCategory === cat
                  ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/20"
                  : "border border-white/8 text-slate-500 hover:text-slate-300 hover:border-white/15 bg-white/[0.02]"}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* DIVIDER */}
        <div className="flex items-center gap-4 mb-6">
          <div className="h-px flex-1 bg-gradient-to-r from-white/8 to-transparent" />
          <span className="text-[10px] font-black tracking-[0.2em] text-slate-600 uppercase flex items-center gap-2">
            <BookOpen size={10} />
            {query || activeCategory !== "Tous" ? `${filtered.length} résultat${filtered.length !== 1 ? "s" : ""}` : "Sujets de A à Z"}
          </span>
          <div className="h-px flex-1 bg-gradient-to-l from-white/8 to-transparent" />
        </div>

        {/* FEATURED */}
        {!query && activeCategory === "Tous" && (
          <div className="mb-6 group relative rounded-3xl border border-red-500/20 overflow-hidden cursor-pointer hover:-translate-y-0.5 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/10"
            onClick={() => setExpandedArticle(expandedArticle === 1 ? null : 1)}>
            <div className="absolute inset-0 bg-gradient-to-br from-red-950/80 via-red-900/30 to-transparent" />
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl opacity-[0.08]" style={{ background: "radial-gradient(circle,#ef4444,transparent 70%)" }} />
            <div className="relative p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)" }}>
                  <HeartPulse size={26} className="text-red-400" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="text-[10px] font-black tracking-[0.15em] uppercase text-red-400 border border-red-500/25 bg-red-500/10 rounded-full px-2.5 py-1">Article mis en avant</span>
                    <span className="text-[10px] font-bold text-yellow-400 border border-yellow-500/20 bg-yellow-500/10 rounded-full px-2 py-0.5">Risque modéré</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 leading-snug">Grippe (Saisonnière)</h2>
                  <p className="text-slate-400 text-sm leading-relaxed mb-4 max-w-2xl">
                    Comprendre les différentes souches, le calendrier de vaccination et les conseils de rétablissement. Mis à jour hebdomadairement par nos épidémiologistes certifiés OMS.
                  </p>
                  {expandedArticle === 1 && (
                    <div className="mt-4 space-y-4 border-t border-white/8 pt-4">
                      <p className="text-sm text-slate-400 leading-relaxed">{articles[0].detail}</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] font-black tracking-widest text-red-400 uppercase mb-2">Symptômes</p>
                          <ul className="space-y-1">
                            {articles[0].symptoms.map(s => (
                              <li key={s} className="flex items-center gap-2 text-xs text-slate-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />{s}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-[10px] font-black tracking-widest text-emerald-400 uppercase mb-2">Prévention</p>
                          <ul className="space-y-1">
                            {articles[0].prevention.map(p => (
                              <li key={p} className="flex items-center gap-2 text-xs text-slate-400">
                                <CheckCircle size={10} className="text-emerald-400 flex-shrink-0" />{p}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-slate-500 text-xs"><Eye size={12} />12.4k</div>
                      <div className="flex items-center gap-1.5 text-slate-500 text-xs"><Clock size={12} />8 min</div>
                    </div>
                    <div className="flex items-center gap-2 text-red-400 text-sm font-bold">
                      {expandedArticle === 1 ? "Réduire" : "Lire l'article"} <ArrowUpRight size={14} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* QUICK ACCESS */}
        {!query && activeCategory === "Tous" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[
              { label: "Carte des cliniques", icon: MapPin,        color: "#38bdf8", href: "/citoyen/carte"        },
              { label: "Signaler un cas",      icon: AlertTriangle, color: "#f59e0b", href: "/citoyen/signalement"  },
              { label: "Calendrier vaccinal",  icon: Syringe,      color: "#a78bfa", href: "#vaccination"          },
              { label: "Alertes régionales",   icon: TrendingUp,   color: "#34d399", href: "/citoyen/statut"       },
            ].map(({ label, icon: Icon, color, href }) => (
              <Link key={label} href={href}
                className="flex items-center gap-3 p-3.5 rounded-2xl border border-white/6 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/10 transition-all duration-200 group">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <span className="text-xs font-semibold text-slate-400 group-hover:text-slate-200 transition-colors leading-tight">{label}</span>
                <ChevronRight size={12} className="text-slate-700 ml-auto group-hover:text-slate-500 transition-colors" />
              </Link>
            ))}
          </div>
        )}

        {/* ARTICLES GRID */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-16">
            {(query || activeCategory !== "Tous" ? filtered : articles.filter(a => !a.featured)).map((article, i) => (
              <ArticleCard key={article.id} article={article} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl border border-white/8 flex items-center justify-center mb-4">
              <Search size={22} className="text-slate-600" />
            </div>
            <p className="text-white font-bold text-lg mb-1">Aucun résultat</p>
            <p className="text-slate-500 text-sm mb-4">Essayez un autre terme ou une autre catégorie.</p>
            <button onClick={() => { setQuery(""); setActiveCategory("Tous"); }}
              className="text-sky-400 text-sm font-semibold hover:text-sky-300 transition-colors border border-sky-400/20 rounded-full px-4 py-1.5">
              Réinitialiser les filtres
            </button>
          </div>
        )}

        {/* FAQ */}
        <div className="relative rounded-3xl border border-white/6 overflow-hidden"
          style={{ background: "linear-gradient(135deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01))", backdropFilter: "blur(12px)" }}>
          <div className="px-6 pt-8 pb-6 border-b border-white/6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-violet-500/10 border border-violet-500/20">
                <HelpCircle size={16} className="text-violet-400" />
              </div>
              <span className="text-[10px] font-black tracking-[0.18em] uppercase text-violet-400">Questions fréquentes</span>
            </div>
            <h2 className="text-2xl font-black text-white">Questions Fréquemment Posées</h2>
            <p className="text-slate-500 text-sm mt-1">Tout ce que vous devez savoir sur notre plateforme.</p>
          </div>
          <div className="p-5 space-y-2.5">
            {faqs.map((faq, i) => <FaqItem key={i} faq={faq} index={i} />)}
          </div>
          <div className="mx-5 mb-5 mt-1 p-5 rounded-2xl text-center border border-white/6"
            style={{ background: "linear-gradient(135deg,rgba(14,165,233,0.06),rgba(129,140,248,0.06))" }}>
            <p className="text-slate-400 text-sm mb-4">Une autre question ? Notre équipe d'experts est disponible 24h/24.</p>
            <button className="inline-flex items-center gap-2 bg-gradient-to-r from-sky-500 to-blue-600 text-white text-sm font-bold px-6 py-3 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-lg shadow-sky-500/20">
              <MessageCircle size={15} />
              Contacter le Support KANDA PALU
            </button>
            {/* ✅ BOUTON RETOUR EN BAS */}
            <Link href="/citoyen/accueil"
              className="mt-3 flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all duration-200 text-sm font-bold group">
              <Home size={14} className="group-hover:scale-110 transition-transform" />
              Retourner à l'accueil
            </Link>
          </div>
        </div>
      </main>

      <style>{`
        .line-clamp-3 { display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
      `}</style>
    </div>
  );
}