"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut, Shield, CheckCircle, User, Clock,
  AlertTriangle, Stethoscope, Lock,
} from "lucide-react";

// ─── PARTICULES FIXES (pas de Math.random → pas d'hydration mismatch) ─────────
const PARTICLES = [
  { id: 0,  x: 8.4,  delay: 0.5,  size: 3.2 },
  { id: 1,  x: 17.1, delay: 1.8,  size: 4.1 },
  { id: 2,  x: 29.6, delay: 0.3,  size: 2.8 },
  { id: 3,  x: 38.3, delay: 2.7,  size: 5.0 },
  { id: 4,  x: 47.9, delay: 1.2,  size: 3.6 },
  { id: 5,  x: 56.4, delay: 3.1,  size: 4.4 },
  { id: 6,  x: 65.2, delay: 0.9,  size: 2.6 },
  { id: 7,  x: 74.8, delay: 2.3,  size: 5.2 },
  { id: 8,  x: 83.5, delay: 1.6,  size: 3.8 },
  { id: 9,  x: 92.1, delay: 3.4,  size: 4.7 },
  { id: 10, x: 13.7, delay: 2.0,  size: 2.9 },
  { id: 11, x: 22.5, delay: 0.7,  size: 4.3 },
  { id: 12, x: 43.8, delay: 3.6,  size: 3.1 },
  { id: 13, x: 61.3, delay: 1.4,  size: 5.5 },
  { id: 14, x: 78.6, delay: 0.2,  size: 2.7 },
  { id: 15, x: 87.2, delay: 2.8,  size: 4.0 },
];

function Particle({ x, delay, size }: { x: number; delay: number; size: number }) {
  return (
    <div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: `${x}%`,
        bottom: "-10px",
        width: `${size}px`,
        height: `${size}px`,
        background: "rgba(52,211,153,0.35)",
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
      <circle cx="45" cy="45" r={r} fill="none"
        stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
      <circle cx="45" cy="45" r={r} fill="none"
        stroke="url(#medRingGrad)" strokeWidth="3"
        strokeDasharray={`${progress} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1s linear" }} />
      <defs>
        <linearGradient id="medRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function MedicalDeconnexionPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<"confirm" | "loading" | "done">("confirm");
  const [countdown, setCountdown] = useState(5);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  // ✅ Countdown → redirection vers / (page de connexion)
  useEffect(() => {
    if (phase !== "done") return;
    if (countdown <= 0) {
      router.push("/");
      return;
    }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown, router]);

  // ✅ Nettoyage complet de tous les stores KANDA PALU
  const handleLogout = async () => {
    setPhase("loading");
    await new Promise(r => setTimeout(r, 1800));
    if (typeof window !== "undefined") {
      localStorage.removeItem("kanda-palu-medical");
      localStorage.removeItem("kanda-palu-signalements");
      localStorage.removeItem("kanda-palu-user");
      // Nettoyer cookies si présents
      document.cookie = "medical_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    }
    setPhase("done");
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        background: "linear-gradient(160deg,#020b18 0%,#050f1e 50%,#020b18 100%)",
        fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif",
      }}>

      {/* Ambient glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full opacity-[0.08] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#34d399,transparent 70%)", animationDuration: "8s" }} />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-[0.06] blur-3xl animate-pulse"
          style={{ background: "radial-gradient(circle,#0ea5e9,transparent 70%)", animationDuration: "10s", animationDelay: "3s" }} />
        <div className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "128px",
          }} />
      </div>

      {/* Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {mounted && PARTICLES.map(p => (
          <Particle key={p.id} x={p.x} delay={p.delay} size={p.size} />
        ))}
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-md mx-4">

        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-xl shadow-emerald-900/40 mb-3">
            <Shield size={26} className="text-white" />
          </div>
          <p className="text-white font-black text-base tracking-[0.2em] uppercase">KANDA PALU</p>
          <p className="text-emerald-400/60 text-[11px] tracking-widest uppercase mt-0.5">Espace Médical</p>
        </div>

        {/* Main card */}
        <div className="rounded-3xl border border-white/8 overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.03)",
            backdropFilter: "blur(24px)",
            boxShadow: "0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
          }}>

          {/* ── PHASE : CONFIRM ── */}
          {phase === "confirm" && (
            <>
              {/* Header */}
              <div className="px-8 pt-8 pb-6 border-b border-white/6 text-center">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center relative"
                  style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  <LogOut size={28} className="text-red-400" />
                  {/* Pulse ring */}
                  <div className="absolute inset-0 rounded-2xl animate-ping opacity-20"
                    style={{ background: "rgba(239,68,68,0.3)", animationDuration: "2s" }} />
                </div>
                <h1 className="text-xl font-black text-white mb-1">Déconnexion</h1>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Vous allez quitter l'espace médical KANDA PALU.
                </p>
              </div>

              {/* Info box */}
              <div className="px-8 py-5">
                <div className="rounded-2xl border border-amber-400/15 p-4 mb-5 flex gap-3"
                  style={{ background: "rgba(245,158,11,0.04)" }}>
                  <AlertTriangle size={15} className="text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Vous serez redirigé vers la page de connexion. Les alertes et notifications actives continueront à être traitées par le système.
                  </p>
                </div>

                {/* Session info */}
                <div className="space-y-2 mb-6">
                  {[
                    { icon: <Stethoscope size={13}/>, label: "Compte médecin",  value: "Dr. Marie Nguesso",     color: "#34d399" },
                    { icon: <Clock size={13}/>,        label: "Session active", value: "Depuis 2h 14min",        color: "#38bdf8" },
                    { icon: <Lock size={13}/>,         label: "Sécurité",      value: "Données chiffrées",       color: "#a78bfa" },
                  ].map(({ icon, label, value, color }) => (
                    <div key={label} className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-white/5"
                      style={{ background: "rgba(255,255,255,0.025)" }}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                        <span style={{ color }}>{icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{label}</p>
                        <p className="text-xs font-semibold text-slate-300 mt-0.5">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Buttons */}
                <div className="space-y-3">
                  <button onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-sm text-white transition-all hover:scale-[1.01] active:scale-[0.98]"
                    style={{
                      background: "linear-gradient(135deg,#ef4444,#dc2626)",
                      boxShadow: "0 8px 24px rgba(239,68,68,0.3)",
                    }}>
                    <LogOut size={15} /> Confirmer la déconnexion
                  </button>
                  <Link href="/medical/dashboard"
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-all hover:scale-[1.01] border border-white/10 text-slate-300 hover:text-white hover:bg-white/5">
                    ← Retour au tableau de bord
                  </Link>
                </div>
              </div>
            </>
          )}

          {/* ── PHASE : LOADING ── */}
          {phase === "loading" && (
            <div className="px-8 py-16 flex flex-col items-center gap-5 text-center">
              {/* Spinner */}
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 rounded-full border-2 border-white/5" />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-emerald-400 animate-spin" />
                <div className="absolute inset-3 rounded-full border-2 border-transparent border-t-sky-400 animate-spin"
                  style={{ animationDuration: "0.8s", animationDirection: "reverse" }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Shield size={20} className="text-emerald-400" />
                </div>
              </div>
              <div>
                <p className="text-white font-bold text-base mb-1">Déconnexion en cours…</p>
                <p className="text-slate-500 text-sm">Fermeture sécurisée de la session médicale</p>
              </div>
              {/* Steps */}
              <div className="w-full space-y-2">
                {[
                  "Sauvegarde des données en cours",
                  "Fermeture de la session sécurisée",
                  "Nettoyage du cache local",
                ].map((step, i) => (
                  <div key={step} className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-white/5"
                    style={{ background: "rgba(52,211,153,0.04)" }}>
                    <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ border: "1.5px solid rgba(52,211,153,0.3)" }}>
                      <div className="w-2 h-2 rounded-full border border-white/20 border-t-emerald-400 animate-spin"
                        style={{ animationDuration: `${0.6 + i * 0.2}s` }} />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PHASE : DONE ── */}
          {phase === "done" && (
            <>
              <div className="px-8 pt-8 pb-2 text-center">
                {/* Success icon */}
                <div className="relative w-20 h-20 mx-auto mb-5">
                  <CountdownRing seconds={countdown} total={5} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,#34d399,#059669)" }}>
                      <CheckCircle size={22} className="text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                </div>

                <h2 className="text-xl font-black text-white mb-1">Déconnexion réussie</h2>
                <p className="text-slate-500 text-sm mb-2">
                  Votre session médicale a été fermée en toute sécurité.
                </p>
                <div className="flex items-center justify-center gap-2 text-emerald-400 text-sm font-bold mb-6">
                  <Clock size={13} />
                  Redirection dans <span className="text-white tabular-nums">{countdown}</span> seconde{countdown !== 1 ? "s" : ""}…
                </div>
              </div>

              <div className="px-8 pb-8 space-y-3">
                {/* ✅ Bouton vers la page de connexion (/) */}
                <Link href="/"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-sm text-white transition-all hover:scale-[1.01] active:scale-[0.98]"
                  style={{
                    background: "linear-gradient(135deg,#34d399,#0ea5e9)",
                    boxShadow: "0 8px 24px rgba(52,211,153,0.3)",
                  }}>
                  <User size={15} /> Se connecter
                </Link>

                {/* Sécurité info */}
                <div className="flex items-center gap-2 justify-center pt-2">
                  <Lock size={11} className="text-slate-700" />
                  <p className="text-[11px] text-slate-700">Session fermée · Données locales effacées</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-slate-700 mt-6">
          KANDA PALU · Plateforme de surveillance épidémiologique · Accès sécurisé
        </p>
      </div>

      <style>{`
        @keyframes floatUp {
          0%   { opacity: 0; transform: translateY(0) scale(0.8); }
          10%  { opacity: 1; }
          90%  { opacity: 0.6; }
          100% { opacity: 0; transform: translateY(-100vh) scale(1.1); }
        }
      `}</style>
    </div>
  );
}