"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  AlertTriangle, BarChart3, Bell, ChevronLeft, ChevronRight,
  FileText, Users, MapPin, Settings, LogOut, Shield,
  Activity, X, CheckCircle, Clock, Eye, Download,
  RefreshCw, Search, Zap, Filter, Plus,
  TrendingUp, TrendingDown, Minus, ArrowUpRight,
  Radio, Phone, Mail, MessageSquare, Archive,
  MoreHorizontal, Flag, Send, Lock, Unlock,
  AlertCircle, Info, ShieldAlert, Flame,
  CheckSquare, XCircle, RotateCcw,
} from "lucide-react";
import { useMedicalStore } from "@/store/medicalStore";
import NotificationBell from "@/components/medical/NotificationBell";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type NavSection = "dashboard"|"surveillance"|"rapports"|"districts"|"alertes"|"patients"|"parametres";
type AlertNiveau = "critique"|"eleve"|"modere"|"info"|"resolu";
type AlertStatut  = "active"|"enquete"|"resolu"|"archive";
type AlertType    = "epidemie"|"capacite"|"ressources"|"terrain"|"protocole"|"laboratoire";

interface Alerte {
  id: string; titre: string; description: string;
  niveau: AlertNiveau; statut: AlertStatut; type: AlertType;
  quartier: string; district: string; cas: number;
  dateCreation: string; dateModif: string;
  responsable: string; actions: string[];
  escalade: boolean; notifications: number;
}

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const niveauCfg: Record<AlertNiveau, { label: string; color: string; bg: string; border: string; glow: string; icon: React.ReactNode }> = {
  critique: { label: "Critique",  color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)",   glow: "rgba(239,68,68,0.2)",   icon: <Flame size={14}/>        },
  eleve:    { label: "Élevé",     color: "#fb923c", bg: "rgba(251,146,60,0.1)",  border: "rgba(251,146,60,0.25)", glow: "rgba(251,146,60,0.15)", icon: <ShieldAlert size={14}/>  },
  modere:   { label: "Modéré",    color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.25)", glow: "rgba(245,158,11,0.1)",  icon: <AlertTriangle size={14}/>},
  info:     { label: "Info",      color: "#38bdf8", bg: "rgba(56,189,248,0.1)",  border: "rgba(56,189,248,0.2)",  glow: "rgba(56,189,248,0.08)", icon: <Info size={14}/>         },
  resolu:   { label: "Résolu",    color: "#34d399", bg: "rgba(52,211,153,0.1)",  border: "rgba(52,211,153,0.2)",  glow: "rgba(52,211,153,0.06)", icon: <CheckCircle size={14}/>  },
};
const statutCfg: Record<AlertStatut, { label: string; color: string; bg: string }> = {
  active:   { label: "Active",      color: "#ef4444", bg: "rgba(239,68,68,0.1)"   },
  enquete:  { label: "En enquête",  color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
  resolu:   { label: "Résolu",      color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  archive:  { label: "Archivé",     color: "#64748b", bg: "rgba(100,116,139,0.1)" },
};
const typeCfg: Record<AlertType, { label: string; color: string }> = {
  epidemie:    { label: "Épidémie",     color: "#ef4444" },
  capacite:    { label: "Capacité",     color: "#fb923c" },
  ressources:  { label: "Ressources",   color: "#f59e0b" },
  terrain:     { label: "Terrain",      color: "#a78bfa" },
  protocole:   { label: "Protocole",    color: "#38bdf8" },
  laboratoire: { label: "Laboratoire",  color: "#34d399" },
};

// ─── DATA ─────────────────────────────────────────────────────────────────────
const initAlertes: Alerte[] = [
  {
    id: "ALT-001", titre: "Cluster Paludisme — Akwa Nord",
    description: "82 cas confirmés de Plasmodium falciparum en 48h dans la zone Akwa Nord. Taux de transmission R=2.1. Présence de moustiques Anopheles gambiae en densité élevée signalée par les équipes terrain. Hospitalisation de 14 cas graves.",
    niveau: "critique", statut: "active", type: "epidemie",
    quartier: "Akwa", district: "Hopital Laquintini", cas: 82,
    dateCreation: "Auj. 06h12", dateModif: "Auj. 09h30",
    responsable: "Dr. Kotto Biya", escalade: true, notifications: 24,
    actions: ["Équipes de terrain déployées", "Tests RDT distribués", "Protocole Artémisinine activé"],
  },
  {
    id: "ALT-002", titre: "Saturation hospitalière — District Nord",
    description: "Capacité lits à 94% au Hopital Laquintini. Afflux de 47 nouveaux patients en 24h. Risque de débordement dans les 12h si la tendance se maintient. Transferts vers Hopital Général demandés.",
    niveau: "eleve", statut: "enquete", type: "capacite",
    quartier: "Bonanjo", district: "Hopital Laquintini", cas: 47,
    dateCreation: "Hier 22h00", dateModif: "Auj. 08h15",
    responsable: "Dr. Marc Foe", escalade: true, notifications: 12,
    actions: ["Transfert vers Hopital Général initié", "Lits temporaires installés"],
  },
  {
    id: "ALT-003", titre: "Pic grippal atypique — Deido",
    description: "Hausse de 340% des consultations grippales en 5 jours. Souche H3N2 confirmée par le laboratoire central. Surveillance sentinelle activée. 31 cas traités en ambulatoire.",
    niveau: "eleve", statut: "active", type: "epidemie",
    quartier: "Deido", district: "Hopital de District Deido", cas: 31,
    dateCreation: "Hier 14h30", dateModif: "Auj. 07h45",
    responsable: "Inf. Aline Ngo", escalade: false, notifications: 8,
    actions: ["Surveillance sentinelle activée", "Antiviraux commandés"],
  },
  {
    id: "ALT-004", titre: "Cas groupés fièvre typhoïde — Bali",
    description: "5 cas liés à une même source hydrique identifiée (puits public secteur B7). Investigation de source en cours. Risque d'extension si le puits n'est pas neutralisé rapidement.",
    niveau: "modere", statut: "enquete", type: "epidemie",
    quartier: "Bali", district: "Polyclinique Odyssee", cas: 5,
    dateCreation: "Hier 09h00", dateModif: "Hier 18h30",
    responsable: "Dr. Paul Nkeng", escalade: false, notifications: 5,
    actions: ["Puits B7 fermé provisoirement", "Prélèvements eau envoyés au labo"],
  },
  {
    id: "ALT-005", titre: "Rupture stocks Artémisinine — Zone Nord",
    description: "Rupture de stock en traitement antipaludéen de première ligne (Artemether/Luméfantrine) dans 3 centres de santé de la zone nord. Commande d'urgence déclenchée.",
    niveau: "modere", statut: "active", type: "ressources",
    quartier: "New Bell", district: "District Newbell", cas: 0,
    dateCreation: "Il y a 2j", dateModif: "Hier 11h00",
    responsable: "Inf. Rose Seme", escalade: false, notifications: 3,
    actions: ["Commande urgente CENAME effectuée", "Stock de redistribution activé"],
  },
  {
    id: "ALT-006", titre: "Agent terrain injoignable — Zone Est",
    description: "L'agent de terrain Dr. Sylvie Ebode ne répond plus depuis 8h. Dernière position GPS : secteur Cité des Palmiers. Protocole de recherche activé.",
    niveau: "eleve", statut: "enquete", type: "terrain",
    quartier: "Cité des Palmiers", district: "Cité des Palmiers", cas: 0,
    dateCreation: "Auj. 02h15", dateModif: "Auj. 09h00",
    responsable: "Dr. Marie Nguesso", escalade: true, notifications: 7,
    actions: ["Équipe de recherche envoyée", "Autorités contactées"],
  },
  {
    id: "ALT-007", titre: "Mise à jour protocole OMS paludisme",
    description: "Nouvelles directives OMS 2024 pour le traitement du paludisme grave : remplacement de la quinine IV par l'artésunate IV comme traitement de première ligne. Formation des équipes requise sous 30 jours.",
    niveau: "info", statut: "archive", type: "protocole",
    quartier: "Global", district: "Tous districts", cas: 0,
    dateCreation: "Il y a 3j", dateModif: "Il y a 2j",
    responsable: "Dr. Marie Nguesso", escalade: false, notifications: 1,
    actions: ["Circulaire distribuée à tous les centres"],
  },
  {
    id: "ALT-008", titre: "Résultats PCR lot 7 — Labo Bonanjo",
    description: "Résultats du lot 7 de tests PCR disponibles. 23 positifs sur 98 tests. Délai de rendu : 18h (objectif 12h non atteint). Enquête sur les causes du retard en cours.",
    niveau: "modere", statut: "resolu", type: "laboratoire",
    quartier: "Bonanjo", district: "Hopital Général", cas: 23,
    dateCreation: "Hier 10h00", dateModif: "Hier 20h45",
    responsable: "Dr. Kotto Biya", escalade: false, notifications: 2,
    actions: ["Résultats transmis aux médecins référents", "Rapport de délai rédigé"],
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

// ─── LIVE PULSE ───────────────────────────────────────────────────────────────
function LivePulse({ color = "#34d399", size = 2.5 }: { color?: string; size?: number }) {
  return (
    <span className="relative flex-shrink-0" style={{ width: size * 4, height: size * 4 }}>
      <span className="animate-ping absolute inset-0 rounded-full opacity-50"
        style={{ background: color, animationDuration: "1.5s" }} />
      <span className="relative rounded-full block w-full h-full" style={{ background: color }} />
    </span>
  );
}

// ─── ALERTE CARD ──────────────────────────────────────────────────────────────
function AlerteCard({ alerte, index, onView, onResolve, onArchive }: {
  alerte: Alerte; index: number;
  onView: () => void; onResolve: () => void; onArchive: () => void;
}) {
  const { ref, inView } = useInView();
  const nc = niveauCfg[alerte.niveau];
  const sc = statutCfg[alerte.statut];
  const tc = typeCfg[alerte.type];
  const isActive = alerte.statut === "active";
  const isCritique = alerte.niveau === "critique";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref}
      className="relative rounded-2xl border overflow-hidden group transition-all duration-500 hover:-translate-y-1"
      style={{
        background: isCritique ? "rgba(239,68,68,0.04)" : "rgba(255,255,255,0.025)",
        backdropFilter: "blur(12px)",
        borderColor: nc.border,
        boxShadow: isActive ? `0 4px 28px ${nc.glow}` : "none",
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `opacity .5s ease ${index * 0.06}s, transform .5s ease ${index * 0.06}s, box-shadow .3s`,
      }}>

      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg,${nc.color},${nc.color}40,transparent)` }} />

      {/* Critical pulsing border */}
      {isCritique && isActive && (
        <div className="absolute inset-0 rounded-2xl pointer-events-none animate-pulse"
          style={{ border: `1px solid ${nc.color}30`, animationDuration: "2s" }} />
      )}

      <div className="relative p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {/* Icon */}
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ background: nc.bg, border: `1px solid ${nc.border}` }}>
              <span style={{ color: nc.color }}>{nc.icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <span className="flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full"
                  style={{ color: nc.color, background: nc.bg, border: `1px solid ${nc.border}` }}>
                  {isActive && alerte.statut !== "resolu" && alerte.statut !== "archive"
                    ? <LivePulse color={nc.color} size={2} />
                    : null}
                  {nc.label}
                </span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                  style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full border border-white/8 text-slate-500"
                  style={{ color: tc.color }}>{tc.label}</span>
                {alerte.escalade && (
                  <span className="text-[9px] font-black text-red-400 bg-red-400/10 border border-red-400/20 rounded-full px-2 py-0.5 flex items-center gap-1">
                    <TrendingUp size={8}/> ESCALADÉ
                  </span>
                )}
              </div>
              <h3 className="text-[15px] font-bold text-white leading-snug">{alerte.titre}</h3>
            </div>
          </div>

          {/* 3-dot menu */}
          <div ref={menuRef} className="relative flex-shrink-0">
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/8 transition-all opacity-0 group-hover:opacity-100">
              <MoreHorizontal size={15} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-1 z-30 rounded-xl border border-white/10 overflow-hidden shadow-2xl py-1"
                style={{ background: "rgba(5,12,25,0.97)", backdropFilter: "blur(20px)", minWidth: 185, animation: "menuIn .15s ease" }}>
                {[
                  { icon: <Eye size={12}/>,        label: "Voir les détails",   color: "#38bdf8", action: onView    },
                  { icon: <CheckSquare size={12}/>, label: "Marquer résolu",    color: "#34d399", action: onResolve  },
                  { icon: <Send size={12}/>,        label: "Envoyer notification",color:"#a78bfa",action:()=>{}    },
                  { icon: <Flag size={12}/>,        label: "Escalader",         color: "#f59e0b", action: ()=>{}    },
                  { icon: <Download size={12}/>,    label: "Exporter rapport",  color: "#64748b", action: ()=>{}    },
                  { icon: <Archive size={12}/>,     label: "Archiver",          color: "#475569", action: onArchive  },
                ].map(({ icon, label, color, action }) => (
                  <button key={label} onClick={() => { action(); setMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/6 transition-colors text-left"
                    style={{ color }}>
                    <span style={{ color }}>{icon}</span>{label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-500 leading-relaxed mb-4 line-clamp-2">{alerte.description}</p>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-3 mb-4 text-[10px] text-slate-600">
          <span className="flex items-center gap-1"><MapPin size={9}/>{alerte.quartier}</span>
          <span className="text-slate-700">·</span>
          <span className="flex items-center gap-1"><Clock size={9}/>{alerte.dateCreation}</span>
          {alerte.cas > 0 && <>
            <span className="text-slate-700">·</span>
            <span className="font-bold" style={{ color: nc.color }}>{alerte.cas} cas</span>
          </>}
          <span className="text-slate-700">·</span>
          <span className="flex items-center gap-1"><Users size={9}/>{alerte.responsable}</span>
        </div>

        {/* Actions taken */}
        {alerte.actions.length > 0 && (
          <div className="mb-4">
            <p className="text-[9px] font-black tracking-widest text-slate-600 uppercase mb-2">Actions engagées</p>
            <div className="space-y-1.5">
              {alerte.actions.map((action, i) => (
                <div key={i} className="flex items-center gap-2 text-[11px] text-slate-400">
                  <CheckCircle size={10} className="text-emerald-400 flex-shrink-0" />
                  {action}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/5">
          <div className="flex items-center gap-2">
            {alerte.notifications > 0 && (
              <span className="flex items-center gap-1 text-[10px] text-slate-600">
                <Bell size={9}/>{alerte.notifications}
              </span>
            )}
            <span className="text-[10px] text-slate-600">Modifié {alerte.dateModif}</span>
          </div>
          <div className="flex items-center gap-2">
            {alerte.statut !== "resolu" && alerte.statut !== "archive" && (
              <button onClick={onResolve}
                className="flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1.5 rounded-xl border border-emerald-400/20 text-emerald-400 hover:bg-emerald-400/8 transition-all">
                <CheckCircle size={10}/> Résoudre
              </button>
            )}
            <button onClick={onView}
              className="flex items-center gap-1.5 text-[11px] font-bold transition-all hover:gap-2" style={{ color: nc.color }}>
              Détails <ArrowUpRight size={11}/>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── DETAIL MODAL ─────────────────────────────────────────────────────────────
function AlerteDetailModal({ alerte, onClose, onResolve }: { alerte: Alerte; onClose: () => void; onResolve: () => void }) {
  const nc = niveauCfg[alerte.niveau];
  const sc = statutCfg[alerte.statut];
  const [comment, setComment] = useState("");

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-white/10 shadow-2xl"
        style={{ background: "linear-gradient(145deg,rgba(8,18,35,0.99),rgba(5,12,25,0.99))", backdropFilter: "blur(32px)", boxShadow: `0 40px 100px rgba(0,0,0,0.7), 0 0 0 1px ${nc.color}15`, animation: "modalIn .25s cubic-bezier(.22,1,.36,1)" }}>

        {/* Header */}
        <div className="px-6 py-5 border-b border-white/8" style={{ background: `${nc.color}06` }}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: nc.bg, border: `1px solid ${nc.border}` }}>
                <span style={{ color: nc.color, transform: "scale(1.3)" }}>{nc.icon}</span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full"
                    style={{ color: nc.color, background: nc.bg }}>{nc.label}</span>
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
                    style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>
                  {alerte.escalade && <span className="text-[9px] font-black text-red-400 bg-red-400/10 border border-red-400/20 rounded-full px-2 py-0.5">↑ ESCALADÉ</span>}
                </div>
                <h2 className="text-lg font-black text-white leading-snug">{alerte.titre}</h2>
                <p className="text-[11px] text-slate-500 mt-0.5">{alerte.id} · {alerte.type}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:bg-white/8 transition-all flex-shrink-0">
              <X size={16}/>
            </button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Description */}
          <div>
            <p className="text-[10px] font-black tracking-widets text-slate-600 uppercase mb-2">Description complète</p>
            <div className="rounded-xl border border-white/6 p-4 text-sm text-slate-300 leading-relaxed"
              style={{ background: "rgba(255,255,255,0.025)" }}>
              {alerte.description}
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Quartier / Zone",    value: alerte.quartier,       color: "#38bdf8" },
              { label: "District",           value: alerte.district,       color: "#a78bfa" },
              { label: "Responsable",        value: alerte.responsable,    color: "#34d399" },
              { label: "Cas signalés",       value: alerte.cas > 0 ? `${alerte.cas} cas` : "Aucun cas direct", color: nc.color },
              { label: "Créée le",           value: alerte.dateCreation,   color: "#64748b" },
              { label: "Dernière modif.",    value: alerte.dateModif,      color: "#64748b" },
              { label: "Notifications",      value: `${alerte.notifications} envoyées`, color: "#f59e0b" },
              { label: "Escalade",           value: alerte.escalade ? "Oui — niveau supérieur informé" : "Non", color: alerte.escalade ? "#ef4444" : "#34d399" },
            ].map(({ label, value, color }) => (
              <div key={label} className="rounded-xl p-3 border border-white/5"
                style={{ background: "rgba(255,255,255,0.025)" }}>
                <p className="text-[9px] font-black tracking-widets text-slate-600 uppercase mb-1">{label}</p>
                <p className="text-xs font-bold leading-snug" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div>
            <p className="text-[10px] font-black tracking-widets text-slate-600 uppercase mb-2">Journal des actions</p>
            <div className="space-y-2">
              {alerte.actions.map((action, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-white/5"
                  style={{ background: "rgba(52,211,153,0.04)" }}>
                  <CheckCircle size={13} className="text-emerald-400 flex-shrink-0" />
                  <p className="text-xs text-slate-300 flex-1">{action}</p>
                  <span className="text-[10px] text-slate-600">Fait</span>
                </div>
              ))}
            </div>
          </div>

          {/* Add comment */}
          <div>
            <p className="text-[10px] font-black tracking-widets text-slate-600 uppercase mb-2">Ajouter une note / action</p>
            <div className="flex gap-2">
              <input type="text" value={comment} onChange={e => setComment(e.target.value)}
                placeholder="Décrivez l'action effectuée ou ajoutez un commentaire…"
                className="flex-1 bg-white/[0.04] border border-white/8 focus:border-sky-400/40 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-all" />
              <button className="px-4 py-3 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
                style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
                <Send size={14}/>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-6 py-4 border-t border-white/8">
          <button onClick={onClose} className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
            Fermer
          </button>
          <div className="flex-1"/>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-all text-sm font-bold">
            <Flag size={14}/> Escalader
          </button>
          {alerte.statut !== "resolu" && alerte.statut !== "archive" && (
            <button onClick={() => { onResolve(); onClose(); }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black text-white transition-all hover:scale-[1.02]"
              style={{ background: "linear-gradient(135deg,#34d399,#059669)", boxShadow: "0 4px 16px rgba(52,211,153,0.3)" }}>
              <CheckCircle size={14}/> Marquer résolu
            </button>
          )}
        </div>
      </div>
      <style>{`
        @keyframes modalIn { from{opacity:0;transform:scale(0.95) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes menuIn  { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
      `}</style>
    </div>
  );
}

// ─── NEW ALERTE MODAL ─────────────────────────────────────────────────────────
function NewAlerteModal({ onClose, onSave }: {
  onClose: () => void;
  onSave: (a: Alerte) => void;
}) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    titre: "",
    description: "",
    niveau: "modere" as AlertNiveau,
    type: "epidemie" as AlertType,
    quartier: "",
    district: "",
    cas: "",
    responsable: "Dr. Marie Nguesso",
    escalade: false,
    action1: "",
    action2: "",
    action3: "",
  });
  const set = (k: string) => (v: string | boolean) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [onClose]);

  const steps = ["Identification", "Localisation", "Actions"];
  const canNext1 = form.titre.trim() !== "" && form.description.trim() !== "";
  const canNext2 = form.quartier.trim() !== "" && form.district.trim() !== "";
  const canSave  = form.responsable.trim() !== "";

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 1500));
    const actions = [form.action1, form.action2, form.action3].filter(Boolean);
    const newA: Alerte = {
      id: `ALT-${String(Date.now()).slice(-4)}`,
      titre: form.titre,
      description: form.description,
      niveau: form.niveau,
      statut: "active",
      type: form.type,
      quartier: form.quartier,
      district: form.district,
      cas: parseInt(form.cas) || 0,
      dateCreation: "À l'instant",
      dateModif: "À l'instant",
      responsable: form.responsable,
      escalade: form.escalade,
      notifications: 0,
      actions: actions.length > 0 ? actions : ["Alerte créée — en attente d'affectation"],
    };
    onSave(newA);
    onClose();
  };

  const inputCls = "w-full bg-white/[0.04] border border-white/8 focus:border-red-400/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-all";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-white/10 shadow-2xl"
        style={{ background: "linear-gradient(145deg,rgba(8,18,35,0.99),rgba(5,12,25,0.99))", backdropFilter: "blur(32px)", boxShadow: "0 40px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(239,68,68,0.1)", animation: "modalIn .25s cubic-bezier(.22,1,.36,1)" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8"
          style={{ background: "rgba(239,68,68,0.04)" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)" }}>
              <Flame size={18} className="text-red-400" />
            </div>
            <div>
              <p className="text-base font-black text-white">Nouvelle Alerte Sanitaire</p>
              <p className="text-[11px] text-slate-500">Étape {step}/{steps.length} — {steps[step - 1]}</p>
            </div>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:bg-white/8 transition-all">
            <X size={16} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="px-6 pt-5 pb-2 flex items-center">
          {steps.map((label, i) => {
            const idx = i + 1;
            const done = step > idx;
            const active = step === idx;
            return (
              <div key={label} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all
                    ${done ? "bg-red-400 text-white" : active ? "border-2 border-red-400 text-red-400 bg-red-400/8" : "border border-white/15 text-slate-600"}`}>
                    {done ? <CheckCircle size={13} /> : idx}
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wide whitespace-nowrap
                    ${active ? "text-red-400" : done ? "text-red-500/60" : "text-slate-600"}`}>
                    {label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="flex-1 h-0.5 mx-2 mb-4 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <div className={`h-full rounded-full bg-red-400 transition-all duration-500 ${done ? "w-full" : "w-0"}`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Fields */}
        <div className="px-6 py-4 space-y-4">

          {/* ── STEP 1 : Identification ── */}
          {step === 1 && (
            <>
              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                  Titre de l'alerte <span className="text-red-400">*</span>
                </label>
                <input value={form.titre} onChange={e => set("titre")(e.target.value)}
                  placeholder="Ex : Cluster Paludisme — Akwa Nord"
                  className={inputCls} />
              </div>

              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                  Description détaillée <span className="text-red-400">*</span>
                </label>
                <textarea value={form.description} onChange={e => set("description")(e.target.value)}
                  rows={4} placeholder="Décrivez précisément la situation, les données épidémiologiques, les personnes affectées…"
                  className={`${inputCls} resize-none`} />
                <p className="text-right text-[10px] text-slate-700 mt-1">{form.description.length}/500</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Niveau de gravité</label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(["critique","eleve","modere","info"] as AlertNiveau[]).map(n => {
                      const nc = niveauCfg[n];
                      const active = form.niveau === n;
                      return (
                        <button key={n} onClick={() => set("niveau")(n)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all text-left"
                          style={{
                            background: active ? nc.bg : "rgba(255,255,255,0.02)",
                            borderColor: active ? nc.border : "rgba(255,255,255,0.06)",
                            boxShadow: active ? `0 0 12px ${nc.glow}` : "none",
                          }}>
                          <span style={{ color: nc.color }}>{nc.icon}</span>
                          <span className="text-xs font-bold" style={{ color: active ? nc.color : "#94a3b8" }}>{nc.label}</span>
                          {active && <CheckCircle size={12} className="ml-auto" style={{ color: nc.color }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Type d'alerte</label>
                  <div className="space-y-1.5">
                    {(Object.entries(typeCfg) as [AlertType, { label: string; color: string }][]).map(([k, v]) => (
                      <button key={k} onClick={() => set("type")(k)}
                        className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all"
                        style={{
                          background: form.type === k ? `${v.color}10` : "rgba(255,255,255,0.02)",
                          borderColor: form.type === k ? `${v.color}30` : "rgba(255,255,255,0.06)",
                        }}>
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: v.color }} />
                        <span className="text-xs font-semibold flex-1"
                          style={{ color: form.type === k ? v.color : "#94a3b8" }}>{v.label}</span>
                        {form.type === k && <CheckCircle size={11} style={{ color: v.color }} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── STEP 2 : Localisation ── */}
          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                    Quartier / Zone <span className="text-red-400">*</span>
                  </label>
                  <select value={form.quartier} onChange={e => set("quartier")(e.target.value)}
                    className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="">Sélectionner…</option>
                    {["Akwa","Bonanjo","Bali","Deido","Ndokoti","Makepe","New Bell","Bepanda","Logpom","Bonassama","Cité des Palmiers","Global"].map(q => (
                      <option key={q} value={q} className="bg-slate-900">{q}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                    Établissement / District <span className="text-red-400">*</span>
                  </label>
                  <select value={form.district} onChange={e => set("district")(e.target.value)}
                    className={inputCls} style={{ colorScheme: "dark" }}>
                    <option value="">Sélectionner…</option>
                    {["Hopital Laquintini","Hopital Général de Douala","Hopital de District Deido","Polyclinique Odyssee","Clinique Rose","Hopital de District Newbell","Tous districts"].map(d => (
                      <option key={d} value={d} className="bg-slate-900">{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Nombre de cas signalés</label>
                  <input type="number" value={form.cas} onChange={e => set("cas")(e.target.value)}
                    placeholder="0" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">
                    Médecin responsable <span className="text-red-400">*</span>
                  </label>
                  <input value={form.responsable} onChange={e => set("responsable")(e.target.value)}
                    placeholder="Dr. Marie Nguesso" className={inputCls} />
                </div>
              </div>

              {/* Escalade toggle */}
              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-2">Escalade hiérarchique</label>
                <div className="flex items-center gap-4">
                  {[false, true].map(val => (
                    <button key={String(val)} onClick={() => set("escalade")(val)}
                      className="flex items-center gap-2.5 px-4 py-3 rounded-xl border flex-1 transition-all"
                      style={{
                        background: form.escalade === val ? (val ? "rgba(239,68,68,0.08)" : "rgba(52,211,153,0.08)") : "rgba(255,255,255,0.02)",
                        borderColor: form.escalade === val ? (val ? "rgba(239,68,68,0.3)" : "rgba(52,211,153,0.3)") : "rgba(255,255,255,0.06)",
                      }}>
                      <div className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ background: form.escalade === val ? (val ? "#ef4444" : "#34d399") : "rgba(255,255,255,0.1)" }}>
                        {form.escalade === val && <CheckCircle size={14} className="text-white p-0.5" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold" style={{ color: form.escalade === val ? (val ? "#ef4444" : "#34d399") : "#64748b" }}>
                          {val ? "Oui — Escalader immédiatement" : "Non — Gestion locale"}
                        </p>
                        <p className="text-[10px] text-slate-600">{val ? "Notifie la direction médicale" : "Équipe de zone suffisante"}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Niveau preview */}
              <div className="rounded-2xl border p-4 flex items-center gap-3"
                style={{ background: `${niveauCfg[form.niveau].color}05`, borderColor: niveauCfg[form.niveau].border }}>
                <span style={{ color: niveauCfg[form.niveau].color }}>{niveauCfg[form.niveau].icon}</span>
                <div>
                  <p className="text-xs font-black" style={{ color: niveauCfg[form.niveau].color }}>Niveau : {niveauCfg[form.niveau].label}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {form.niveau === "critique" ? "Intervention immédiate obligatoire — toutes équipes mobilisées" :
                     form.niveau === "eleve"    ? "Réponse rapide requise — équipes prioritaires" :
                     form.niveau === "modere"   ? "Surveillance renforcée — suivi quotidien" :
                                                  "Information à diffuser — pas d'action urgente requise"}
                  </p>
                </div>
              </div>
            </>
          )}

          {/* ── STEP 3 : Actions ── */}
          {step === 3 && (
            <>
              <div>
                <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Actions immédiates à engager</label>
                <p className="text-xs text-slate-600 mb-3">Listez les premières mesures à mettre en place dès la création de l'alerte.</p>
                {[
                  { key: "action1", placeholder: "Ex : Déployer équipes de terrain en zone Akwa", label: "Action 1" },
                  { key: "action2", placeholder: "Ex : Distribuer tests RDT aux centres concernés", label: "Action 2" },
                  { key: "action3", placeholder: "Ex : Activer protocole Artémisinine (optionnel)",  label: "Action 3 (optionnel)" },
                ].map(({ key, placeholder, label }) => (
                  <div key={key} className="mb-3">
                    <label className="block text-[9px] font-black tracking-[0.12em] text-slate-600 uppercase mb-1">{label}</label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                        <CheckCircle size={11} className="text-red-400" />
                      </div>
                      <input value={(form as any)[key]} onChange={e => set(key)(e.target.value)}
                        placeholder={placeholder}
                        className={`${inputCls} pl-10`} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Final recap */}
              <div className="rounded-2xl border border-red-400/15 p-4"
                style={{ background: "rgba(239,68,68,0.03)" }}>
                <p className="text-[10px] font-black text-red-400 uppercase tracking-widets mb-3">Récapitulatif de l'alerte</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: "Titre",       value: form.titre || "—"                      },
                    { label: "Niveau",      value: niveauCfg[form.niveau].label            },
                    { label: "Type",        value: typeCfg[form.type].label                },
                    { label: "Quartier",    value: form.quartier || "—"                    },
                    { label: "District",    value: form.district || "—"                    },
                    { label: "Cas",         value: form.cas ? `${form.cas} signalés` : "0" },
                    { label: "Responsable", value: form.responsable                        },
                    { label: "Escalade",    value: form.escalade ? "Oui" : "Non"           },
                  ].map(({ label, value }) => (
                    <div key={label} className="rounded-xl p-2.5 border border-white/5"
                      style={{ background: "rgba(255,255,255,0.03)" }}>
                      <p className="text-[9px] font-black text-slate-600 uppercase mb-0.5">{label}</p>
                      <p className="text-xs font-bold text-slate-200 truncate">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Generating animation */}
          {saving && (
            <div className="flex flex-col items-center py-10 gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-2 border-white/5" />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-red-400 animate-spin" />
                <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-orange-400 animate-spin"
                  style={{ animationDuration: "0.8s", animationDirection: "reverse" }} />
                <AlertTriangle size={16} className="absolute inset-0 m-auto text-red-400" />
              </div>
              <p className="text-white font-bold">Création de l'alerte en cours…</p>
              <p className="text-slate-500 text-xs">Notification des équipes concernées</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {!saving && (
          <div className="flex items-center gap-3 px-6 py-5 border-t border-white/8">
            {step > 1 ? (
              <button onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
                <ArrowUpRight size={14} className="rotate-180" /> Retour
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
                disabled={step === 1 ? !canNext1 : !canNext2}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)", boxShadow: "0 4px 16px rgba(239,68,68,0.3)" }}>
                Continuer →
              </button>
            ) : (
              <button onClick={handleSave} disabled={!canSave}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg,#ef4444,#b91c1c)", boxShadow: "0 4px 20px rgba(239,68,68,0.4)" }}>
                <Flame size={15} /> Créer l'alerte
              </button>
            )}
          </div>
        )}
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
    { id: "dashboard",    label: "Tableau de bord",  icon: <BarChart3 size={17}/>,                   href: "/medical/dashboard"    },
    { id: "surveillance", label: "Surveillance",      icon: <Activity size={17}/>,       badge: 3,   href: "/medical/surveillance"  },
    { id: "districts",   label: "Par district",       icon: <MapPin size={17}/>,                     href: "/medical/districts"     },
    { id: "rapports",    label: "Rapports",            icon: <FileText size={17}/>,                   href: "/medical/rapports"      },
    { id: "alertes",     label: "Alertes",             icon: <AlertTriangle size={17}/>,  badge: 3,   href: "/medical/alertes"       },
    { id: "patients",    label: "Patients",            icon: <Users size={17}/>,                      href: "/medical/patients"      },
    { id: "parametres",    label: "Paramètres",          icon: <Settings size={17}/>,                   href: "/medical/parametres"     },
  ];
  const isActive = (id: NavSection) => id === "alertes";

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
            <Link key={id} href={href}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative group ${collapsed ? "justify-center" : ""} ${active ? "text-white" : "text-slate-500 hover:text-slate-200 hover:bg-white/5"}`}
              style={active ? { background: "rgba(52,211,153,0.12)" } : {}}>
              {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-emerald-400" />}
              <span style={{ color: active ? "#34d399" : undefined }}>{icon}</span>
              {!collapsed && <><span className="flex-1 text-xs font-semibold text-left">{label}</span>{badge && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-red-500 text-white">{badge}</span>}</>}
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
export default function AlertesPage() {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [alertes, setAlertes] = useState<Alerte[]>(initAlertes);
  const [selectedAlerte, setSelectedAlerte] = useState<Alerte | null>(null);
  const [showNewAlerte, setShowNewAlerte] = useState(false); // ✅ état modal
  const [query, setQuery] = useState("");
  const [filterNiveau, setFilterNiveau] = useState<AlertNiveau | "toutes">("toutes");
  const [filterStatut, setFilterStatut] = useState<AlertStatut | "tous">("tous");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const showSuccess = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(""), 3000); };

  const resolveAlerte = (id: string) => {
    setAlertes(prev => prev.map(a => a.id === id ? { ...a, statut: "resolu" as AlertStatut, niveau: "resolu" as AlertNiveau } : a));
    showSuccess("Alerte marquée comme résolue ✓");
  };

  const archiveAlerte = (id: string) => {
    setAlertes(prev => prev.map(a => a.id === id ? { ...a, statut: "archive" as AlertStatut } : a));
    showSuccess("Alerte archivée");
  };

  const filtered = alertes.filter(a => {
    const matchQ = !query || a.titre.toLowerCase().includes(query.toLowerCase()) || a.quartier.toLowerCase().includes(query.toLowerCase()) || a.district.toLowerCase().includes(query.toLowerCase());
    const matchN = filterNiveau === "toutes" || a.niveau === filterNiveau;
    const matchS = filterStatut === "tous" || a.statut === filterStatut;
    return matchQ && matchN && matchS;
  });

  const critiques = alertes.filter(a => a.niveau === "critique" && a.statut === "active").length;
  const actives   = alertes.filter(a => a.statut === "active").length;
  const resolues  = alertes.filter(a => a.statut === "resolu").length;
  const escaladees = alertes.filter(a => a.escalade && a.statut !== "archive").length;

  return (
    <div className="h-screen flex overflow-hidden"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 45%,#040d1a 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/3 w-[500px] h-[500px] rounded-full opacity-[0.05] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#ef4444,transparent 70%)", animationDuration: "7s" }} />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full opacity-[0.03] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#f59e0b,transparent 70%)", animationDuration: "9s", animationDelay: "2s" }} />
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
            <span className="text-red-400 font-bold flex items-center gap-1.5">
              {critiques > 0 && <LivePulse color="#ef4444" />}
              Alertes
            </span>
          </div>
          <div className="flex items-center gap-3">
            {successMsg && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-400/20 bg-emerald-400/8 text-emerald-400 text-xs font-bold">
                <CheckCircle size={12}/> {successMsg}
              </div>
            )}
            {critiques > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-red-400/20 bg-red-400/8 animate-pulse" style={{ animationDuration: "2s" }}>
                <LivePulse color="#ef4444" />
                <span className="text-[11px] font-black text-red-400">{critiques} CRITIQUE{critiques > 1 ? "S" : ""}</span>
              </div>
            )}
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/8 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-xs font-bold">
              <RefreshCw size={12}/> Actualiser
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
                <p className="text-[10px] font-black tracking-[0.2em] text-red-400/70 uppercase mb-1">Médical · Temps réel</p>
                <h1 className="text-4xl font-black text-white leading-tight tracking-tight">
                  Gestion des<br/>
                  <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">Alertes Sanitaires</span>
                </h1>
                <p className="text-slate-400 text-sm mt-2 max-w-lg leading-relaxed">
                  Suivi en temps réel des alertes épidémiologiques, capacitaires et terrain. Gérez, escaladez et résolvez les incidents sanitaires.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
                  <Download size={15}/> Télécharger PDF
                </button>
                <button onClick={() => setShowNewAlerte(true)}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-black text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)", boxShadow: "0 4px 20px rgba(239,68,68,0.3)" }}>
                  <Plus size={15}/> Nouvelle alerte
                </button>
              </div>
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Alertes actives",  value: actives,    color: "#ef4444", icon: <Flame size={16}/>,          pulse: actives > 0   },
                { label: "Cas critiques",    value: critiques,  color: "#fb923c", icon: <ShieldAlert size={16}/>,    pulse: critiques > 0  },
                { label: "Escaladées",       value: escaladees, color: "#f59e0b", icon: <TrendingUp size={16}/>,     pulse: false          },
                { label: "Résolues (total)", value: resolues,   color: "#34d399", icon: <CheckCircle size={16}/>,   pulse: false          },
              ].map(({ label, value, color, icon, pulse }) => (
                <div key={label} className="rounded-2xl border border-white/6 p-4 flex items-center gap-3 relative overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.025)" }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                    <span style={{ color }}>{icon}</span>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white leading-none">{value}</p>
                    <p className="text-[10px] text-slate-600 font-medium mt-0.5">{label}</p>
                  </div>
                  {pulse && value > 0 && (
                    <div className="absolute top-3 right-3">
                      <LivePulse color={color} size={2.5} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Critiques banner */}
            {critiques > 0 && (
              <div className="rounded-2xl border border-red-400/30 px-5 py-4 flex items-center gap-4"
                style={{ background: "rgba(239,68,68,0.06)", animation: "pulseAlert 2s ease-in-out infinite" }}>
                <Flame size={20} className="text-red-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-black text-red-300">
                    {critiques} alerte{critiques > 1 ? "s" : ""} critique{critiques > 1 ? "s" : ""} nécessite{critiques === 1 ? "" : "nt"} une intervention immédiate
                  </p>
                  <p className="text-xs text-red-400/60 mt-0.5">Veuillez traiter ces alertes en priorité absolue</p>
                </div>
                <button onClick={() => setFilterNiveau("critique")}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-400/30 text-red-400 hover:bg-red-400/10 transition-all text-xs font-black flex-shrink-0">
                  Voir critiques <ChevronRight size={12}/>
                </button>
              </div>
            )}

            {/* Search + filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" value={query} onChange={e => setQuery(e.target.value)}
                  placeholder="Rechercher par titre, quartier, district…"
                  className="w-full rounded-2xl border border-white/8 pl-11 pr-4 py-3.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-red-400/40 transition-all"
                  style={{ background: "rgba(255,255,255,0.04)" }} />
                {query && <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300"><X size={14}/></button>}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* Niveau */}
                {(["toutes","critique","eleve","modere","info","resolu"] as const).map(n => {
                  const cfg = n === "toutes" ? null : niveauCfg[n];
                  return (
                    <button key={n} onClick={() => setFilterNiveau(n)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${filterNiveau === n ? "text-white shadow-md" : "border border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}
                      style={filterNiveau === n ? { background: cfg?.color ?? "#38bdf8", boxShadow: `0 2px 10px ${(cfg?.color ?? "#38bdf8")}40` } : {}}>
                      {n === "toutes" ? "Toutes" : cfg?.label}
                    </button>
                  );
                })}

                <div className="h-4 w-px bg-white/10" />

                {/* Statut */}
                {(["tous","active","enquete","resolu","archive"] as const).map(s => {
                  const cfg = s === "tous" ? null : statutCfg[s];
                  return (
                    <button key={s} onClick={() => setFilterStatut(s)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${filterStatut === s ? "text-white shadow-md" : "border border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}
                      style={filterStatut === s ? { background: cfg?.color ?? "#64748b", boxShadow: `0 2px 8px ${(cfg?.color ?? "#64748b")}40` } : {}}>
                      {s === "tous" ? "Tous statuts" : cfg?.label}
                    </button>
                  );
                })}

                <span className="ml-auto text-[11px] font-bold text-slate-500">
                  {filtered.length} alerte{filtered.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            {/* Alerts grid */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center py-20 text-center">
                <div className="w-16 h-16 rounded-2xl border border-white/8 flex items-center justify-center mb-4">
                  <CheckCircle size={24} className="text-emerald-400" />
                </div>
                <p className="text-white font-bold text-lg mb-1">Aucune alerte trouvée</p>
                <p className="text-slate-500 text-sm">
                  {query || filterNiveau !== "toutes" || filterStatut !== "tous"
                    ? "Modifiez vos filtres de recherche."
                    : "Toutes les alertes sont sous contrôle. Excellent travail !"}
                </p>
                {(query || filterNiveau !== "toutes" || filterStatut !== "tous") && (
                  <button onClick={() => { setQuery(""); setFilterNiveau("toutes"); setFilterStatut("tous"); }}
                    className="mt-4 text-red-400 text-sm font-bold border border-red-400/20 rounded-full px-4 py-1.5 hover:text-red-300 transition-colors">
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-6">
                {filtered.map((a, i) => (
                  <AlerteCard key={a.id} alerte={a} index={i}
                    onView={() => setSelectedAlerte(a)}
                    onResolve={() => resolveAlerte(a.id)}
                    onArchive={() => archiveAlerte(a.id)} />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Detail modal */}
      {selectedAlerte && (
        <AlerteDetailModal
          alerte={selectedAlerte}
          onClose={() => setSelectedAlerte(null)}
          onResolve={() => { resolveAlerte(selectedAlerte.id); setSelectedAlerte(null); }}
        />
      )}

      {/* ✅ Nouvelle alerte modal */}
      {showNewAlerte && (
        <NewAlerteModal
          onClose={() => setShowNewAlerte(false)}
          onSave={(newA) => {
            setAlertes(prev => [newA, ...prev]);
            showSuccess(`Alerte "${newA.titre}" créée avec succès !`);
          }}
        />
      )}

      <style>{`
        @keyframes menuIn     { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        @keyframes pulseAlert { 0%,100%{border-color:rgba(239,68,68,0.3)} 50%{border-color:rgba(239,68,68,0.6)} }
        @keyframes modalIn    { from{opacity:0;transform:scale(0.95) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }
      `}</style>
    </div>
  );
}