"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Home, User, Bell, Shield, Globe, Eye, Lock,
  Smartphone, MapPin, Trash2, Download, LogOut,
  ChevronRight, ArrowLeft, CheckCircle, X,
  Moon, Sun, Monitor, Camera, Mail, Phone,
  Save, AlertTriangle, Key, Fingerprint,
  RefreshCw, ExternalLink, Languages, Palette,
  Clock, Heart, Activity, FileText, HelpCircle,
  Info, Check, ChevronDown, Upload, Edit3,
} from "lucide-react";
// ✅ Store global partagé
import { useUserStore, getInitials, getFullName } from "@/store/userStore";

type Section = "profil" | "notifications" | "confidentialite" | "apparence" | "securite" | "zone" | "donnees" | "accessibilite";

// ─── TOGGLE ───────────────────────────────────────────────────────────────────
function Toggle({ checked, onChange, accent = "#38bdf8" }: { checked: boolean; onChange: (v: boolean) => void; accent?: string }) {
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
function SettingRow({ label, desc, children, icon, iconColor = "#38bdf8", danger = false }: {
  label: string; desc?: string; children?: React.ReactNode; icon?: React.ReactNode; iconColor?: string; danger?: boolean;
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
function SectionCard({ title, children, subtitle }: { title: string; children: React.ReactNode; subtitle?: string }) {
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

// ─── SELECT ───────────────────────────────────────────────────────────────────
function SelectOption({ value, options, onChange, accent = "#38bdf8" }: {
  value: string; options: { value: string; label: string }[]; onChange: (v: string) => void; accent?: string;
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
        style={{ minWidth: 120 }}>
        <span className="flex-1 text-left">{current?.label}</span>
        <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 rounded-xl border border-white/10 overflow-hidden shadow-2xl"
          style={{ background: "rgba(5,15,30,0.97)", backdropFilter: "blur(20px)", minWidth: 140 }}>
          {options.map(o => (
            <button key={o.value} onClick={() => { onChange(o.value); setOpen(false); }}
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold hover:bg-white/8 transition-colors"
              style={{ color: o.value === value ? accent : "#94a3b8" }}>
              {o.label}{o.value === value && <Check size={11} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── AVATAR EDITOR ────────────────────────────────────────────────────────────
function AvatarEditor() {
  const { profile, updateAvatar } = useUserStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  // ✅ Lecture du fichier image et conversion en base64
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert("Image trop lourde (max 5 Mo)"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      updateAvatar(reader.result as string); // ✅ Met à jour le store → propagé partout
      setShowMenu(false);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // ✅ Suppression de l'avatar
  const handleDelete = () => {
    updateAvatar(null);
    setShowMenu(false);
  };

  return (
    <div className="flex items-center gap-5 py-5">
      {/* Avatar */}
      <div className="relative" ref={menuRef}>
        <button onClick={() => setShowMenu(!showMenu)}
          className="relative group focus:outline-none">
          {profile.avatar ? (
            <img src={profile.avatar} alt="Avatar"
              className="w-20 h-20 rounded-2xl object-cover border-2 border-white/10 shadow-xl group-hover:opacity-90 transition-opacity" />
          ) : (
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-xl group-hover:opacity-90 transition-opacity"
              style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
              {getInitials(profile)}
            </div>
          )}
          {/* Overlay au survol */}
          <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera size={20} className="text-white" />
          </div>
          {/* Badge edit */}
          <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full border-2 border-slate-900 flex items-center justify-center shadow-md"
            style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
            <Edit3 size={11} className="text-white" />
          </div>
        </button>

        {/* ✅ Menu contextuel photo */}
        {showMenu && (
          <div className="absolute left-0 top-full mt-3 z-50 rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
            style={{ background: "rgba(5,15,30,0.97)", backdropFilter: "blur(20px)", minWidth: 200 }}>
            {/* Ajouter / Modifier */}
            <button onClick={() => { fileRef.current?.click(); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/8 transition-colors text-left">
              <div className="w-7 h-7 rounded-lg bg-sky-400/10 border border-sky-400/20 flex items-center justify-center">
                <Upload size={13} className="text-sky-400" />
              </div>
              {profile.avatar ? "Modifier la photo" : "Ajouter une photo"}
            </button>
            {/* Prendre une photo (placeholder) */}
            <button onClick={() => { fileRef.current?.click(); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/8 transition-colors text-left">
              <div className="w-7 h-7 rounded-lg bg-violet-400/10 border border-violet-400/20 flex items-center justify-center">
                <Camera size={13} className="text-violet-400" />
              </div>
              Prendre une photo
            </button>
            {/* Supprimer — uniquement si avatar existe */}
            {profile.avatar && (
              <>
                <div className="h-px bg-white/6 mx-3" />
                <button onClick={handleDelete}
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

      {/* Input file caché */}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

      {/* Infos à droite */}
      <div className="flex-1">
        {/* ✅ Nom affiché depuis le store */}
        <p className="text-base font-bold text-white mb-0.5">{getFullName(profile)}</p>
        <p className="text-xs text-slate-500 mb-3">Citoyen certifié · {profile.location}</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors border border-sky-400/20 rounded-full px-3 py-1.5 hover:bg-sky-400/8">
            <Camera size={11} /> {profile.avatar ? "Modifier la photo" : "Ajouter une photo"}
          </button>
          {profile.avatar && (
            <button onClick={handleDelete}
              className="flex items-center gap-1.5 text-xs font-bold text-red-400 hover:text-red-300 transition-colors border border-red-400/20 rounded-full px-3 py-1.5 hover:bg-red-400/8">
              <Trash2 size={11} /> Supprimer
            </button>
          )}
        </div>
        <p className="text-[10px] text-slate-700 mt-2">JPG, PNG, GIF · Max 5 Mo</p>
      </div>
    </div>
  );
}

// ─── NAV ITEM ─────────────────────────────────────────────────────────────────
function NavItem({ section, active, icon, label, badge, onClick }: {
  section: Section; active: boolean; icon: React.ReactNode; label: string; badge?: string; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left group
        ${active ? "bg-white/8 text-white" : "text-slate-500 hover:text-slate-300 hover:bg-white/4"}`}>
      <span className={`transition-colors ${active ? "text-sky-400" : "text-slate-600 group-hover:text-slate-400"}`}>{icon}</span>
      <span className="flex-1 text-xs font-semibold">{label}</span>
      {badge && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-sky-500 text-white">{badge}</span>}
      {active && <div className="w-1 h-4 rounded-full bg-sky-400" />}
    </button>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function ParametresPage() {
  const [activeSection, setActiveSection] = useState<Section>("profil");
  const [mounted, setMounted] = useState(false);
  const [saved, setSaved] = useState(false);

  // ✅ Store global
  const { profile, updateProfile } = useUserStore();

  // Champs locaux (synchronisés avec le store au save)
  const [nom, setNom] = useState(profile.nom);
  const [prenom, setPrenom] = useState(profile.prenom);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);

  // Sync si le store change depuis l'extérieur
  useEffect(() => {
    setNom(profile.nom);
    setPrenom(profile.prenom);
    setEmail(profile.email);
    setPhone(profile.phone);
    setBio(profile.bio);
    setLocation(profile.location);
  }, [profile]);

  // Notifications
  const [notif, setNotif] = useState({ alertes: true, rapports: true, newsletters: false, sms: false, push: true, email_notif: true, urgences: true, mises_a_jour: true, communaute: false });
  // Confidentialité
  const [privacy, setPrivacy] = useState({ profil_public: false, partage_donnees: true, localisation: false, historique: true, analytics: true, cookies_tiers: false });
  // Apparence
  const [theme, setTheme] = useState<"dark" | "light" | "system">("dark");
  const [langue, setLangue] = useState("fr");
  const [taille_police, setTaillePolice] = useState("normale");
  const [couleur_accent, setCouleurAccent] = useState("#38bdf8");
  // Sécurité
  const [twoFA, setTwoFA] = useState(false);
  const [biometrie, setBiometrie] = useState(false);
  const [sessions] = useState([
    { device: "Chrome · Windows", location: "Yaoundé, CM",   current: true,  last: "En cours"        },
    { device: "Safari · iPhone",  location: "Douala, CM",    current: false, last: "Il y a 2 heures"  },
    { device: "Firefox · Linux",  location: "Bafoussam, CM", current: false, last: "Il y a 3 jours"   },
  ]);
  // Zone
  const [district, setDistrict] = useState("District Nord");
  const [alertes_zone, setAlertesZone] = useState(true);
  const [rayon, setRayon] = useState("5");
  // Accessibilité
  const [contraste, setContraste] = useState(false);
  const [animations, setAnimations] = useState(true);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  // ✅ Sauvegarde → met à jour le store → propagé à toutes les pages
  const handleSave = () => {
    updateProfile({ nom, prenom, email, phone, bio, location });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const accentColors = ["#38bdf8","#34d399","#a78bfa","#f472b6","#fb923c","#facc15","#ef4444"];

  const navSections: { section: Section; icon: React.ReactNode; label: string; badge?: string }[] = [
    { section: "profil",         icon: <User size={15}/>,     label: "Profil & Compte"             },
    { section: "notifications",  icon: <Bell size={15}/>,     label: "Notifications",   badge: "3"  },
    { section: "confidentialite",icon: <Shield size={15}/>,   label: "Confidentialité"              },
    { section: "securite",       icon: <Lock size={15}/>,     label: "Sécurité"                     },
    { section: "apparence",      icon: <Palette size={15}/>,  label: "Apparence"                    },
    { section: "zone",           icon: <MapPin size={15}/>,   label: "Ma Zone"                      },
    { section: "accessibilite",  icon: <Eye size={15}/>,      label: "Accessibilité"                },
    { section: "donnees",        icon: <FileText size={15}/>, label: "Données & Compte"             },
  ];

  const canSave = ["profil","notifications","confidentialite","zone"].includes(activeSection);

  return (
    <div className="min-h-screen"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 40%,#040d1a 70%,#020a16 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-[0.05] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "9s" }} />
        <div className="absolute inset-0 opacity-[0.015]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }} />
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-white/6"
        style={{ background: "rgba(2,11,24,0.9)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/citoyen/accueil"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all group text-xs font-bold">
              <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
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
          <div className="flex items-center gap-2">
            {saved && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 animate-pulse">
                <CheckCircle size={12} /> Sauvegardé
              </div>
            )}
            {/* ✅ Avatar dans le header depuis le store */}
            {profile.avatar ? (
              <img src={profile.avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-white/15" />
            ) : (
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black text-white border border-white/10"
                style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
                {getInitials(profile)}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5 py-6 pb-24 flex gap-6">

        {/* SIDEBAR */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          {/* Profile mini — ✅ mis à jour automatiquement */}
          <div className="flex items-center gap-3 px-3 py-3 mb-3 rounded-2xl border border-white/6"
            style={{ background: "rgba(255,255,255,0.025)" }}>
            {profile.avatar ? (
              <img src={profile.avatar} alt="avatar" className="w-9 h-9 rounded-xl object-cover flex-shrink-0 border border-white/10" />
            ) : (
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)" }}>
                {getInitials(profile)}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{getFullName(profile)}</p>
              <p className="text-[10px] text-slate-600 truncate">Citoyen · {profile.location}</p>
            </div>
          </div>

          <nav className="space-y-0.5">
            {navSections.map(({ section, icon, label, badge }) => (
              <NavItem key={section} section={section} active={activeSection === section}
                icon={icon} label={label} badge={badge} onClick={() => setActiveSection(section)} />
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-white/6">
            <Link
              href="/citoyen/deconnexion"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-300 hover:bg-red-500/8 transition-all text-xs font-semibold group"
            >
              <LogOut size={15} className="group-hover:translate-x-0.5 transition-transform" />
              Se déconnecter
            </Link>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0"
          style={{ opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(12px)", transition: "all .5s ease" }}>

          {/* Page title */}
          <div className="mb-6">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-wide text-slate-600 uppercase mb-2">
              <Link href="/citoyen/accueil" className="hover:text-slate-400 transition-colors">Accueil</Link>
              <ChevronRight size={10} />
              <span className="text-sky-400">{navSections.find(n => n.section === activeSection)?.label}</span>
            </div>
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-black text-white">{navSections.find(n => n.section === activeSection)?.label}</h1>
              {canSave && (
                <button onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white hover:scale-105 active:scale-95 transition-all"
                  style={{ background: "linear-gradient(135deg,#0ea5e9,#2563eb)", boxShadow: "0 4px 16px rgba(14,165,233,0.25)" }}>
                  <Save size={13} /> Sauvegarder
                </button>
              )}
            </div>
          </div>

          {/* ══ PROFIL ══ */}
          {activeSection === "profil" && (
            <div>
              <SectionCard title="Photo de profil">
                {/* ✅ AvatarEditor connecté au store */}
                <AvatarEditor />
              </SectionCard>

              <SectionCard title="Informations personnelles" subtitle="Ces informations sont privées et ne sont pas partagées publiquement.">
                <div className="py-3 space-y-4">
                  {/* Prénom + Nom sur 2 colonnes */}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Prénom", value: prenom, setter: setPrenom, placeholder: "Votre prénom" },
                      { label: "Nom",    value: nom,    setter: setNom,    placeholder: "Votre nom"     },
                    ].map(({ label, value, setter, placeholder }) => (
                      <div key={label}>
                        <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">{label}</label>
                        <div className="relative flex items-center rounded-xl border border-white/8 bg-white/[0.04] focus-within:border-sky-400/40 transition-all">
                          <User size={13} className="ml-3.5 text-slate-600 flex-shrink-0" />
                          <input type="text" value={value} onChange={(e) => setter(e.target.value)}
                            placeholder={placeholder}
                            className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-slate-700 focus:outline-none" />
                        </div>
                      </div>
                    ))}
                  </div>
                  {[
                    { label: "Adresse email",       value: email,    setter: setEmail,    icon: <Mail size={13}/>,  type: "email", placeholder: "votre@email.com"     },
                    { label: "Téléphone",            value: phone,    setter: setPhone,    icon: <Phone size={13}/>, type: "tel",   placeholder: "+237 6XX XXX XXX"    },
                    { label: "Ville / Localisation", value: location, setter: setLocation, icon: <MapPin size={13}/>,type: "text",  placeholder: "Votre ville"          },
                  ].map(({ label, value, setter, icon, type, placeholder }) => (
                    <div key={label}>
                      <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">{label}</label>
                      <div className="relative flex items-center rounded-xl border border-white/8 bg-white/[0.04] focus-within:border-sky-400/40 transition-all">
                        <span className="ml-3.5 text-slate-600 flex-shrink-0">{icon}</span>
                        <input type={type} value={value} onChange={(e) => setter(e.target.value)}
                          placeholder={placeholder}
                          className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-slate-700 focus:outline-none" />
                      </div>
                    </div>
                  ))}
                  <div>
                    <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">Bio</label>
                    <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
                      className="w-full rounded-xl border border-white/8 bg-white/[0.04] focus:border-sky-400/40 px-4 py-3 text-sm text-white placeholder-slate-700 focus:outline-none resize-none transition-all"
                      placeholder="Décrivez-vous en quelques mots..." />
                    <p className="text-right text-[10px] text-slate-700 mt-1">{bio.length}/200</p>
                  </div>
                </div>

                {/* ✅ Aperçu en temps réel */}
                <div className="mb-4 rounded-2xl border border-sky-400/15 p-4 flex items-center gap-4"
                  style={{ background: "rgba(56,189,248,0.04)" }}>
                  <Info size={14} className="text-sky-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-black text-sky-400 uppercase tracking-wide mb-0.5">Aperçu en temps réel</p>
                    <p className="text-xs text-slate-400 truncate">
                      Votre nom affiché sera : <strong className="text-white">{prenom} {nom}</strong> · {location}
                    </p>
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Statut du compte">
                <SettingRow label="Compte vérifié" desc="Votre identité a été vérifiée" icon={<CheckCircle size={14}/>} iconColor="#34d399">
                  <span className="text-[10px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-2.5 py-1">Vérifié ✓</span>
                </SettingRow>
                <SettingRow label="Type de compte" desc="Espace citoyen standard" icon={<User size={14}/>} iconColor="#38bdf8">
                  <span className="text-[10px] font-bold text-slate-400">Citoyen</span>
                </SettingRow>
                <SettingRow label="Membre depuis" desc="Date d'inscription" icon={<Clock size={14}/>} iconColor="#a78bfa">
                  <span className="text-[10px] font-bold text-slate-400">Jan. 2024</span>
                </SettingRow>
                <SettingRow label="Signalements soumis" desc="Votre contribution" icon={<Activity size={14}/>} iconColor="#f59e0b">
                  <span className="text-[10px] font-black text-amber-400">12</span>
                </SettingRow>
              </SectionCard>
            </div>
          )}

          {/* ══ NOTIFICATIONS ══ */}
          {activeSection === "notifications" && (
            <div>
              <SectionCard title="Alertes sanitaires">
                <SettingRow label="Alertes d'urgence" desc="Épidémies et risques critiques" icon={<AlertTriangle size={14}/>} iconColor="#ef4444">
                  <Toggle checked={notif.urgences} onChange={(v) => setNotif({...notif, urgences: v})} accent="#ef4444" />
                </SettingRow>
                <SettingRow label="Alertes de zone" desc="Changements de niveau de risque" icon={<MapPin size={14}/>} iconColor="#f59e0b">
                  <Toggle checked={notif.alertes} onChange={(v) => setNotif({...notif, alertes: v})} accent="#f59e0b" />
                </SettingRow>
                <SettingRow label="Mises à jour sanitaires" desc="Nouvelles recommandations" icon={<Activity size={14}/>} iconColor="#38bdf8">
                  <Toggle checked={notif.mises_a_jour} onChange={(v) => setNotif({...notif, mises_a_jour: v})} />
                </SettingRow>
              </SectionCard>
              <SectionCard title="Canaux de notification">
                <SettingRow label="Notifications Push" icon={<Smartphone size={14}/>} iconColor="#38bdf8">
                  <Toggle checked={notif.push} onChange={(v) => setNotif({...notif, push: v})} />
                </SettingRow>
                <SettingRow label="Email" icon={<Mail size={14}/>} iconColor="#a78bfa">
                  <Toggle checked={notif.email_notif} onChange={(v) => setNotif({...notif, email_notif: v})} accent="#a78bfa" />
                </SettingRow>
                <SettingRow label="SMS (urgences)" icon={<Phone size={14}/>} iconColor="#fb923c">
                  <Toggle checked={notif.sms} onChange={(v) => setNotif({...notif, sms: v})} accent="#fb923c" />
                </SettingRow>
              </SectionCard>
            </div>
          )}

          {/* ══ CONFIDENTIALITÉ ══ */}
          {activeSection === "confidentialite" && (
            <div>
              <div className="rounded-2xl border border-sky-500/15 p-4 flex gap-3 mb-4" style={{ background: "rgba(56,189,248,0.04)" }}>
                <Shield size={15} className="text-sky-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-400 leading-relaxed">KANDA PALU ne vend jamais vos données. Conformément au RGPD, vous contrôlez entièrement vos informations.</p>
              </div>
              <SectionCard title="Visibilité">
                <SettingRow label="Profil public" desc="Visible aux autres citoyens" icon={<Eye size={14}/>} iconColor="#38bdf8">
                  <Toggle checked={privacy.profil_public} onChange={(v) => setPrivacy({...privacy, profil_public: v})} />
                </SettingRow>
                <SettingRow label="Localisation approximative" desc="Améliore les alertes de zone" icon={<MapPin size={14}/>} iconColor="#f59e0b">
                  <Toggle checked={privacy.localisation} onChange={(v) => setPrivacy({...privacy, localisation: v})} accent="#f59e0b" />
                </SettingRow>
                <SettingRow label="Partage données anonymes" desc="Contribuer aux statistiques" icon={<Heart size={14}/>} iconColor="#34d399">
                  <Toggle checked={privacy.partage_donnees} onChange={(v) => setPrivacy({...privacy, partage_donnees: v})} accent="#34d399" />
                </SettingRow>
              </SectionCard>
            </div>
          )}

          {/* ══ SÉCURITÉ ══ */}
          {activeSection === "securite" && (
            <div>
              <SectionCard title="Authentification">
                <SettingRow label="Mot de passe" desc="Dernière modification il y a 3 mois" icon={<Key size={14}/>} iconColor="#38bdf8">
                  <button className="px-3 py-1.5 rounded-xl border border-sky-400/20 text-[11px] font-bold text-sky-400 hover:bg-sky-400/8 transition-all">Modifier</button>
                </SettingRow>
                <SettingRow label="Authentification à 2 facteurs" desc="Code SMS ou app d'authentification" icon={<Smartphone size={14}/>} iconColor="#a78bfa">
                  <Toggle checked={twoFA} onChange={setTwoFA} accent="#a78bfa" />
                </SettingRow>
                <SettingRow label="Biométrie" desc="Empreinte digitale ou reconnaissance faciale" icon={<Fingerprint size={14}/>} iconColor="#34d399">
                  <Toggle checked={biometrie} onChange={setBiometrie} accent="#34d399" />
                </SettingRow>
              </SectionCard>
              <SectionCard title="Sessions actives">
                <div className="py-2 space-y-3">
                  {sessions.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl border"
                      style={{ background: s.current ? "rgba(56,189,248,0.04)" : "rgba(255,255,255,0.02)", borderColor: s.current ? "rgba(56,189,248,0.15)" : "rgba(255,255,255,0.05)" }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: s.current ? "rgba(56,189,248,0.1)" : "rgba(255,255,255,0.04)", border: `1px solid ${s.current ? "rgba(56,189,248,0.2)" : "rgba(255,255,255,0.06)"}` }}>
                        <Monitor size={15} style={{ color: s.current ? "#38bdf8" : "#475569" }} />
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
              </SectionCard>
            </div>
          )}

          {/* ══ APPARENCE ══ */}
          {activeSection === "apparence" && (
            <div>
              <SectionCard title="Thème">
                <div className="py-4 grid grid-cols-3 gap-3">
                  {([["dark","Sombre",<Moon size={18}/>],["light","Clair",<Sun size={18}/>],["system","Système",<Monitor size={18}/>]] as const).map(([val, label, icon]) => (
                    <button key={val} onClick={() => setTheme(val)}
                      className={`flex flex-col items-center gap-2.5 py-4 rounded-2xl border-2 transition-all ${theme === val ? "border-sky-400/50 bg-sky-400/8 text-sky-400" : "border-white/6 bg-white/[0.02] text-slate-500 hover:border-white/12 hover:text-slate-300"}`}>
                      {icon}
                      <span className="text-xs font-bold">{label}</span>
                      {theme === val && <div className="w-1.5 h-1.5 rounded-full bg-sky-400" />}
                    </button>
                  ))}
                </div>
              </SectionCard>
              <SectionCard title="Couleur d'accent">
                <div className="py-4 flex items-center gap-3 flex-wrap">
                  {accentColors.map((color) => (
                    <button key={color} onClick={() => setCouleurAccent(color)}
                      className="relative w-9 h-9 rounded-xl transition-all hover:scale-110"
                      style={{ background: color, boxShadow: couleur_accent === color ? `0 0 0 2px rgba(255,255,255,0.2),0 0 12px ${color}60` : "none" }}>
                      {couleur_accent === color && <Check size={14} className="absolute inset-0 m-auto text-white" strokeWidth={3} />}
                    </button>
                  ))}
                </div>
              </SectionCard>
              <SectionCard title="Langue">
                <SettingRow label="Langue de l'interface" icon={<Languages size={14}/>} iconColor="#a78bfa">
                  <SelectOption value={langue} onChange={setLangue} accent="#a78bfa"
                    options={[{ value: "fr", label: "Français" },{ value: "en", label: "English" },{ value: "es", label: "Español" }]} />
                </SettingRow>
              </SectionCard>
            </div>
          )}

          {/* ══ MA ZONE ══ */}
          {activeSection === "zone" && (
            <div>
              <SectionCard title="District actuel">
                <div className="py-3 space-y-4">
                  <div>
                    <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-1.5">District / Quartier</label>
                    <div className="relative flex items-center rounded-xl border border-white/8 bg-white/[0.04] focus-within:border-sky-400/40 transition-all">
                      <MapPin size={14} className="ml-3.5 text-slate-600" />
                      <input type="text" value={district} onChange={(e) => setDistrict(e.target.value)}
                        className="flex-1 bg-transparent px-3 py-3 text-sm text-white placeholder-slate-700 focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black tracking-[0.14em] text-slate-500 uppercase mb-2">Rayon de surveillance</label>
                    <input type="range" min="1" max="20" value={rayon} onChange={(e) => setRayon(e.target.value)} className="w-full accent-sky-400" />
                    <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                      <span>1 km</span>
                      <span className="text-sky-400 font-bold">{rayon} km</span>
                      <span>20 km</span>
                    </div>
                  </div>
                </div>
              </SectionCard>
              <SectionCard title="Alertes de zone">
                <SettingRow label="Alertes automatiques" icon={<Bell size={14}/>} iconColor="#f59e0b">
                  <Toggle checked={alertes_zone} onChange={setAlertesZone} accent="#f59e0b" />
                </SettingRow>
              </SectionCard>
            </div>
          )}

          {/* ══ ACCESSIBILITÉ ══ */}
          {activeSection === "accessibilite" && (
            <div>
              <SectionCard title="Affichage">
                <SettingRow label="Contraste élevé" desc="Améliore la lisibilité" icon={<Eye size={14}/>} iconColor="#38bdf8">
                  <Toggle checked={contraste} onChange={setContraste} />
                </SettingRow>
                <SettingRow label="Réduire les animations" icon={<Activity size={14}/>} iconColor="#a78bfa">
                  <Toggle checked={!animations} onChange={(v) => setAnimations(!v)} accent="#a78bfa" />
                </SettingRow>
                <SettingRow label="Taille de la police" icon={<Globe size={14}/>} iconColor="#38bdf8">
                  <SelectOption value={taille_police} onChange={setTaillePolice}
                    options={[{ value: "petite", label: "Petite" },{ value: "normale", label: "Normale" },{ value: "grande", label: "Grande" }]} />
                </SettingRow>
              </SectionCard>
            </div>
          )}

          {/* ══ DONNÉES ══ */}
          {activeSection === "donnees" && (
            <div>
              <SectionCard title="Mes données">
                <SettingRow label="Télécharger mes données" desc="Export JSON/CSV" icon={<Download size={14}/>} iconColor="#38bdf8">
                  <button className="px-3 py-1.5 rounded-xl border border-sky-400/20 text-[11px] font-bold text-sky-400 hover:bg-sky-400/8 transition-all">Exporter</button>
                </SettingRow>
                <SettingRow label="Historique des signalements" desc="12 signalements" icon={<FileText size={14}/>} iconColor="#a78bfa">
                  <button className="px-3 py-1.5 rounded-xl border border-violet-400/20 text-[11px] font-bold text-violet-400 hover:bg-violet-400/8 transition-all">Voir tout</button>
                </SettingRow>
              </SectionCard>
              <SectionCard title="Légal">
                {[
                  { label: "Politique de confidentialité", icon: <Shield size={14}/>,   color: "#38bdf8" },
                  { label: "Conditions d'utilisation",     icon: <FileText size={14}/>, color: "#a78bfa" },
                  { label: "Mentions légales",             icon: <Info size={14}/>,     color: "#f59e0b" },
                ].map(({ label, icon, color }) => (
                  <SettingRow key={label} label={label} icon={icon} iconColor={color}>
                    <ExternalLink size={12} style={{ color }} />
                  </SettingRow>
                ))}
              </SectionCard>
              {/* Danger zone */}
              <div className="rounded-2xl border border-red-500/20 overflow-hidden mb-4" style={{ background: "rgba(239,68,68,0.03)" }}>
                <div className="px-5 py-4 border-b border-red-500/10 flex items-center gap-2">
                  <AlertTriangle size={14} className="text-red-400" />
                  <p className="text-xs font-black tracking-[0.16em] text-red-400 uppercase">Zone de danger</p>
                </div>
                <div className="px-5 py-1">
                  <SettingRow label="Supprimer mon compte" desc="Action irréversible" icon={<Trash2 size={14}/>} danger>
                    <button className="px-3 py-1.5 rounded-xl border border-red-400/30 text-[11px] font-bold text-red-400 hover:bg-red-400/8 transition-all">Supprimer</button>
                  </SettingRow>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <style>{`
        input[type=range] { -webkit-appearance:none; appearance:none; height:4px; border-radius:4px; background:rgba(255,255,255,0.08); outline:none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; background:#38bdf8; cursor:pointer; box-shadow:0 0 8px rgba(56,189,248,0.4); }
      `}</style>
    </div>
  );
}