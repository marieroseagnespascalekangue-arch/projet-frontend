// src/components/medical/NotificationBell.tsx
"use client";
import { useState, useEffect, useRef } from "react";
import { Bell, X, CheckCircle, Clock, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMedicalStore } from "@/store/medicalStore";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const { notifications, markAllRead, markRead, dismissNotification, unreadCount } = useMedicalStore();
  const count = unreadCount();

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl border border-white/8 text-slate-500 hover:text-white hover:bg-white/5 transition-all"
        aria-label="Notifications">
        <Bell size={15} />
        {count > 0 && (
          <span
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[9px] font-black text-white border border-slate-900"
            style={{ background: "#ef4444", animation: "pulse 2s ease-in-out infinite" }}>
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className="absolute right-0 top-full mt-2 z-[999] rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
          style={{
            background: "rgba(5,12,25,0.98)",
            backdropFilter: "blur(28px)",
            width: 350,
            boxShadow: "0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)",
            animation: "notifIn .2s cubic-bezier(.22,1,.36,1)",
          }}>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/8">
            <div className="flex items-center gap-2">
              <Bell size={14} className="text-emerald-400" />
              <p className="text-sm font-black text-white">Notifications</p>
              {count > 0 && (
                <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full text-white"
                  style={{ background: "#ef4444" }}>
                  {count} non lue{count > 1 ? "s" : ""}
                </span>
              )}
            </div>
            {count > 0 && (
              <button
                onClick={markAllRead}
                className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1">
                <CheckCircle size={11} /> Tout lire
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[340px] overflow-y-auto divide-y divide-white/4">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-center">
                <div className="w-12 h-12 rounded-2xl border border-white/8 flex items-center justify-center mb-3">
                  <CheckCircle size={20} className="text-emerald-400" />
                </div>
                <p className="text-sm font-bold text-white">Tout est à jour !</p>
                <p className="text-xs text-slate-600 mt-1">Aucune notification en attente.</p>
              </div>
            ) : notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`group flex items-start gap-3 px-4 py-3.5 transition-all cursor-pointer hover:bg-white/[0.03] ${!n.read ? "bg-white/[0.02]" : ""}`}>

                {/* Colored dot */}
                <div className="flex-shrink-0 mt-1.5">
                  {!n.read
                    ? <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: n.color }} />
                    : <div className="w-2 h-2 rounded-full bg-white/10" />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-bold leading-snug mb-0.5 ${n.read ? "text-slate-400" : "text-white"}`}>
                    {n.titre}
                  </p>
                  <p className="text-[11px] text-slate-600 truncate">{n.desc}</p>
                  <p className="text-[10px] mt-1 flex items-center gap-1"
                    style={{ color: n.color + "aa" }}>
                    <Clock size={9} />{n.time}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col items-end gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  {n.page && (
                    <Link href={n.page} onClick={() => setOpen(false)}
                      className="p-1 rounded-lg hover:bg-white/8 text-slate-600 hover:text-sky-400 transition-all">
                      <ExternalLink size={11} />
                    </Link>
                  )}
                  <button
                    onClick={e => { e.stopPropagation(); dismissNotification(n.id); }}
                    className="p-1 rounded-lg hover:bg-white/8 text-slate-700 hover:text-red-400 transition-all">
                    <X size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-white/8 flex items-center justify-between">
            <p className="text-[10px] text-slate-700">
              {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
            </p>
            <Link
              href="/medical/parametres"
              onClick={() => setOpen(false)}
              className="text-[11px] font-bold text-sky-400 hover:text-sky-300 transition-colors flex items-center gap-1">
              Paramètres notifs →
            </Link>
          </div>
        </div>
      )}

      <style>{`
        @keyframes notifIn {
          from { opacity:0; transform:scale(0.95) translateY(-8px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}