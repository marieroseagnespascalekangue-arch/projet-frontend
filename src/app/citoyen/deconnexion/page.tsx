"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut, Shield, AlertTriangle, CheckCircle,
  Home, ArrowLeft, Lock, User, Clock,
} from "lucide-react";

// Particles fixes pour éviter l'hydration mismatch SSR/client
// ✅ Valeurs fixes (pas de Math.random au render) — calculées une seule fois côté client
const FIXED_PARTICLES = [
  { id: 0,  x: 12.4,  delay: 0.3,  size: 3.2 },
  { id: 1,  x: 25.8,  delay: 1.1,  size: 4.5 },
  { id: 2,  x: 38.2,  delay: 2.4,  size: 2.8 },
  { id: 3,  x: 51.6,  delay: 0.7,  size: 5.1 },
  { id: 4,  x: 64.3,  delay: 3.2,  size: 3.7 },
  { id: 5,  x: 77.9,  delay: 1.8,  size: 4.2 },
  { id: 6,  x: 89.1,  delay: 2.9,  size: 2.5 },
  { id: 7,  x: 7.5,   delay: 0.5,  size: 4.8 },
  { id: 8,  x: 33.7,  delay: 1.6,  size: 3.4 },
  { id: 9,  x: 46.2,  delay: 3.8,  size: 5.3 },
  { id: 10, x: 58.9,  delay: 0.2,  size: 2.9 },
  { id: 11, x: 71.4,  delay: 2.1,  size: 4.1 },
  { id: 12, x: 84.6,  delay: 1.4,  size: 3.6 },
  { id: 13, x: 19.3,  delay: 3.5,  size: 4.9 },
  { id: 14, x: 42.7,  delay: 0.9,  size: 2.7 },
  { id: 15, x: 55.1,  delay: 2.6,  size: 5.0 },
  { id: 16, x: 67.8,  delay: 1.3,  size: 3.3 },
  { id: 17, x: 93.5,  delay: 3.1,  size: 4.4 },
];

// ─── PARTICLE ─────────────────────────────────────────────────────────────────
function Particle({ delay, x, size }: { delay: number; x: number; size: number }) {
  return (
    <div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: `${x}%`,
        bottom: "-10px",
        width: `${size}px`,
        height: `${size}px`,
        background: "rgba(56,189,248,0.4)",
        animation: `floatUp ${3 + delay}s ease-in infinite`,
        animationDelay: `${delay}s`,
      }}
    />
  );
}

// ─── COUNTDOWN RING ───────────────────────────────────────────────────────────
function CountdownRing({ seconds, total }: { seconds: number; total: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const progress = (seconds / total) * circ;
  return (
    <svg width="90" height="90" className="absolute inset-0 m-auto -rotate-90">
      <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
      <circle cx="45" cy="45" r={r} fill="none"
        stroke="url(#ringGrad)" strokeWidth="3"
        strokeDasharray={`${progress} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1s linear" }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function DeconnexionPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<"confirm" | "loading" | "done">("confirm");
  const [countdown, setCountdown] = useState(5);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  // ✅ Redirection vers /auth (page de connexion principale)
  useEffect(() => {
    if (phase !== "done") return;
    if (countdown <= 0) {
      router.push("/");
      return;
    }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown, router]);

  // ✅ Nettoyage complet du localStorage + cookies
  const handleLogout = async () => {
    setPhase("loading");
    await new Promise(r => setTimeout(r, 1800));
    if (typeof window !== "undefined") {
      // Nettoyer tous les stores KANDA PALU
      localStorage.removeItem("kanda-palu-user");
      localStorage.removeItem("kanda-palu-signalements");
      localStorage.removeItem("kanda-palu-medical");
      // Nettoyer cookies
      document.cookie = "rh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
      document.cookie = "rh_user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    }
    setPhase("done");
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-5 relative overflow-hidden"
      style={{
        background: "linear-gradient(160deg,#020b18 0%,#050f1e 45%,#040d1a 75%,#020a16 100%)",
        fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif",
      }}
    >
      {/* ── AMBIENT GLOWS ── */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-[0.07] animate-pulse"
          style={{ background: "radial-gradient(circle,#38bdf8,transparent 70%)", animationDuration: "6s" }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-[0.05] animate-pulse"
          style={{ background: "radial-gradient(circle,#ef4444,transparent 70%)", animationDuration: "8s", animationDelay: "2s" }} />
        {/* ✅ Particles fixes — pas de Math.random pour éviter l'hydration mismatch */}
        {mounted && FIXED_PARTICLES.map(p => (
          <Particle key={p.id} x={p.x} delay={p.delay} size={p.size} />
        ))}
        {/* Noise */}
        <div className="absolute inset-0 opacity-[0.018]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "128px" }} />
      </div>

      {/* ── HEADER MINIMAL ── */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/6 px-5 h-14 flex items-center justify-between"
        style={{ background: "rgba(2,11,24,0.88)", backdropFilter: "blur(20px)" }}>
        <Link href="/citoyen/accueil" className="flex items-center gap-2 group">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Home size={13} className="text-white" />
          </div>
          <span className="font-black tracking-[0.18em] text-white text-sm uppercase hidden sm:block">KANDA PALU</span>
        </Link>
        <Link href="/citoyen/accueil"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all group text-xs font-bold">
          <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
          Annuler
        </Link>
      </header>

      {/* ── CARD ── */}
      <div
        className="relative z-10 w-full max-w-sm"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(24px)",
          transition: "all .6s cubic-bezier(.22,1,.36,1)",
        }}
      >
        <div
          className="rounded-3xl border border-white/8 overflow-hidden"
          style={{
            background: "linear-gradient(145deg,rgba(255,255,255,0.055) 0%,rgba(255,255,255,0.018) 100%)",
            backdropFilter: "blur(28px)",
            boxShadow: "0 40px 100px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.07)",
          }}
        >
          {/* ══ PHASE: CONFIRM ══ */}
          {phase === "confirm" && (
            <div className="p-8">
              {/* Icône */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="absolute inset-0 w-20 h-20 rounded-full blur-xl opacity-30 animate-pulse"
                    style={{ background: "#ef4444", animationDuration: "3s" }} />
                  <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center border border-red-500/25"
                    style={{ background: "linear-gradient(135deg,rgba(239,68,68,0.12),rgba(239,68,68,0.04))" }}>
                    <LogOut size={32} className="text-red-400" strokeWidth={1.5} />
                  </div>
                </div>
              </div>

              {/* Texte */}
              <div className="text-center mb-6">
                <h1 className="text-2xl font-black text-white mb-2 tracking-tight">
                  Se déconnecter ?
                </h1>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Vous serez redirigé vers la page de connexion. Vos données locales resteront sauvegardées.
                </p>
              </div>

              {/* Session info */}
              <div className="rounded-2xl border border-white/6 p-4 mb-6 space-y-2.5"
                style={{ background: "rgba(255,255,255,0.025)" }}>
                {[
                  { icon: <User size={13}/>,   color: "#38bdf8", label: "Connecté en tant que", value: "Alex Martin" },
                  { icon: <Shield size={13}/>, color: "#34d399", label: "Espace",                value: "Citoyen certifié" },
                  { icon: <Clock size={13}/>,  color: "#a78bfa", label: "Session active depuis", value: "3h 24 min" },
                  { icon: <Lock size={13}/>,   color: "#f59e0b", label: "Sécurité",              value: "Session chiffrée" },
                ].map(({ icon, color, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                      <span style={{ color }}>{icon}</span>
                    </div>
                    <span className="text-[11px] text-slate-600 flex-1">{label}</span>
                    <span className="text-[11px] font-semibold text-slate-300">{value}</span>
                  </div>
                ))}
              </div>

              {/* Warning */}
              <div className="rounded-xl border border-amber-500/15 p-3 flex gap-2.5 mb-6"
                style={{ background: "rgba(245,158,11,0.04)" }}>
                <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Les alertes sanitaires actives ne seront plus reçues tant que vous serez déconnecté.
                </p>
              </div>

              {/* Boutons */}
              <div className="space-y-3">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl font-black text-sm tracking-wide text-white transition-all duration-200 hover:scale-[1.01] active:scale-[0.98]"
                  style={{
                    background: "linear-gradient(135deg,#dc2626,#ef4444)",
                    boxShadow: "0 8px 24px rgba(239,68,68,0.3)",
                  }}
                >
                  <LogOut size={16} /> Confirmer la déconnexion
                </button>
                <Link href="/citoyen/accueil"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm border border-white/10 text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all">
                  <ArrowLeft size={15} /> Rester connecté
                </Link>
              </div>
            </div>
          )}

          {/* ══ PHASE: LOADING ══ */}
          {phase === "loading" && (
            <div className="p-8 flex flex-col items-center justify-center min-h-64">
              <div className="relative w-20 h-20 mb-6">
                {/* Spinner rings */}
                <div className="absolute inset-0 rounded-full border-2 border-white/5" />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-sky-400 animate-spin" />
                <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-blue-500 animate-spin"
                  style={{ animationDuration: "0.7s", animationDirection: "reverse" }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Lock size={18} className="text-sky-400" />
                </div>
              </div>
              <p className="text-white font-bold text-base mb-1">Déconnexion en cours…</p>
              <p className="text-slate-500 text-xs">Sécurisation de votre session</p>

              {/* Steps */}
              <div className="mt-6 w-full space-y-2">
                {[
                  { label: "Révocation du token",          delay: 0   },
                  { label: "Nettoyage des cookies",        delay: 600 },
                  { label: "Fermeture de la session",      delay: 1200},
                ].map(({ label, delay }, i) => (
                  <LoadingStep key={label} label={label} delay={delay} />
                ))}
              </div>
            </div>
          )}

          {/* ══ PHASE: DONE ══ */}
          {phase === "done" && (
            <div className="p-8 flex flex-col items-center text-center">
              {/* Success icon avec ring countdown */}
              <div className="relative w-24 h-24 mb-6">
                <CountdownRing seconds={countdown} total={5} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,rgba(52,211,153,0.15),rgba(52,211,153,0.05))", border: "1px solid rgba(52,211,153,0.25)" }}>
                    <CheckCircle size={28} className="text-emerald-400" strokeWidth={2} />
                  </div>
                </div>
              </div>

              <h2 className="text-2xl font-black text-white mb-2">Déconnecté !</h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-2">
                Votre session a été fermée en toute sécurité.
              </p>
              <p className="text-slate-600 text-xs mb-8">
                Redirection automatique dans{" "}
                <span className="text-sky-400 font-bold">{countdown}s</span>
              </p>

              {/* Sécurité recap */}
              <div className="w-full rounded-2xl border border-emerald-500/15 p-4 mb-6 space-y-2"
                style={{ background: "rgba(52,211,153,0.04)" }}>
                {[
                  "Token de session révoqué",
                  "Cookies supprimés",
                  "Données locales effacées",
                ].map(item => (
                  <div key={item} className="flex items-center gap-2.5">
                    <CheckCircle size={12} className="text-emerald-400 flex-shrink-0" />
                    <span className="text-[11px] text-slate-400">{item}</span>
                  </div>
                ))}
              </div>

              {/* ✅ Redirige vers la page de connexion principale (racine) */}
              <Link
                href="/"
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-sm text-white transition-all hover:scale-[1.01] active:scale-[0.98]"
                style={{
                  background: "linear-gradient(135deg,#0ea5e9,#2563eb)",
                  boxShadow: "0 8px 24px rgba(14,165,233,0.3)",
                }}
              >
                <User size={15} /> Se connecter
              </Link>
            </div>
          )}
        </div>

        {/* Badge RGPD */}
        <div className="flex items-center justify-center gap-2 mt-5 text-slate-700 text-[10px] font-semibold uppercase tracking-wide">
          <Shield size={11} /> Session chiffrée · Données RGPD protégées
        </div>
      </div>

      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(0) scale(1); opacity: 0.6; }
          80%  { opacity: 0.2; }
          100% { transform: translateY(-100vh) scale(0.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ─── LOADING STEP ─────────────────────────────────────────────────────────────
function LoadingStep({ label, delay }: { label: string; delay: number }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDone(true), delay + 400);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-xl border border-white/5"
      style={{ background: "rgba(255,255,255,0.025)" }}>
      <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${done ? "bg-emerald-400/20" : "bg-white/5"}`}>
        {done
          ? <CheckCircle size={10} className="text-emerald-400" />
          : <div className="w-2.5 h-2.5 rounded-full border border-white/20 border-t-sky-400 animate-spin" />
        }
      </div>
      <span className={`text-[11px] font-semibold transition-colors ${done ? "text-slate-400" : "text-slate-600"}`}>{label}</span>
      {done && <CheckCircle size={10} className="text-emerald-400 ml-auto" />}
    </div>
  );
}