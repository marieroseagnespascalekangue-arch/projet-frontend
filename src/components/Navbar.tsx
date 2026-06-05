"use client";

import React from 'react';
import { Home, AlertTriangle, Heart, Activity, Settings, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const router = useRouter();

  const navItems = [
    { icon: <Home size={20} />, label: 'Accueil', path: '/citoyen/accueil' },
    { icon: <AlertTriangle size={20} />, label: 'Signalement', path: '/citoyen/signalement' },
    { icon: <Heart size={20} />, label: 'Santé', path: '/citoyen/sante' },
    { icon: <Activity size={20} />, label: 'Statut', path: '/citoyen/statut' },
    { icon: <Settings size={20} />, label: 'Paramètre', path: '/citoyen/parametres' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-3 flex justify-around items-center z-50">
      {navItems.map((item, index) => (
        <button
          key={index}
          onClick={() => router.push(item.path)}
          className="flex flex-col items-center gap-1 text-slate-400 hover:text-[#00337C] transition-colors"
        >
          {item.icon}
          <span className="text-[9px] font-bold uppercase tracking-tighter">{item.label}</span>
        </button>
      ))}
      
      {/* Bouton Déconnexion avec un style légèrement différent */}
      <button
        onClick={() => router.push('/')}
        className="flex flex-col items-center gap-1 text-red-400 hover:text-red-600 transition-colors"
      >
        <LogOut size={20} />
        <span className="text-[9px] font-bold uppercase tracking-tighter">Quitter</span>
      </button>
    </nav>
  );
}