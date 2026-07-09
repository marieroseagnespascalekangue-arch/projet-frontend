"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Settings, BarChart3, Activity, AlertTriangle, FileText,
  Users, MapPin, LogOut, Shield, ChevronLeft, ChevronRight,
  Bell, Lock, Eye, Globe, Smartphone, Mail, Phone,
  Camera, Edit3, Save, CheckCircle, X, Key, Fingerprint,
  RefreshCw, Download, Trash2, Archive, ExternalLink,
  Moon, Sun, Monitor, Languages, Palette, Check,
  ChevronDown, Info, AlertCircle, Heart, User,
  Clock, Upload, UserCheck, Building2, Stethoscope,
} from "lucide-react";
import { useMedicalStore } from "@/store/medicalStore";
import NotificationBell from "@/components/medical/NotificationBell";

// ─── TYPES ────────────────────────────────────────────────────────────────────
type Section = "profil" | "notifications" | "confidentialite" | "securite" | "apparence" | "compte";
type NavSection = "dashboard"|"surveillance"|"rapports"|"districts"|"alertes"|"patients"|"parametres";

// ─── TOGGLE ───────────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, accent = "#34d399" }: {
  checked: boolean; onChange: (v: boolean) => void; accent?: string;
}) {
  return (
    <button onClick={() => onChange(!checked)} role="switch" aria-checked={checked}
      className="relative flex-shrink-0 w-11 h-6 rounded-full transition-all duration-300 focus:outline-none"
      style={{ background: checked ? accent : "rgba(255,255,255,0.1)", boxShadow: checked ? `0 0 12px ${accent}40` : "none" }}>
      <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
        style={{ transform: checked ? "translateX(20px)" : "translateX(0)" }} />
    </button>
  );
}

// ─── SETTING ROW ──────────────────────────────────────────────────────────────
function SettingRow({ label, desc, children, icon, iconColor = "#34d399", danger = false }: {
  label: string; desc?: string; children?: React.ReactNode;
  icon?: React.ReactNode; iconColor?: string; danger?: boolean;
}) {
  return (
    <div className={`flex items-center gap-4 py-4 border-b border-white/5 last:border-0 rounded-xl px-2 -mx-2 transition-colors ${danger ? "hover:bg-red-500/3" : "hover:bg-white/[0.015]"}`}>
      {icon && (
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: danger ? "rgba(239,68,68,0.08)" : `${iconColor}10`, border: `1px solid ${danger ? "rgba(239,68,68,0.15)" : `${iconColor}20`}` }}>
          <span style={{ color: danger ? "#ef4444" : iconColor }}>{icon}</span>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold leading-snug ${danger ? "text-red-400" : "text-slate-200"}`}>{label}</p>
        {desc && <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

// ─── SECTION CARD ─────────────────────────────────────────────────────────────
function SectionCard({ title, subtitle, children }: {
  title: string; subtitle?: string; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/6 overflow-hidden mb-4"
      style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(12px)" }}>
      <div className="px-5 py-4 border-b border-white/5">
        <p className="text-xs font-black tracking-[0.16em] text-slate-500 uppercase">{title}</p>
        {subtitle && <p className="text-[11px] text-slate-600 mt-0.5">{subtitle}</p>}
      </div>
      <div className="px-5 py-1">{children}</div>
    </div>
  );
}

// ─── SELECT OPTION ────────────────────────────────────────────────────────────
function SelectOption({ value, options, onChange, accent = "#34d399" }: {
  value: string; options: { value: string; label: string }[];
  onChange: (v: string) => void; accent?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const current = options.find(o => o.value === value);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 text-xs font-bold text-slate-300 hover:border-white/20 transition-all"
        style={{ minWidth: 130 }}>
        <span className="flex-1 text-left">{current?.label}</span>
        <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 rounded-xl border border-white/10 overflow-hidden shadow-2xl"
          style={{ background: "rgba(5,15,30,0.97)", backdropFilter: "blur(20px)", minWidth: 150 }}>
          {options.map(o => (
            <button key={o.value} onClick={() => { onChange(o.value); setOpen(false); }}
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold hover:bg-white/8 transition-colors"
              style={{ color: o.value === value ? accent : "#94a3b8" }}>
              {o.label}{o.value === value && <Check size={11}/>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── AVATAR EDITOR ────────────────────────────────────────────────────────────
function AvatarEditor({ nom, prenom, specialite, avatar, onAvatarChange }: {
  nom: string; prenom: string; specialite: string;
  avatar: string | null; onAvatarChange: (v: string | null) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  // ✅ Initiales dynamiques depuis prenom/nom props
  const initials = `${prenom.replace(/^(Dr\.|Pr\.|M\.|Mme\.)\s*/i,"")[0] ?? ""}${nom[0] ?? ""}`.toUpperCase() || "MN";

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { onAvatarChange(reader.result as string); setShowMenu(false); };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="flex items-center gap-5 py-5">
      <div className="relative" ref={menuRef}>
        <button onClick={() => setShowMenu(!showMenu)} className="relative group focus:outline-none">
          {avatar ? (
            <img src={avatar} alt="Avatar"
              className="w-20 h-20 rounded-2xl object-cover border-2 border-white/10 shadow-xl group-hover:opacity-90 transition-opacity" />
          ) : (
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-xl group-hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)" }}>
              {initials}
            </div>
          )}
          <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera size={20} className="text-white" />
          </div>
          <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full border-2 border-slate-900 flex items-center justify-center shadow-md"
            style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)" }}>
            <Edit3 size={11} className="text-white" />
          </div>
        </button>

        {showMenu && (
          <div className="absolute left-0 top-full mt-3 z-50 rounded-2xl border border-white/10 overflow-hidden shadow-2xl py-1.5"
            style={{ background: "rgba(5,15,30,0.97)", backdropFilter: "blur(20px)", minWidth: 200 }}>
            <button onClick={() => fileRef.current?.click()}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/8 transition-colors text-left">
              <div className="w-7 h-7 rounded-lg bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                <Upload size={13} className="text-emerald-400" />
              </div>
              {avatar ? "Modifier la photo" : "Ajouter une photo"}
            </button>
            <button onClick={() => fileRef.current?.click()}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/8 transition-colors text-left">
              <div className="w-7 h-7 rounded-lg bg-violet-400/10 border border-violet-400/20 flex items-center justify-center">
                <Camera size={13} className="text-violet-400" />
              </div>
              Prendre une photo
            </button>
            {avatar && (
              <>
                <div className="h-px bg-white/6 mx-3" />
                <button onClick={() => { onAvatarChange(null); setShowMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/8 transition-colors text-left">
                  <div className="w-7 h-7 rounded-lg bg-red-400/10 border border-red-400/20 flex items-center justify-center">
                    <Trash2 size={13} className="text-red-400" />
                  </div>
                  Supprimer la photo
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

      <div className="flex-1">
        <p className="text-base font-bold text-white mb-0.5">{prenom} {nom}</p>
        <p className="text-xs text-slate-500 mb-3">{specialite} · Centre Médical d'Akwa</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 border border-emerald-400/20 rounded-full px-3 py-1.5 hover:bg-emerald-400/8 transition-all">
            <Camera size={11}/> {avatar ? "Modifier" : "Ajouter une photo"}
          </button>
          {avatar && (
            <button onClick={() => onAvatarChange(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-red-400 hover:text-red-300 border border-red-400/20 rounded-full px-3 py-1.5 hover:bg-red-400/8 transition-all">
              <Trash2 size={11}/> Supprimer
            </button>
          )}
        </div>
        <p className="text-[10px] text-slate-700 mt-2">JPG, PNG · Max 5 Mo</p>
      </div>
    </div>
  );
}

// ─── NAV ITEM ─────────────────────────────────────────────────────────────────
function NavItem({ section, active, icon, label, badge, onClick }: {
  section: Section; active: boolean; icon: React.ReactNode; label: string;
  badge?: string; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left group
        ${active ? "bg-white/8 text-white" : "text-slate-500 hover:text-slate-300 hover:bg-white/4"}`}>
      <span className={`transition-colors ${active ? "text-emerald-400" : "text-slate-600 group-hover:text-slate-400"}`}>{icon}</span>
      <span className="flex-1 text-xs font-semibold">{label}</span>
      {badge && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-emerald-500 text-white">{badge}</span>}
      {active && <div className="w-1 h-4 rounded-full bg-emerald-400" />}
    </button>
  );
}

// ─── SIDEBAR MEDICAL ──────────────────────────────────────────────────────────
function MedicalSidebar({ collapsed, setCollapsed, nomComplet, initiales, specialite, avatar }: {
  collapsed: boolean; setCollapsed: (v: boolean) => void;
  nomComplet: string; initiales: string; specialite: string; avatar: string | null;
}) {
  const nav: { id: NavSection; label: string; icon: React.ReactNode; badge?: number; href: string }[] = [
    { id: "dashboard",    label: "Tableau de bord",  icon: <BarChart3 size={17}/>,                   href: "/medical/dashboard"    },
    { id: "surveillance", label: "Surveillance",      icon: <Activity size={17}/>,       badge: 3,   href: "/medical/surveillance"  },
    { id: "districts",   label: "Par district",       icon: <MapPin size={17}/>,                     href: "/medical/districts"     },
    { id: "rapports",    label: "Rapports",            icon: <FileText size={17}/>,                   href: "/medical/rapports"      },
    { id: "alertes",     label: "Alertes",             icon: <AlertTriangle size={17}/>,  badge: 3,   href: "/medical/alertes"       },
    { id: "patients",    label: "Patients",            icon: <Users size={17}/>,                      href: "/medical/patients"      },
    { id: "parametres",  label: "Paramètres",          icon: <Settings size={17}/>,                   href: "/medical/parametres"    },
  ];
  const isActive = (id: NavSection) => id === "parametres";

  return (
    <aside className={`flex-shrink-0 flex flex-col transition-all duration-300 border-r border-white/6 ${collapsed ? "w-[72px]" : "w-60"}`}
      style={{ background: "linear-gradient(180deg,#0a1628 0%,#060f1e 100%)" }}>
      <div className={`flex items-center gap-3 h-14 border-b border-white/6 flex-shrink-0 ${collapsed ? "justify-center" : "px-5"}`}>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0">
          <Shield size={15} className="text-white" />
        </div>
        {!collapsed && <div><p className="text-white font-black text-xs tracking-[0.15em] uppercase">KANDA PALU</p><p className="text-emerald-400/60 text-[9px] tracking-widest uppercase mt-0.5">Espace Médical</p></div>}
      </div>

      {/* ✅ Profil médecin dynamique */}
      {!collapsed && (
        <div className="mx-3 mt-4 mb-2 flex items-center gap-2.5 rounded-2xl px-3 py-2.5 border border-white/8"
          style={{ background: "rgba(255,255,255,0.03)" }}>
          {avatar ? (
            <img src={avatar} alt="Avatar"
              className="w-8 h-8 rounded-xl object-cover border border-white/10 flex-shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-[10px] font-black text-white flex-shrink-0">
              {initiales}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-white text-[11px] font-bold truncate">{nomComplet}</p>
            <p className="text-slate-600 text-[9px] truncate">{specialite.split("/")[0].trim()}</p>
          </div>
          <div className="ml-auto w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
        </div>
      )}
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
export default function MedicalParametresPage() {
  const [activeSection, setActiveSection] = useState<Section>("profil");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [saved, setSaved] = useState(false);

  // ✅ Profil depuis le store Zustand — persiste entre les pages
  const { profile, updateProfile, setAvatar: storeSetAvatar, notifications, markAllRead: storeMarkAllRead, dismissNotification, unreadCount } = useMedicalStore();

  // Champs locaux initialisés depuis le store (pour édition en live)
  const [nom,       setNom]       = useState(profile.nom);
  const [prenom,    setPrenom]    = useState(profile.prenom);
  const [email,     setEmail]     = useState(profile.email);
  const [phone,     setPhone]     = useState(profile.phone);
  const [specialite,setSpecialite]= useState(profile.specialite);
  const [matricule, setMatricule] = useState(profile.matricule);
  const [hopital,   setHopital]   = useState(profile.hopital);
  const [bio,       setBio]       = useState(profile.bio);
  // ✅ Avatar depuis le store
  const [avatar,    setAvatar]    = useState<string | null>(profile.avatar);

  // Sync avatar vers store quand il change
  useEffect(() => { storeSetAvatar(avatar); }, [avatar, storeSetAvatar]);

  // Notifications
  const [notif, setNotif] = useState({
    alertesCritiques: true, alertesModere: true, rapports: true,
    signalements: true, push: true, emailNotif: true, sms: false,
    newsletter: false, mises_a_jour: true,
  });

  // Confidentialité
  const [privacy, setPrivacy] = useState({
    profil_public: false, partage_donnees: true,
    localisation: true, analytics: true, cookies_tiers: false,
  });

  // Sécurité
  const [twoFA, setTwoFA] = useState(true);
  const [biometrie, setBiometrie] = useState(false);
  const [sessions] = useState([
    { device: "Chrome · Windows", location: "Douala, CM",    current: true,  last: "En cours"        },
    { device: "Safari · iPhone",  location: "Akwa, CM",      current: false, last: "Il y a 2 heures"  },
    { device: "Firefox · Linux",  location: "Bonanjo, CM",   current: false, last: "Il y a 5 jours"   },
  ]);

  // Apparence
  const [theme, setTheme] = useState<"dark"|"light"|"system">("dark");
  const [langue, setLangue] = useState("fr");
  const [taillePolice, setTaillePolice] = useState("normale");
  const [couleurAccent, setCouleurAccent] = useState("#34d399");

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  const handleSave = () => {
    // ✅ Sauvegarde dans le store Zustand → persiste entre les pages
    updateProfile({ nom, prenom, email, phone, specialite, matricule, hopital, bio });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const accentColors = ["#34d399","#38bdf8","#a78bfa","#f472b6","#fb923c","#facc15","#ef4444"];
  const canSave = ["profil","notifications","confidentialite"].includes(activeSection);

  // ✅ Initiales dynamiques calculées depuis prenom + nom
  const initiales = `${prenom.replace(/^(Dr\.|Pr\.|M\.|Mme\.)\s*/i,"")[0] ?? ""}${nom[0] ?? ""}`.toUpperCase() || "MN";
  const nomComplet = `${prenom} ${nom}`.trim() || "Dr. Marie Nguesso";

  // ✅ Nombre de notifs non lues depuis le store
  const nbUnread = unreadCount();

  const settingsSections: { section: Section; icon: React.ReactNode; label: string; badge?: string }[] = [
    { section: "profil",          icon: <User size={15}/>,        label: "Profil & Identité"     },
    { section: "notifications",   icon: <Bell size={15}/>,        label: "Notifications", badge: nbUnread > 0 ? String(nbUnread) : undefined },
    { section: "confidentialite", icon: <Shield size={15}/>,      label: "Confidentialité"       },
    { section: "securite",        icon: <Lock size={15}/>,        label: "Sécurité"              },
    { section: "apparence",       icon: <Palette size={15}/>,     label: "Apparence"             },
    { section: "compte",          icon: <Settings size={15}/>,    label: "Données & Compte"      },
  ];

  return (
    <div className="h-screen flex overflow-hidden"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 40%,#040d1a 70%,#020a16 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.05] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)", animationDuration: "9s" }} />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-[0.03] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "11s" }} />
        <div className="absolute inset-0 opacity-[0.015]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }} />
      </div>

      {/* Medical Sidebar */}
      <MedicalSidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        nomComplet={nomComplet}
        initiales={initiales}
        specialite={specialite}
        avatar={avatar}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">

        {/* Top bar */}
        <header className="flex-shrink-0 h-14 border-b border-white/6 flex items-center justify-between px-6"
          style={{ background: "rgba(2,11,24,0.9)", backdropFilter: "blur(20px)" }}>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/medical/dashboard" className="hover:text-slate-300 transition-colors font-medium">Tableau de bord</Link>
            <ChevronRight size={11} />
            <span className="text-emerald-400 font-bold">Paramètres</span>
            <ChevronRight size={11} />
            <span className="text-slate-400">{settingsSections.find(s => s.section === activeSection)?.label}</span>
          </div>
          <div className="flex items-center gap-2">
            {saved && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 animate-pulse">
                <CheckCircle size={12} /> Sauvegardé
              </div>
            )}

            {/* ✅ Cloche partagée depuis le store — même état sur toutes les pages */}
            <NotificationBell />

            {/* ✅ Avatar + nom dynamique depuis le store */}
            <Link href="/medical/parametres"
              className="flex items-center gap-2 px-2 py-1 rounded-xl border border-white/8 hover:bg-white/5 hover:border-white/15 transition-all"
              style={{ background: "rgba(255,255,255,0.025)" }}>
              {avatar ? (
                <img src={avatar} alt="Avatar"
                  className="w-7 h-7 rounded-lg object-cover border border-white/10 flex-shrink-0" />
              ) : (
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black text-white flex-shrink-0"
                  style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)" }}>
                  {initiales}
                </div>
              )}
              <span className="text-xs font-bold text-slate-300 max-w-28 truncate hidden sm:block">{nomComplet}</span>
            </Link>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">

          {/* Settings sidebar */}
          <aside className="w-56 flex-shrink-0 border-r border-white/6 flex flex-col p-3 overflow-y-auto"
            style={{ background: "rgba(2,11,24,0.5)" }}>

            {/* ✅ Mini profil dynamique avec photo */}
            <div className="flex items-center gap-3 px-3 py-3 mb-3 rounded-2xl border border-white/6"
              style={{ background: "rgba(255,255,255,0.025)" }}>
              {avatar ? (
                <img src={avatar} alt="Avatar"
                  className="w-9 h-9 rounded-xl object-cover border border-white/10 flex-shrink-0" />
              ) : (
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black text-white flex-shrink-0"
                  style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)" }}>
                  {initiales}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{nomComplet}</p>
                <p className="text-[10px] text-slate-600 truncate">{specialite.split("/")[0].trim() || "Infectiologie"}</p>
              </div>
            </div>

            <nav className="space-y-0.5">
              {settingsSections.map(({ section, icon, label, badge }) => (
                <NavItem key={section} section={section} active={activeSection === section}
                  icon={icon} label={label} badge={badge}
                  onClick={() => setActiveSection(section)} />
              ))}
            </nav>

            <div className="mt-4 pt-4 border-t border-white/6">
              <Link href="/medical/deconnexion"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.removeItem("kanda-palu-medical");
                    localStorage.removeItem("kanda-palu-signalements");
                    localStorage.removeItem("kanda-palu-user");
                  }
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/60 hover:text-red-300 hover:bg-red-500/8 transition text-xs font-semibold">
                <LogOut size={15} /><span>Déconnexion</span>
              </Link>
            </div>
          </aside>

          {/* Content */}
          <main className="flex-1 overflow-y-auto px-6 py-6"
            style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(12px)", transition: "all .5s ease" }}>

            {/* Page header */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-black text-white">
                {settingsSections.find(s => s.section === activeSection)?.label}
              </h1>
              {canSave && (
                <button onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:scale-105 active:scale-95"
                  style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)", boxShadow: "0 4px 16px rgba(52,211,153,0.25)" }}>
                  <Save size={13} /> Sauvegarder
                </button>
              )}
            </div>

            {/* ══ PROFIL ══ */}
            {activeSection === "profil" && (
              <div>
                <SectionCard title="Photo & Identité professionnelle">
                  <AvatarEditor nom={nom} prenom={prenom} specialite={specialite} avatar={avatar} onAvatarChange={setAvatar} />
                </SectionCard>

                <SectionCard title="Informations professionnelles" subtitle="Visibles par les autres membres de l'équipe médicale.">
                  <div className="py-3 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: "Prénom",    value: prenom,    setter: setPrenom,    placeholder: "Dr. Marie"              },
                        { label: "Nom",       value: nom,       setter: setNom,       placeholder: "Nguesso"                },
                      ].map(({ label, value, setter, placeholder }) => (
                        <div key={label}>
                          <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">{label}</label>
                          <div className="flex items-center rounded-xl border border-white/8 bg-white/[0.04] focus-within:border-emerald-400/40 transition-all">
                            <User size={13} className="ml-3.5 text-slate-600" />
                            <input type="text" value={value} onChange={e => setter(e.target.value)} placeholder={placeholder}
                              className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-slate-700 focus:outline-none" />
                          </div>
                        </div>
                      ))}
                    </div>
                    {[
                      { label: "Spécialité médicale",  value: specialite, setter: setSpecialite, icon: <Stethoscope size={13}/>, placeholder: "Infectiologie..." },
                      { label: "N° Matricule RPPS",     value: matricule,  setter: setMatricule,  icon: <UserCheck size={13}/>,  placeholder: "RPPS-237-XXXXX"   },
                      { label: "Établissement",         value: hopital,    setter: setHopital,    icon: <Building2 size={13}/>,  placeholder: "Centre médical..."  },
                      { label: "Email professionnel",   value: email,      setter: setEmail,      icon: <Mail size={13}/>,       placeholder: "email@kandapalu.cm" },
                      { label: "Téléphone",             value: phone,      setter: setPhone,      icon: <Phone size={13}/>,      placeholder: "+237 6XX XXX XXX"   },
                    ].map(({ label, value, setter, icon, placeholder }) => (
                      <div key={label}>
                        <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">{label}</label>
                        <div className="flex items-center rounded-xl border border-white/8 bg-white/[0.04] focus-within:border-emerald-400/40 transition-all">
                          <span className="ml-3.5 text-slate-600">{icon}</span>
                          <input type="text" value={value} onChange={e => setter(e.target.value)} placeholder={placeholder}
                            className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-slate-700 focus:outline-none" />
                        </div>
                      </div>
                    ))}
                    <div>
                      <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Bio professionnelle</label>
                      <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
                        className="w-full rounded-xl border border-white/8 bg-white/[0.04] focus:border-emerald-400/40 px-4 py-3 text-sm text-white placeholder-slate-700 focus:outline-none resize-none transition-all"
                        placeholder="Décrivez votre expertise médicale…" />
                      <p className="text-right text-[10px] text-slate-700 mt-1">{bio.length}/300</p>
                    </div>
                  </div>

                  {/* Live preview */}
                  <div className="mb-4 rounded-2xl border border-emerald-400/15 p-4 flex items-center gap-3"
                    style={{ background: "rgba(52,211,153,0.04)" }}>
                    <Info size={13} className="text-emerald-400 flex-shrink-0" />
                    <p className="text-xs text-slate-400">
                      Nom affiché : <strong className="text-white">{prenom} {nom}</strong> · {specialite}
                    </p>
                  </div>
                </SectionCard>

                <SectionCard title="Statut du compte">
                  <SettingRow label="Compte vérifié" desc="Identité médicale validée" icon={<CheckCircle size={14}/>} iconColor="#34d399">
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-2.5 py-1">Vérifié ✓</span>
                  </SettingRow>
                  <SettingRow label="Type de compte" desc="Médecin certifié" icon={<Stethoscope size={14}/>} iconColor="#38bdf8">
                    <span className="text-[10px] font-bold text-slate-400">Médecin</span>
                  </SettingRow>
                  <SettingRow label="Membre depuis" desc="Date d'inscription" icon={<Clock size={14}/>} iconColor="#a78bfa">
                    <span className="text-[10px] font-bold text-slate-400">Mars 2023</span>
                  </SettingRow>
                  <SettingRow label="Patients traités" desc="Total sur la plateforme" icon={<Users size={14}/>} iconColor="#f59e0b">
                    <span className="text-[10px] font-black text-amber-400">248</span>
                  </SettingRow>
                </SectionCard>
              </div>
            )}

            {/* ══ NOTIFICATIONS ══ */}
            {activeSection === "notifications" && (
              <div>
                <SectionCard title="Alertes médicales critiques">
                  <SettingRow label="Alertes critiques" desc="Épidémies et urgences sanitaires" icon={<AlertTriangle size={14}/>} iconColor="#ef4444">
                    <Toggle checked={notif.alertesCritiques} onChange={v => setNotif({...notif, alertesCritiques: v})} accent="#ef4444" />
                  </SettingRow>
                  <SettingRow label="Alertes modérées" desc="Surveillance renforcée requise" icon={<AlertCircle size={14}/>} iconColor="#f59e0b">
                    <Toggle checked={notif.alertesModere} onChange={v => setNotif({...notif, alertesModere: v})} accent="#f59e0b" />
                  </SettingRow>
                  <SettingRow label="Mises à jour sanitaires" desc="Nouvelles recommandations OMS" icon={<Activity size={14}/>} iconColor="#34d399">
                    <Toggle checked={notif.mises_a_jour} onChange={v => setNotif({...notif, mises_a_jour: v})} />
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Rapports & Signalements">
                  <SettingRow label="Nouveaux rapports épidémio." desc="Notifier à la génération" icon={<FileText size={14}/>} iconColor="#38bdf8">
                    <Toggle checked={notif.rapports} onChange={v => setNotif({...notif, rapports: v})} />
                  </SettingRow>
                  <SettingRow label="Signalements citoyens" desc="Nouveaux cas signalés dans votre zone" icon={<Users size={14}/>} iconColor="#a78bfa">
                    <Toggle checked={notif.signalements} onChange={v => setNotif({...notif, signalements: v})} accent="#a78bfa" />
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Canaux de notification">
                  <SettingRow label="Notifications Push" icon={<Smartphone size={14}/>} iconColor="#34d399">
                    <Toggle checked={notif.push} onChange={v => setNotif({...notif, push: v})} />
                  </SettingRow>
                  <SettingRow label="Email" icon={<Mail size={14}/>} iconColor="#38bdf8">
                    <Toggle checked={notif.emailNotif} onChange={v => setNotif({...notif, emailNotif: v})} />
                  </SettingRow>
                  <SettingRow label="SMS (urgences)" icon={<Phone size={14}/>} iconColor="#fb923c">
                    <Toggle checked={notif.sms} onChange={v => setNotif({...notif, sms: v})} accent="#fb923c" />
                  </SettingRow>
                  <SettingRow label="Newsletter médicale" icon={<Globe size={14}/>} iconColor="#64748b">
                    <Toggle checked={notif.newsletter} onChange={v => setNotif({...notif, newsletter: v})} accent="#64748b" />
                  </SettingRow>
                </SectionCard>

                <div className="rounded-2xl border border-amber-500/15 p-4 flex gap-3"
                  style={{ background: "rgba(245,158,11,0.04)" }}>
                  <Info size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Les alertes critiques ne peuvent pas être désactivées pour garantir la sécurité des patients. Elles sont envoyées uniquement pour les risques à intervention immédiate.
                  </p>
                </div>
              </div>
            )}

            {/* ══ CONFIDENTIALITÉ ══ */}
            {activeSection === "confidentialite" && (
              <div>
                <div className="rounded-2xl border border-emerald-500/15 p-4 flex gap-3 mb-4"
                  style={{ background: "rgba(52,211,153,0.04)" }}>
                  <Shield size={14} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-400 leading-relaxed">
                    KANDA PALU respecte le secret médical. Toutes les données patients sont chiffrées et conformes aux réglementations RGPD et à la loi camerounaise sur la protection des données.
                  </p>
                </div>

                <SectionCard title="Visibilité du profil">
                  <SettingRow label="Profil public" desc="Visible aux autres médecins de la plateforme" icon={<Eye size={14}/>} iconColor="#38bdf8">
                    <Toggle checked={privacy.profil_public} onChange={v => setPrivacy({...privacy, profil_public: v})} />
                  </SettingRow>
                  <SettingRow label="Localisation de service" desc="Afficher votre zone d'exercice" icon={<MapPin size={14}/>} iconColor="#f59e0b">
                    <Toggle checked={privacy.localisation} onChange={v => setPrivacy({...privacy, localisation: v})} accent="#f59e0b" />
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Données épidémiologiques">
                  <SettingRow label="Partage données anonymisées" desc="Contribuer aux statistiques nationales" icon={<Heart size={14}/>} iconColor="#34d399">
                    <Toggle checked={privacy.partage_donnees} onChange={v => setPrivacy({...privacy, partage_donnees: v})} />
                  </SettingRow>
                  <SettingRow label="Analytiques d'usage" desc="Améliorer la plateforme" icon={<Activity size={14}/>} iconColor="#38bdf8">
                    <Toggle checked={privacy.analytics} onChange={v => setPrivacy({...privacy, analytics: v})} />
                  </SettingRow>
                  <SettingRow label="Cookies tiers" desc="Cartographie et services externes" icon={<Globe size={14}/>} iconColor="#a78bfa">
                    <Toggle checked={privacy.cookies_tiers} onChange={v => setPrivacy({...privacy, cookies_tiers: v})} accent="#a78bfa" />
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Droits RGPD">
                  {[
                    { label: "Voir mes données",        icon: <Eye size={14}/>,      color: "#38bdf8" },
                    { label: "Rectifier mes infos",     icon: <Edit3 size={14}/>,    color: "#a78bfa" },
                    { label: "Demander suppression",    icon: <Trash2 size={14}/>,   color: "#ef4444" },
                    { label: "Contacter le DPO",        icon: <Mail size={14}/>,     color: "#34d399" },
                  ].map(({ label, icon, color }) => (
                    <SettingRow key={label} label={label} icon={icon} iconColor={color}>
                      <button className="flex items-center gap-1 text-[11px] font-bold transition-all hover:scale-105" style={{ color }}>
                        Accéder <ExternalLink size={10}/>
                      </button>
                    </SettingRow>
                  ))}
                </SectionCard>
              </div>
            )}

            {/* ══ SÉCURITÉ ══ */}
            {activeSection === "securite" && (
              <div>
                <SectionCard title="Authentification">
                  <SettingRow label="Mot de passe" desc="Dernière modification il y a 2 mois" icon={<Key size={14}/>} iconColor="#38bdf8">
                    <button className="px-3 py-1.5 rounded-xl border border-sky-400/20 text-[11px] font-bold text-sky-400 hover:bg-sky-400/8 transition-all">Modifier</button>
                  </SettingRow>
                  <SettingRow label="Authentification 2 facteurs" desc="Code SMS ou application TOTP" icon={<Smartphone size={14}/>} iconColor="#a78bfa">
                    <div className="flex items-center gap-2">
                      {!twoFA && <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full px-2 py-0.5">Recommandé</span>}
                      <Toggle checked={twoFA} onChange={setTwoFA} accent="#a78bfa" />
                    </div>
                  </SettingRow>
                  <SettingRow label="Biométrie" desc="Empreinte digitale ou Face ID" icon={<Fingerprint size={14}/>} iconColor="#34d399">
                    <Toggle checked={biometrie} onChange={setBiometrie} />
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Sessions actives" subtitle="Appareils connectés à votre compte">
                  <div className="py-2 space-y-3">
                    {sessions.map((s, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl border"
                        style={{ background: s.current ? "rgba(52,211,153,0.04)" : "rgba(255,255,255,0.02)", borderColor: s.current ? "rgba(52,211,153,0.15)" : "rgba(255,255,255,0.05)" }}>
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: s.current ? "rgba(52,211,153,0.1)" : "rgba(255,255,255,0.04)", border: `1px solid ${s.current ? "rgba(52,211,153,0.2)" : "rgba(255,255,255,0.06)"}` }}>
                          <Monitor size={15} style={{ color: s.current ? "#34d399" : "#475569" }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-semibold text-slate-300 truncate">{s.device}</p>
                            {s.current && <span className="text-[9px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/15 rounded-full px-1.5 py-0.5">Actuel</span>}
                          </div>
                          <p className="text-[10px] text-slate-600 mt-0.5">{s.location} · {s.last}</p>
                        </div>
                        {!s.current && <X size={13} className="text-slate-600 hover:text-red-400 transition-colors cursor-pointer flex-shrink-0" />}
                      </div>
                    ))}
                  </div>
                  <div className="py-3">
                    <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-400/20 text-xs font-bold text-red-400 hover:bg-red-400/8 transition-all">
                      <LogOut size={13}/> Déconnecter toutes les autres sessions
                    </button>
                  </div>
                </SectionCard>

                <SectionCard title="Journal de sécurité">
                  {[
                    { event: "Connexion réussie",           time: "Aujourd'hui 08:30", color: "#34d399", icon: <CheckCircle size={12}/> },
                    { event: "Rapport téléchargé",          time: "Il y a 2h",         color: "#38bdf8", icon: <FileText size={12}/>    },
                    { event: "Connexion depuis iPhone",     time: "Il y a 5h",         color: "#a78bfa", icon: <Smartphone size={12}/>  },
                    { event: "Mot de passe modifié",        time: "Il y a 2 mois",     color: "#f59e0b", icon: <Key size={12}/>         },
                  ].map(({ event, time, color, icon }, i) => (
                    <div key={i} className="flex items-center gap-3 py-3 border-b border-white/4 last:border-0">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                        <span style={{ color }}>{icon}</span>
                      </div>
                      <p className="flex-1 text-xs text-slate-400">{event}</p>
                      <p className="text-[10px] text-slate-600 flex-shrink-0">{time}</p>
                    </div>
                  ))}
                </SectionCard>
              </div>
            )}

            {/* ══ APPARENCE ══ */}
            {activeSection === "apparence" && (
              <div>
                <SectionCard title="Thème d'affichage">
                  <div className="py-4 grid grid-cols-3 gap-3">
                    {([["dark","Sombre",<Moon size={18}/>],["light","Clair",<Sun size={18}/>],["system","Système",<Monitor size={18}/>]] as const).map(([val, label, icon]) => (
                      <button key={val} onClick={() => setTheme(val)}
                        className={`flex flex-col items-center gap-2.5 py-4 rounded-2xl border-2 transition-all ${theme === val ? "border-emerald-400/50 bg-emerald-400/8 text-emerald-400" : "border-white/6 bg-white/[0.02] text-slate-500 hover:border-white/12 hover:text-slate-300"}`}>
                        {icon}
                        <span className="text-xs font-bold">{label}</span>
                        {theme === val && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                      </button>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard title="Couleur d'accent">
                  <div className="py-4 flex items-center gap-3 flex-wrap">
                    {accentColors.map(color => (
                      <button key={color} onClick={() => setCouleurAccent(color)}
                        className="relative w-9 h-9 rounded-xl transition-all hover:scale-110"
                        style={{ background: color, boxShadow: couleurAccent === color ? `0 0 0 2px rgba(255,255,255,0.2), 0 0 12px ${color}60` : "none" }}>
                        {couleurAccent === color && <Check size={14} className="absolute inset-0 m-auto text-white" strokeWidth={3} />}
                      </button>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard title="Langue & Typographie">
                  <SettingRow label="Langue de l'interface" icon={<Languages size={14}/>} iconColor="#a78bfa">
                    <SelectOption value={langue} onChange={setLangue} accent="#a78bfa"
                      options={[{value:"fr",label:"Français"},{value:"en",label:"English"},{value:"es",label:"Español"}]} />
                  </SettingRow>
                  <SettingRow label="Taille de la police" icon={<Eye size={14}/>} iconColor="#38bdf8">
                    <SelectOption value={taillePolice} onChange={setTaillePolice}
                      options={[{value:"petite",label:"Petite"},{value:"normale",label:"Normale"},{value:"grande",label:"Grande"}]} />
                  </SettingRow>
                </SectionCard>
              </div>
            )}

            {/* ══ COMPTE ══ */}
            {activeSection === "compte" && (
              <div>
                <SectionCard title="Mes données">
                  <SettingRow label="Télécharger mes données" desc="Export JSON de votre compte" icon={<Download size={14}/>} iconColor="#38bdf8">
                    <button className="px-3 py-1.5 rounded-xl border border-sky-400/20 text-[11px] font-bold text-sky-400 hover:bg-sky-400/8 transition-all">Exporter</button>
                  </SettingRow>
                  <SettingRow label="Historique des actions" desc="Toutes vos activités sur la plateforme" icon={<Clock size={14}/>} iconColor="#a78bfa">
                    <button className="px-3 py-1.5 rounded-xl border border-violet-400/20 text-[11px] font-bold text-violet-400 hover:bg-violet-400/8 transition-all">Voir</button>
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Informations légales">
                  {[
                    { label: "Politique de confidentialité",  icon: <Shield size={14}/>,   color: "#38bdf8" },
                    { label: "Conditions d'utilisation",      icon: <FileText size={14}/>, color: "#a78bfa" },
                    { label: "Politique des données médicales",icon: <Heart size={14}/>,  color: "#34d399" },
                    { label: "Mentions légales",              icon: <Info size={14}/>,     color: "#f59e0b" },
                  ].map(({ label, icon, color }) => (
                    <SettingRow key={label} label={label} icon={icon} iconColor={color}>
                      <ChevronRight size={13} style={{ color }} />
                    </SettingRow>
                  ))}
                </SectionCard>

                <SectionCard title="À propos">
                  <SettingRow label="Version" icon={<Smartphone size={14}/>} iconColor="#38bdf8">
                    <span className="text-[10px] font-bold text-slate-500">v2.4.1 — Build 2024</span>
                  </SettingRow>
                  <SettingRow label="Vérifier les mises à jour" icon={<RefreshCw size={14}/>} iconColor="#34d399">
                    <button className="px-3 py-1.5 rounded-xl border border-emerald-400/20 text-[11px] font-bold text-emerald-400 hover:bg-emerald-400/8 transition-all">Vérifier</button>
                  </SettingRow>
                </SectionCard>

                {/* Danger zone */}
                <div className="rounded-2xl border border-red-500/20 overflow-hidden mb-4" style={{ background: "rgba(239,68,68,0.03)" }}>
                  <div className="px-5 py-4 border-b border-red-500/10 flex items-center gap-2">
                    <AlertTriangle size={14} className="text-red-400" />
                    <p className="text-xs font-black tracking-[0.16em] text-red-400 uppercase">Zone de danger</p>
                  </div>
                  <div className="px-5 py-1">
                    {[
                      { label: "Désactiver mon compte",  desc: "Désactiver temporairement votre accès médical", icon: <Eye size={14}/>,    color: "#f59e0b", action: "Désactiver" },
                      { label: "Supprimer mon compte",   desc: "Action irréversible — toutes vos données seront perdues",  icon: <Trash2 size={14}/>, color: "#ef4444", action: "Supprimer" },
                    ].map(({ label, desc, icon, color, action }) => (
                      <SettingRow key={label} label={label} desc={desc} icon={icon} iconColor={color} danger={label.includes("Supprimer")}>
                        <button className="px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all hover:scale-105"
                          style={{ color, borderColor: `${color}30`, background: `${color}08` }}>
                          {action}
                        </button>
                      </SettingRow>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      <style>{`
        input[type=range]{-webkit-appearance:none;appearance:none;height:4px;border-radius:4px;background:rgba(255,255,255,0.08);outline:none}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#34d399;cursor:pointer;box-shadow:0 0 8px rgba(52,211,153,0.4)}
      `}</style>
    </div>
  );
}