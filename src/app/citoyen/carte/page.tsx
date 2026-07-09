"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Home, ArrowLeft, MapPin, Search, X, Navigation,
  Phone, Clock, Star, ChevronRight, Filter,
  Hospital, Pill, Activity, Cross, CheckCircle,
  AlertTriangle, Info, Locate, ZoomIn, ZoomOut,
  ExternalLink, Heart, Shield,
} from "lucide-react";

// ─── DONNÉES RÉELLES — Cliniques & Hôpitaux de Douala ─────────────────────────
const etablissements = [
  // ── BONANJO ──
  { id: 1,  nom: "Hôpital Général de Douala",          quartier: "Bonanjo",      type: "hopital",   lat: 4.0483, lng: 9.6984, tel: "+237 233 422 222", urgences: true,  ouvert: true,  horaires: "24h/24",      note: 4.2, distance: null, specialites: ["Urgences","Chirurgie","Médecine générale","Maternité"], palu: true,  lits: 380 },
  { id: 2,  nom: "Clinique Bonanjo",                    quartier: "Bonanjo",      type: "clinique",  lat: 4.0501, lng: 9.7012, tel: "+237 233 423 100", urgences: false, ouvert: true,  horaires: "07h-20h",     note: 4.5, distance: null, specialites: ["Médecine générale","Pédiatrie","Radiologie"],          palu: true,  lits: 45  },
  { id: 3,  nom: "Pharmacie de Bonanjo",                quartier: "Bonanjo",      type: "pharmacie", lat: 4.0495, lng: 9.7001, tel: "+237 233 421 050", urgences: false, ouvert: true,  horaires: "08h-22h",     note: 4.4, distance: null, specialites: ["Test Palu rapide","Médicaments"],                      palu: true,  lits: null},
  // ── AKWA ──
  { id: 4,  nom: "Centre Médical d'Akwa",               quartier: "Akwa",         type: "clinique",  lat: 4.0541, lng: 9.7076, tel: "+237 233 428 900", urgences: true,  ouvert: true,  horaires: "24h/24",      note: 4.3, distance: null, specialites: ["Urgences","Médecine interne","Cardiologie"],           palu: true,  lits: 80  },
  { id: 5,  nom: "Polyclinique d'Akwa",                 quartier: "Akwa",         type: "clinique",  lat: 4.0558, lng: 9.7088, tel: "+237 233 426 700", urgences: false, ouvert: true,  horaires: "07h30-19h",   note: 4.6, distance: null, specialites: ["Gynécologie","Pédiatrie","Dermatologie"],              palu: false, lits: 60  },
  { id: 6,  nom: "Pharmacie Centrale Akwa",             quartier: "Akwa",         type: "pharmacie", lat: 4.0530, lng: 9.7060, tel: "+237 233 425 400", urgences: false, ouvert: true,  horaires: "08h-21h",     note: 4.5, distance: null, specialites: ["Test Palu","Vaccins","Médicaments"],                   palu: true,  lits: null},
  // ── BALI ──
  { id: 7,  nom: "Hôpital de District de Bali",         quartier: "Bali",         type: "hopital",   lat: 4.0612, lng: 9.6921, tel: "+237 233 401 180", urgences: true,  ouvert: true,  horaires: "24h/24",      note: 3.9, distance: null, specialites: ["Urgences","Médecine générale","Maternité","Chirurgie"], palu: true,  lits: 150 },
  { id: 8,  nom: "Centre de Santé Bali",                quartier: "Bali",         type: "centre",    lat: 4.0628, lng: 9.6905, tel: "+237 233 402 210", urgences: false, ouvert: true,  horaires: "07h-17h",     note: 4.1, distance: null, specialites: ["Dépistage","Vaccination","Consultations"],             palu: true,  lits: 20  },
  // ── DEIDO ──
  { id: 9,  nom: "Centre Médical de Deido",             quartier: "Deido",        type: "clinique",  lat: 4.0678, lng: 9.7145, tel: "+237 233 440 300", urgences: false, ouvert: true,  horaires: "07h-19h",     note: 4.4, distance: null, specialites: ["Médecine générale","Pédiatrie","Maternité"],           palu: true,  lits: 35  },
  { id: 10, nom: "Pharmacie du Marché Deido",           quartier: "Deido",        type: "pharmacie", lat: 4.0692, lng: 9.7160, tel: "+237 233 441 220", urgences: false, ouvert: true,  horaires: "08h-20h",     note: 4.2, distance: null, specialites: ["Médicaments","Test Palu"],                             palu: true,  lits: null},
  // ── NDOKOTI ──
  { id: 11, nom: "Clinique du Peuple Ndokoti",          quartier: "Ndokoti",      type: "clinique",  lat: 4.0450, lng: 9.7340, tel: "+237 233 502 100", urgences: true,  ouvert: true,  horaires: "24h/24",      note: 4.0, distance: null, specialites: ["Urgences","Chirurgie","Cardiologie"],                  palu: false, lits: 90  },
  { id: 12, nom: "Centre de Santé Ndokoti",             quartier: "Ndokoti",      type: "centre",    lat: 4.0462, lng: 9.7358, tel: "+237 233 503 400", urgences: false, ouvert: true,  horaires: "07h-17h",     note: 3.8, distance: null, specialites: ["Vaccination","Dépistage paludisme","CPN"],             palu: true,  lits: 15  },
  // ── MAKEPE ──
  { id: 13, nom: "Clinique La Grâce Makepe",            quartier: "Makepe",       type: "clinique",  lat: 4.0380, lng: 9.7420, tel: "+237 699 800 100", urgences: false, ouvert: true,  horaires: "07h-20h",     note: 4.7, distance: null, specialites: ["Gynécologie","Pédiatrie","Médecine interne"],          palu: true,  lits: 55  },
  { id: 14, nom: "Pharmacie Makepe Missoke",            quartier: "Makepe",       type: "pharmacie", lat: 4.0395, lng: 9.7435, tel: "+237 699 810 200", urgences: false, ouvert: true,  horaires: "08h-22h",     note: 4.5, distance: null, specialites: ["Test Palu","Médicaments"],                             palu: true,  lits: null},
  // ── LOGPOM ──
  { id: 15, nom: "Centre Médical Logpom",               quartier: "Logpom",       type: "centre",    lat: 4.0298, lng: 9.7512, tel: "+237 699 820 300", urgences: false, ouvert: false, horaires: "08h-17h",     note: 3.7, distance: null, specialites: ["Dépistage","Consultations générales"],                palu: true,  lits: 10  },
  // ── KOTTO ──
  { id: 16, nom: "Hôpital de District de Bonassama",    quartier: "Bonassama",    type: "hopital",   lat: 4.0720, lng: 9.6820, tel: "+237 233 390 100", urgences: true,  ouvert: true,  horaires: "24h/24",      note: 3.8, distance: null, specialites: ["Urgences","Médecine générale","Maternité"],            palu: true,  lits: 120 },
  // ── NEW BELL ──
  { id: 17, nom: "Centre de Santé New Bell",            quartier: "New Bell",     type: "centre",    lat: 4.0580, lng: 9.6990, tel: "+237 233 410 500", urgences: false, ouvert: true,  horaires: "07h-17h",     note: 3.6, distance: null, specialites: ["CPN","Vaccination","Consultations"],                  palu: true,  lits: 25  },
  { id: 18, nom: "Clinique Saint-Joseph",               quartier: "New Bell",     type: "clinique",  lat: 4.0595, lng: 9.7005, tel: "+237 233 412 800", urgences: false, ouvert: true,  horaires: "07h-19h",     note: 4.3, distance: null, specialites: ["Pédiatrie","Médecine générale","Radiologie"],          palu: true,  lits: 40  },
  // ── BEPANDA ──
  { id: 19, nom: "Centre Médical de Bepanda",           quartier: "Bepanda",      type: "centre",    lat: 4.0650, lng: 9.7200, tel: "+237 699 900 400", urgences: false, ouvert: true,  horaires: "07h30-17h30", note: 3.9, distance: null, specialites: ["Dépistage","Vaccinations","Consultations"],           palu: true,  lits: 18  },
  // ── CITE DES PALMIERS ──
  { id: 20, nom: "Polyclinique Cité des Palmiers",      quartier: "Cité des Palmiers", type: "clinique", lat: 4.0320, lng: 9.7280, tel: "+237 699 880 500", urgences: true, ouvert: true, horaires: "24h/24",   note: 4.6, distance: null, specialites: ["Urgences","Chirurgie","Cardiologie","Neurologie"],     palu: false, lits: 110 },
];

const quartiers = ["Tous", "Bonanjo", "Akwa", "Bali", "Deido", "Ndokoti", "Makepe", "New Bell", "Bepanda", "Logpom", "Bonassama", "Cité des Palmiers"];
const types = [
  { id: "tous",     label: "Tous",        color: "#38bdf8" },
  { id: "hopital",  label: "Hôpitaux",    color: "#ef4444" },
  { id: "clinique", label: "Cliniques",   color: "#a78bfa" },
  { id: "centre",   label: "Centres",     color: "#34d399" },
  { id: "pharmacie",label: "Pharmacies",  color: "#f59e0b" },
];

const typeConfig: Record<string, { color: string; bg: string; icon: React.ReactNode; label: string }> = {
  hopital:  { color: "#ef4444", bg: "rgba(239,68,68,0.12)",  icon: <Hospital size={14}/>,  label: "Hôpital"   },
  clinique: { color: "#a78bfa", bg: "rgba(167,139,250,0.12)",icon: <Heart size={14}/>,     label: "Clinique"  },
  centre:   { color: "#34d399", bg: "rgba(52,211,153,0.12)", icon: <Cross size={14}/>,     label: "Centre"    },
  pharmacie:{ color: "#f59e0b", bg: "rgba(245,158,11,0.12)", icon: <Pill size={14}/>,      label: "Pharmacie" },
};

// ─── CALCUL DISTANCE ─────────────────────────────────────────────────────────
function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// ─── CARTE LEAFLET (lazy-loaded) ─────────────────────────────────────────────
function LeafletMap({ etablissements, selected, onSelect, userPos }: {
  etablissements: typeof etablissements;
  selected: number | null;
  onSelect: (id: number) => void;
  userPos: [number, number] | null;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;

    const init = async () => {
      const mod = await import("leaflet");
      const L = (mod && (mod as any).default) ? (mod as any).default : mod;

      // Fix icônes Leaflet
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (!mapRef.current || mapInstance.current || cancelled) return;

      // If a previous Leaflet map somehow remains attached to the container (HMR/StrictMode), try to remove it
      if ((mapRef.current as any)._leaflet_id) {
        try {
          // If there is a map instance stored, remove it
          if (mapInstance.current) {
            mapInstance.current.remove();
            mapInstance.current = null;
          } else {
            // Otherwise attempt to create a temporary map and remove it to clear the container
            const tmp = L.map(mapRef.current as HTMLElement);
            tmp.remove();
          }
        } catch (e) {
          // ignore
        }
      }

      const map = L.map(mapRef.current as HTMLElement, {
        center: [4.0511, 9.7085],
        zoom: 13,
        zoomControl: false,
      });

      // Fond de carte OpenStreetMap
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      mapInstance.current = map;

      // Marqueurs établissements
      etablissements.forEach((etab) => {
        const cfg = typeConfig[etab.type];
        const iconHtml = `
          <div style="
            width:32px;height:32px;border-radius:50% 50% 50% 0;
            transform:rotate(-45deg);
            background:${cfg.color};
            border:3px solid white;
            box-shadow:0 2px 12px ${cfg.color}60;
            display:flex;align-items:center;justify-content:center;
          ">
            <div style="transform:rotate(45deg);color:white;font-size:13px;">
              ${etab.type === "hopital" ? "🏥" : etab.type === "clinique" ? "💊" : etab.type === "pharmacie" ? "💉" : "🏨"}
            </div>
          </div>
        `;
        const icon = L.divIcon({ html: iconHtml, className: "", iconSize: [32, 32], iconAnchor: [16, 32] });
        const marker = L.marker([etab.lat, etab.lng], { icon })
          .addTo(map)
          .on("click", () => onSelect(etab.id));
        markersRef.current.push({ id: etab.id, marker });
      });
    };

    init();

    // Charger le CSS Leaflet
    if (!document.querySelector("#leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    return () => {
      cancelled = true;
      if (mapInstance.current) {
        try { mapInstance.current.remove(); } catch (e) { /* ignore */ }
        mapInstance.current = null;
      }
      // cleanup markers array
      markersRef.current = [];
    };
  }, []);

  // Marqueur position utilisateur
  useEffect(() => {
    if (!userPos || !mapInstance.current) return;
    import("leaflet").then((L) => {
      const map = mapInstance.current;
      const userIcon = L.divIcon({
        html: `<div style="width:16px;height:16px;border-radius:50%;background:#38bdf8;border:3px solid white;box-shadow:0 0 0 4px rgba(56,189,248,0.3);"></div>`,
        className: "",
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      L.marker(userPos, { icon: userIcon }).addTo(map);
      map.setView(userPos, 14, { animate: true });
    });
  }, [userPos]);

  // Zoom sur l'établissement sélectionné
  useEffect(() => {
    if (selected === null || !mapInstance.current) return;
    const etab = etablissements.find(e => e.id === selected);
    if (!etab) return;
    mapInstance.current.setView([etab.lat, etab.lng], 16, { animate: true });
  }, [selected]);

  return <div ref={mapRef} className="w-full h-full" style={{ zIndex: 1 }} />;
}

// ─── CARD ÉTABLISSEMENT ───────────────────────────────────────────────────────
function EtabCard({ etab, selected, onClick }: { etab: typeof etablissements[0]; selected: boolean; onClick: () => void }) {
  const cfg = typeConfig[etab.type];
  return (
    <button onClick={onClick}
      className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${selected ? "border-sky-400/40 shadow-lg shadow-sky-400/10" : "border-white/6 hover:border-white/12"}`}
      style={{ background: selected ? "rgba(56,189,248,0.06)" : "rgba(255,255,255,0.025)" }}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: cfg.bg, border: `1px solid ${cfg.color}30` }}>
          <span style={{ color: cfg.color }}>{cfg.icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="text-sm font-bold text-white leading-snug">{etab.nom}</p>
            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full flex-shrink-0 ${etab.ouvert ? "text-emerald-400 bg-emerald-400/10 border border-emerald-400/20" : "text-red-400 bg-red-400/10 border border-red-400/20"}`}>
              {etab.ouvert ? "OUVERT" : "FERMÉ"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-[10px] font-semibold" style={{ color: cfg.color }}>{cfg.label}</span>
            <span className="text-slate-700 text-[10px]">·</span>
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <MapPin size={9} />{etab.quartier}
            </div>
            {etab.distance !== null && (
              <>
                <span className="text-slate-700 text-[10px]">·</span>
                <span className="text-[10px] text-sky-400 font-bold">{etab.distance!.toFixed(1)} km</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Star size={10} className="text-yellow-400 fill-yellow-400" />
              <span className="text-[10px] font-bold text-slate-400">{etab.note}</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <Clock size={9} />{etab.horaires}
            </div>
            {etab.urgences && (
              <span className="text-[9px] font-black text-red-400 bg-red-400/10 border border-red-400/20 rounded-full px-1.5 py-0.5">URGENCES</span>
            )}
            {etab.palu && (
              <span className="text-[9px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-1.5 py-0.5">PALU ✓</span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

// ─── DETAIL PANEL ─────────────────────────────────────────────────────────────
function DetailPanel({ etab, onClose }: { etab: typeof etablissements[0]; onClose: () => void }) {
  const cfg = typeConfig[etab.type];
  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 rounded-t-3xl border-t border-white/10 p-5"
      style={{ background: "rgba(5,15,30,0.97)", backdropFilter: "blur(24px)", maxHeight: "70%", overflowY: "auto" }}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: cfg.bg, border: `1px solid ${cfg.color}30` }}>
            <span style={{ color: cfg.color, fontSize: 22 }}>{cfg.icon}</span>
          </div>
          <div>
            <p className="text-base font-black text-white leading-tight">{etab.nom}</p>
            <p className="text-xs font-semibold mt-0.5" style={{ color: cfg.color }}>{cfg.label} · {etab.quartier}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-xl border border-white/10 text-slate-500 hover:text-white hover:bg-white/8 transition-all">
          <X size={15} />
        </button>
      </div>

      {/* Status badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${etab.ouvert ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" : "text-red-400 bg-red-400/10 border-red-400/20"}`}>
          {etab.ouvert ? "● OUVERT" : "● FERMÉ"}
        </span>
        {etab.urgences && <span className="text-[10px] font-black text-red-400 bg-red-400/10 border border-red-400/20 rounded-full px-2.5 py-1">🚨 URGENCES 24h/24</span>}
        {etab.palu && <span className="text-[10px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-2.5 py-1">✓ Test Paludisme</span>}
        {etab.lits && <span className="text-[10px] font-black text-sky-400 bg-sky-400/10 border border-sky-400/20 rounded-full px-2.5 py-1">{etab.lits} lits</span>}
      </div>

      {/* Infos grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          { icon: <Clock size={13}/>,  color: "#38bdf8", label: "Horaires",  value: etab.horaires      },
          { icon: <Star size={13}/>,   color: "#facc15", label: "Note",      value: `${etab.note}/5`   },
          { icon: <MapPin size={13}/>, color: "#a78bfa", label: "Quartier",  value: etab.quartier      },
          { icon: <Phone size={13}/>,  color: "#34d399", label: "Téléphone", value: etab.tel           },
        ].map(({ icon, color, label, value }) => (
          <div key={label} className="rounded-xl p-3 border border-white/5" style={{ background: "rgba(255,255,255,0.03)" }}>
            <div className="flex items-center gap-1.5 mb-1">
              <span style={{ color }}>{icon}</span>
              <p className="text-[9px] font-black tracking-widest text-slate-600 uppercase">{label}</p>
            </div>
            <p className="text-xs font-bold text-slate-200">{value}</p>
          </div>
        ))}
      </div>

      {/* Spécialités */}
      <div className="mb-4">
        <p className="text-[9px] font-black tracking-widests text-slate-600 uppercase mb-2">Spécialités & Services</p>
        <div className="flex flex-wrap gap-1.5">
          {etab.specialites.map(s => (
            <span key={s} className="text-[10px] font-semibold px-2.5 py-1 rounded-full border border-white/8 text-slate-400"
              style={{ background: "rgba(255,255,255,0.03)" }}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3">
        <a href={`tel:${etab.tel}`}
          className="flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{ background: "linear-gradient(135deg,#34d399,#0ea5e9)", boxShadow: "0 4px 16px rgba(52,211,153,0.25)" }}>
          <Phone size={15} /> Appeler
        </a>
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${etab.lat},${etab.lng}`} target="_blank" rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold border border-white/10 text-slate-300 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all">
          <Navigation size={15} /> Itinéraire
        </a>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function CartePage() {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState("tous");
  const [selectedQuartier, setSelectedQuartier] = useState("Tous");
  const [selected, setSelected] = useState<number | null>(null);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [onlyPalu, setOnlyPalu] = useState(false);
  const [onlyUrgences, setOnlyUrgences] = useState(false);
  const [onlyOuvert, setOnlyOuvert] = useState(false);
  const [viewMode, setViewMode] = useState<"split" | "list" | "map">("split");

  useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);

  // Géolocalisation
  const locate = useCallback(() => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
      },
      () => {
        // Fallback : centre de Douala
        setUserPos([4.0511, 9.7085]);
        setLocating(false);
      },
      { timeout: 8000 }
    );
  }, []);

  // Calcul des distances et filtrage
  const filtered = etablissements
    .map(e => ({
      ...e,
      distance: userPos ? haversine(userPos[0], userPos[1], e.lat, e.lng) : null,
    }))
    .filter(e => {
      const matchQ = !query || e.nom.toLowerCase().includes(query.toLowerCase()) || e.quartier.toLowerCase().includes(query.toLowerCase());
      const matchT = selectedType === "tous" || e.type === selectedType;
      const matchQrt = selectedQuartier === "Tous" || e.quartier === selectedQuartier;
      const matchPalu = !onlyPalu || e.palu;
      const matchUrg = !onlyUrgences || e.urgences;
      const matchOuvert = !onlyOuvert || e.ouvert;
      return matchQ && matchT && matchQrt && matchPalu && matchUrg && matchOuvert;
    })
    .sort((a, b) => {
      if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
      return b.note - a.note;
    });

  const selectedEtab = filtered.find(e => e.id === selected) ?? null;

  return (
    <div className="h-screen flex flex-col"
      style={{ background: "linear-gradient(160deg,#020b18 0%,#050f1e 40%,#040d1a 100%)", fontFamily: "'DM Sans','Segoe UI',system-ui,sans-serif" }}>

      {/* HEADER */}
      <header className="flex-shrink-0 border-b border-white/6 z-30"
        style={{ background: "rgba(2,11,24,0.95)", backdropFilter: "blur(20px)" }}>
        <div className="px-4 h-14 flex items-center gap-3">
          <Link href="/citoyen/accueil"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all group text-xs font-bold flex-shrink-0">
            <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
            Accueil
          </Link>
          <div className="w-px h-4 bg-white/10 flex-shrink-0" />
          {/* Search */}
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="text" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Rechercher une clinique, un quartier…"
              className="w-full bg-white/5 border border-white/8 focus:border-sky-400/40 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-all" />
            {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-300"><X size={13}/></button>}
          </div>
          {/* Localiser */}
          <button onClick={locate} disabled={locating}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all flex-shrink-0 ${userPos ? "border-sky-400/30 text-sky-400 bg-sky-400/8" : "border-white/10 text-slate-400 hover:text-white hover:bg-white/5"}`}>
            <Locate size={13} className={locating ? "animate-spin" : ""} />
            <span className="hidden sm:block">{locating ? "…" : userPos ? "Localisé" : "Me localiser"}</span>
          </button>
          {/* Filtres */}
          <button onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all flex-shrink-0 ${showFilters ? "border-sky-400/30 text-sky-400 bg-sky-400/8" : "border-white/10 text-slate-400 hover:text-white hover:bg-white/5"}`}>
            <Filter size={13} />
            <span className="hidden sm:block">Filtres</span>
            {(onlyPalu || onlyUrgences || onlyOuvert || selectedType !== "tous" || selectedQuartier !== "Tous") && (
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            )}
          </button>
        </div>

        {/* Filter bar */}
        {showFilters && (
          <div className="px-4 pb-3 space-y-2.5 border-t border-white/5 pt-3">
            {/* Type */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-[10px] font-black tracking-widest text-slate-600 uppercase flex-shrink-0">Type</span>
              {types.map(({ id, label, color }) => (
                <button key={id} onClick={() => setSelectedType(id)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${selectedType === id ? "text-white shadow-md" : "border border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}
                  style={selectedType === id ? { background: color, boxShadow: `0 2px 12px ${color}40` } : {}}>
                  {label}
                </button>
              ))}
            </div>
            {/* Quartier */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-[10px] font-black tracking-widests text-slate-600 uppercase flex-shrink-0">Zone</span>
              {quartiers.map(q => (
                <button key={q} onClick={() => setSelectedQuartier(q)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${selectedQuartier === q ? "bg-sky-500 text-white shadow-md" : "border border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}>
                  {q}
                </button>
              ))}
            </div>
            {/* Toggles */}
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { label: "Paludisme ✓", value: onlyPalu,    setter: setOnlyPalu,     color: "#34d399" },
                { label: "Urgences",    value: onlyUrgences, setter: setOnlyUrgences, color: "#ef4444" },
                { label: "Ouvert",      value: onlyOuvert,   setter: setOnlyOuvert,   color: "#38bdf8" },
              ].map(({ label, value, setter, color }) => (
                <button key={label} onClick={() => setter(!value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${value ? "text-white" : "border-white/8 text-slate-500 hover:text-slate-300 bg-white/[0.02]"}`}
                  style={value ? { background: color, borderColor: color, boxShadow: `0 2px 8px ${color}40` } : {}}>
                  {value && <Check size={10} className="text-white" />}
                  {label}
                </button>
              ))}
              <span className="text-[11px] font-bold text-slate-500 ml-auto">{filtered.length} résultat{filtered.length !== 1 ? "s" : ""}</span>
            </div>
          </div>
        )}

        {/* View mode */}
        <div className="px-4 pb-2 flex items-center gap-2">
          {(["split","list","map"] as const).map(mode => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${viewMode === mode ? "bg-white/10 text-white" : "text-slate-600 hover:text-slate-300"}`}>
              {mode === "split" ? "⊞ Split" : mode === "list" ? "☰ Liste" : "⬛ Carte"}
            </button>
          ))}
          {userPos && (
            <span className="ml-auto text-[10px] font-bold text-sky-400 flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              Position active
            </span>
          )}
        </div>
      </header>

      {/* BODY */}
      <div className="flex-1 flex overflow-hidden relative"
        style={{ opacity: mounted ? 1 : 0, transition: "opacity .4s ease" }}>

        {/* LISTE */}
        {(viewMode === "split" || viewMode === "list") && (
          <div className={`${viewMode === "split" ? "w-80 flex-shrink-0" : "w-full"} flex flex-col border-r border-white/6 overflow-hidden`}
            style={{ background: "rgba(2,11,24,0.8)" }}>
            {/* Header liste */}
            <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between flex-shrink-0">
              <p className="text-[10px] font-black tracking-widests text-slate-500 uppercase">
                {filtered.length} établissement{filtered.length !== 1 ? "s" : ""}
                {userPos ? " · triés par distance" : " · triés par note"}
              </p>
              {!userPos && (
                <button onClick={locate} className="text-[10px] font-bold text-sky-400 hover:text-sky-300 transition-colors flex items-center gap-1">
                  <Locate size={10} /> Trier par distance
                </button>
              )}
            </div>

            {/* Liste scrollable */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-12 h-12 rounded-2xl border border-white/8 flex items-center justify-center mb-3">
                    <Search size={18} className="text-slate-600" />
                  </div>
                  <p className="text-sm font-bold text-white mb-1">Aucun résultat</p>
                  <p className="text-xs text-slate-600">Modifiez vos filtres</p>
                </div>
              ) : filtered.map(etab => (
                <EtabCard key={etab.id} etab={etab} selected={selected === etab.id} onClick={() => setSelected(selected === etab.id ? null : etab.id)} />
              ))}
            </div>
          </div>
        )}

        {/* CARTE */}
        {(viewMode === "split" || viewMode === "map") && (
          <div className="flex-1 relative overflow-hidden">
            {/* Légende */}
            <div className="absolute top-3 right-3 z-10 rounded-2xl border border-white/10 p-3 space-y-1.5"
              style={{ background: "rgba(2,11,24,0.9)", backdropFilter: "blur(12px)" }}>
              {Object.entries(typeConfig).map(([key, cfg]) => (
                <div key={key} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: cfg.color }} />
                  <span className="text-[10px] font-semibold text-slate-400">{cfg.label}</span>
                </div>
              ))}
              {userPos && (
                <div className="flex items-center gap-2 border-t border-white/8 pt-1.5 mt-0.5">
                  <div className="w-3 h-3 rounded-full border-2 border-sky-400 flex-shrink-0" style={{ background: "rgba(56,189,248,0.3)" }} />
                  <span className="text-[10px] font-semibold text-sky-400">Vous</span>
                </div>
              )}
            </div>

            {/* Stats overlay */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
              {[
                { value: etablissements.filter(e => e.urgences).length, label: "Urgences", color: "#ef4444" },
                { value: etablissements.filter(e => e.palu).length,     label: "Test Palu", color: "#34d399" },
              ].map(({ value, label, color }) => (
                <div key={label} className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10"
                  style={{ background: "rgba(2,11,24,0.9)", backdropFilter: "blur(12px)" }}>
                  <span className="text-sm font-black" style={{ color }}>{value}</span>
                  <span className="text-[10px] font-semibold text-slate-500">{label}</span>
                </div>
              ))}
            </div>

            {/* Carte Leaflet */}
            <LeafletMap
              etablissements={filtered}
              selected={selected}
              onSelect={(id) => setSelected(selected === id ? null : id)}
              userPos={userPos}
            />

            {/* Panel détail */}
            {selectedEtab && (
              <DetailPanel etab={selectedEtab} onClose={() => setSelected(null)} />
            )}

            {/* Bouton centrer */}
            {userPos && (
              <button onClick={() => setSelected(null)}
                className="absolute bottom-4 right-4 z-10 p-3 rounded-2xl border border-white/10 text-sky-400 hover:bg-sky-400/8 transition-all shadow-xl"
                style={{ background: "rgba(2,11,24,0.9)", backdropFilter: "blur(12px)" }}>
                <Locate size={18} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}