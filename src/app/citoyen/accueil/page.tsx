"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home, AlertTriangle, Heart, Activity, Settings, LogOut,
  MapPin, CheckCircle, Wind, Flower2, ClipboardList, Map,
  ChevronRight, Bell, TrendingUp, User, ChevronLeft, Menu,
} from "lucide-react";
// ✅ Import du store global
import { useUserStore, getInitials, getFullName } from "@/store/userStore";

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: { collapsed: boolean; setCollapsed: (v: boolean) => void; mobileOpen: boolean; setMobileOpen: (v: boolean) => void }) {
  const [active, setActive] = useState("accueil");
  // ✅ Lecture du profil depuis le store
  const { profile } = useUserStore();

  const links = [
    { id: "accueil",     href: "/citoyen/accueil",     label: "Accueil",     icon: Home },
    { id: "signalement", href: "/citoyen/signalement", label: "Signalement", icon: AlertTriangle },
    { id: "sante",       href: "/citoyen/sante",       label: "Santé",       icon: Heart },
    { id: "statut",      href: "/citoyen/statut",      label: "Statut",      icon: Activity },
    { id: "parametres",  href: "/citoyen/parametres",  label: "Paramètres",  icon: Settings },
  ];

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-50 flex flex-col transition-all duration-300 ease-in-out ${collapsed ? "w-20" : "w-64"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      style={{ background: "linear-gradient(175deg,#0f1f35 0%,#1a3a5c 55%,#0d2840 100%)", boxShadow: "4px 0 32px rgba(0,0,0,0.22)" }}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-5 pt-7 pb-6 border-b border-white/10 ${collapsed ? "justify-center px-0" : ""}`}>
        <div className="w-9 h-9 rounded-xl bg-[#1a6eb5] flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-900/40">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3 7v10l9 5 9-5V7L12 2z" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M12 12l9-5M12 12v10M12 12L3 7" stroke="white" strokeWidth="1.5"/>
          </svg>
        </div>
        {!collapsed && (
          <div>
            <p className="text-white font-black tracking-[0.15em] text-sm uppercase leading-none">KANDA PALU</p>
            <p className="text-blue-300/60 text-[10px] tracking-widest uppercase mt-0.5">Espace Citoyen</p>
          </div>
        )}
      </div>

      {/* ✅ User pill — nom lu depuis le store */}
      {!collapsed && (
        <div className="mx-4 mt-5 mb-2 flex items-center gap-3 bg-white/5 rounded-2xl px-3 py-2.5 border border-white/10">
          {/* Avatar ou initiales */}
          {profile.avatar ? (
            <img src={profile.avatar} alt="avatar"
              className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-white/20" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-300 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-[11px] font-black">{getInitials(profile)}</span>
            </div>
          )}
          <div className="overflow-hidden">
            {/* ✅ Nom complet mis à jour automatiquement */}
            <p className="text-white text-xs font-semibold truncate">{getFullName(profile)}</p>
            <p className="text-blue-300/60 text-[10px] truncate">{profile.location}</p>
          </div>
          <div className="ml-auto w-2 h-2 rounded-full bg-green-400 flex-shrink-0 shadow-sm shadow-green-400" />
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 pt-4 space-y-1 overflow-y-auto">
        {links.map(({ id, href, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <Link key={id} href={href} onClick={() => { setActive(id); if (window.innerWidth < 1024) setMobileOpen(false); }}
              className={`group flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 relative ${collapsed ? "justify-center" : ""} ${isActive ? "bg-[#1a6eb5] text-white shadow-lg shadow-blue-900/30" : "text-blue-200/60 hover:text-white hover:bg-white/8"}`}>
              {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-cyan-400 rounded-r-full" />}
              <Icon size={18} className={`flex-shrink-0 ${isActive ? "text-white" : "text-blue-300/70 group-hover:text-white"}`} />
              {!collapsed && <span className="text-sm font-medium tracking-wide">{label}</span>}
              {collapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#1a2e4a] text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap shadow-xl border border-white/10 transition-opacity">
                  {label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse */}
      <button onClick={() => setCollapsed(!collapsed)}
        className={`mx-3 mb-2 flex items-center gap-2 px-3 py-2.5 rounded-xl text-blue-300/50 hover:text-white hover:bg-white/8 transition text-xs font-medium ${collapsed ? "justify-center" : ""}`}>
        <ChevronLeft size={16} className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`} />
        {!collapsed && <span>Réduire</span>}
      </button>

      {/* ✅ Logout fonctionnel — nettoie le store et redirige */}
      <div className="px-3 pb-6 border-t border-white/10 pt-3">
        <Link
          href="/citoyen/deconnexion"
          onClick={() => {
            // Pré-nettoyage au clic pour éviter que les données persistent
            if (typeof window !== "undefined") {
              localStorage.removeItem("kanda-palu-user");
              localStorage.removeItem("kanda-palu-signalements");
            }
          }}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-300 hover:bg-red-500/10 transition text-sm font-medium ${collapsed ? "justify-center" : ""}`}
        >
          <LogOut size={17} className="flex-shrink-0" />
          {!collapsed && <span>Déconnexion</span>}
        </Link>
      </div>
    </aside>
  );
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function CitoyenHome() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // ✅ Lecture du profil depuis le store
  const { profile } = useUserStore();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const trending = ["#SaisonGrippe2024","#AlimentationSaine","#SensibilisationSanteMentale","#VaccinsVoyage","#YogaCommunautaire"];

  return (
    <div className="min-h-screen bg-[#f0f5fb] flex flex-col lg:flex-row">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />
      {mobileMenuOpen && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />}

      <main className={`flex-1 w-full transition-all duration-300 ease-in-out overflow-y-auto ml-0 ${collapsed ? "lg:ml-[80px]" : "lg:ml-[256px]"}`}>
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-[#0f1f35]">Tableau de bord citoyen</h1>
            <p className="text-xs text-gray-400">Mis à jour aujourd&apos;hui à 08h42</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition border border-gray-100"
            >
              <Menu size={17} className="text-gray-600" />
            </button>
            <button className="relative p-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition border border-gray-100">
              <Bell size={17} className="text-gray-500" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#1a6eb5] rounded-full" />
            </button>
            {/* ✅ Avatar dans le top bar */}
            {profile.avatar ? (
              <img src={profile.avatar} alt="avatar"
                className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-300 flex items-center justify-center">
                <span className="text-white text-[11px] font-black">{getInitials(profile)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="px-4 py-4 sm:px-6 sm:py-6 space-y-5 max-w-3xl">
          {/* ✅ Greeting avec prénom mis à jour */}
          <div>
            <p className="text-[#1a6eb5] font-semibold text-lg">Bonjour, {profile.prenom} 👋</p>
            <p className="text-gray-500 text-sm mt-0.5">Voici les dernières informations de santé publique pour votre région.</p>
            <div className="flex items-center gap-1.5 mt-2 text-sm text-gray-600 bg-white rounded-xl px-3 py-2 shadow-sm border border-gray-100 w-fit">
              <MapPin size={14} className="text-[#1a6eb5]" />
              {/* ✅ Localisation depuis le store */}
              <span className="font-medium">{profile.location}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: "Signalements",    value: "12", color: "from-blue-500 to-blue-600",       icon: ClipboardList },
              { label: "Alertes actives", value: "0",  color: "from-green-400 to-emerald-500",   icon: CheckCircle   },
              { label: "Cliniques proches",value: "7", color: "from-cyan-400 to-blue-400",       icon: Map           },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} className={`bg-gradient-to-br ${color} rounded-2xl p-4 text-white shadow-md`}>
                <Icon size={18} className="opacity-80 mb-2" />
                <p className="text-2xl font-black leading-none">{value}</p>
                <p className="text-[11px] opacity-70 mt-1 leading-tight">{label}</p>
              </div>
            ))}
          </div>

          {/* Statut local */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-green-50 flex items-center justify-center">
                <CheckCircle size={22} className="text-green-500" />
              </div>
              <div>
                <p className="text-[10px] font-black tracking-[0.15em] text-gray-400 uppercase">Statut Local</p>
                <p className="text-sm font-bold text-gray-800">Santé communautaire : Sûre</p>
              </div>
              <div className="ml-auto flex items-center gap-1.5 bg-green-50 border border-green-100 rounded-full px-3 py-1">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[11px] font-semibold text-green-600">En ligne</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed mb-4">
              Les taux de transmission restent faibles dans votre région. Aucune urgence de santé publique active n&apos;est signalée aujourd&apos;hui.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="border border-gray-100 rounded-xl px-4 py-3 bg-gray-50/50">
                <div className="flex items-center gap-1.5 mb-1">
                  <Wind size={13} className="text-blue-400" />
                  <p className="text-[11px] text-gray-400 font-medium">Qualité de l&apos;air</p>
                </div>
                <p className="text-sm font-bold text-green-500">Bonne</p>
                <p className="text-[10px] text-gray-400">Qualité de l&apos;air</p>
              </div>
              <div className="border border-gray-100 rounded-xl px-4 py-3 bg-gray-50/50">
                <div className="flex items-center gap-1.5 mb-1">
                  <Flower2 size={13} className="text-yellow-400" />
                  <p className="text-[11px] text-gray-400 font-medium">Taux de pollen</p>
                </div>
                <p className="text-sm font-bold text-yellow-500">Modéré</p>
                <p className="text-[10px] text-gray-400">Arbres/Graminées</p>
              </div>
            </div>
          </div>

          {/* CTA Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl p-5 text-white relative overflow-hidden" style={{ background: "linear-gradient(135deg,#0f1f35 0%,#1a3a5c 100%)" }}>
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/5 -translate-y-8 translate-x-8" />
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-3 border border-white/10">
                <ClipboardList size={19} className="text-cyan-300" />
              </div>
              <p className="font-bold text-base mb-1">Signaler des symptômes</p>
              <p className="text-sm text-white/60 leading-relaxed mb-4">Aidez-nous à suivre les tendances de santé locales.</p>
              <Link href="/citoyen/signalement" className="inline-flex items-center gap-1.5 text-xs font-black tracking-widest uppercase text-cyan-300 hover:text-white transition">
                COMMENCER <ChevronRight size={14} />
              </Link>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-blue-50 -translate-y-6 translate-x-6" />
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3 border border-blue-100">
                <Map size={19} className="text-[#1a6eb5]" />
              </div>
              <p className="font-bold text-gray-800 text-base mb-1">Trouver une clinique</p>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">Localisez les sites de vaccination et centres de d&eacute;pistage.</p>
              <Link href="/citoyen/carte" className="inline-flex items-center justify-center w-full border-2 border-[#1a2e4a] text-[#1a2e4a] text-xs font-black tracking-widest uppercase rounded-xl py-2.5 hover:bg-[#1a2e4a] hover:text-white transition">
                RECHERCHER SUR LA CARTE
              </Link>
            </div>
          </div>

          {/* Articles */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-gray-700">Actualités locales</p>
              <Link href="/citoyen/sante" className="text-xs text-[#1a6eb5] font-semibold hover:underline">Voir tout</Link>
            </div>
            <div className="space-y-3">
              {[
                { tag: "Statut Local", title: "Spring Allergy Guide",  desc: "How to manage symptoms during the peak pollen season...",        img: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400&q=80", tagColor: "text-[#1a6eb5] bg-blue-50"   },
                { tag: "Update",       title: "Water Quality Report",  desc: "The annual municipal water safety audit results are now public...",img: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=400&q=80", tagColor: "text-emerald-600 bg-emerald-50" },
              ].map((a) => (
                <div key={a.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col sm:flex-row">
                  <img src={a.img} alt={a.title} className="w-full h-32 sm:w-28 sm:h-28 object-cover flex-shrink-0" />
                  <div className="p-4 flex flex-col justify-center">
                    <span className={`text-[10px] font-black tracking-widests uppercase px-2 py-0.5 rounded-full w-fit mb-1.5 ${a.tagColor}`}>{a.tag}</span>
                    <p className="font-bold text-gray-800 text-sm leading-snug">{a.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{a.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trending */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={15} className="text-[#1a6eb5]" />
              <p className="text-sm font-bold text-gray-700">Sujets Tendances</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {trending.map((tag) => (
                <span key={tag} className="bg-white border border-gray-200 rounded-full px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-[#1a2e4a] hover:text-white hover:border-[#1a2e4a] transition cursor-pointer shadow-sm">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}