import React from 'react';
import { PoliceUnitType } from '../types';

export const UnitIcon: React.FC<{ type: PoliceUnitType }> = ({ type }) => {
  switch (type) {
    case 'basic_pistol':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="20" cy="14" r="6" fill="#e6b89c" />
          <path d="M13 11 h14 l-1 -4 h-12 z" fill="#0f172a" />
          <rect x="13" y="21" width="14" height="18" rx="3" fill="#1d4ed8" />
          <rect x="24" y="22" width="14" height="5" rx="1" fill="#334155" />
          <rect x="24" y="26" width="4" height="6" fill="#1e293b" />
        </svg>
      );
    case 'shotgun_officer':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="18" cy="14" r="6" fill="#e6b89c" />
          <path d="M11 11 h14 l-1 -4 h-12 z" fill="#0f172a" />
          <rect x="11" y="21" width="14" height="18" rx="3" fill="#1e40af" />
          <rect x="17" y="24" width="24" height="4" rx="1" fill="#475569" />
          <rect x="26" y="27" width="8" height="3" fill="#78350f" />
        </svg>
      );
    case 'patrol_officer':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="18" cy="14" r="6" fill="#e6b89c" />
          <path d="M11 11 h14 l-1 -4 h-12 z" fill="#1e293b" />
          <rect x="11" y="21" width="14" height="18" rx="3" fill="#1e3a8a" />
          <rect x="16" y="23" width="26" height="4" rx="1" fill="#0f172a" />
          <rect x="25" y="27" width="3" height="7" fill="#334155" />
        </svg>
      );
    case 'heavy_gunner':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="18" cy="14" r="7" fill="#111827" />
          <rect x="18" y="12" width="7" height="4" rx="1" fill="#38bdf8" />
          <rect x="10" y="21" width="16" height="19" rx="3" fill="#1f2937" />
          <rect x="18" y="25" width="25" height="6" rx="1" fill="#475569" />
          <line x1="28" y1="26" x2="43" y2="26" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="28" y1="29" x2="43" y2="29" stroke="#94a3b8" strokeWidth="1.5" />
        </svg>
      );
    case 'grenade_launcher':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="18" cy="14" r="6" fill="#e6b89c" />
          <path d="M11 12 c0 -5 14 -5 14 0 z" fill="#1e293b" />
          <rect x="11" y="21" width="15" height="18" rx="3" fill="#1e40af" />
          <circle cx="28" cy="26" r="5" fill="#334155" />
          <rect x="30" y="23" width="12" height="5" rx="1" fill="#475569" />
        </svg>
      );
    case 'swat_sniper':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="17" cy="14" r="6" fill="#1e293b" />
          <rect x="18" y="12" width="6" height="3" fill="#fbbf24" />
          <rect x="10" y="21" width="14" height="18" rx="3" fill="#0f172a" />
          <rect x="14" y="24" width="30" height="3" rx="1" fill="#475569" />
          <rect x="22" y="20" width="9" height="3" rx="1" fill="#0284c7" />
        </svg>
      );
    case 'laser_cannon':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <path d="M12 40 L20 28 L28 40 Z" fill="#475569" />
          <rect x="12" y="18" width="18" height="12" rx="3" fill="#cbd5e1" />
          <rect x="26" y="20" width="14" height="8" rx="2" fill="#64748b" />
          <circle cx="40" cy="24" r="4" fill="#22d3ee" />
        </svg>
      );
    case 'riot_shield':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <rect x="13" y="8" width="22" height="32" rx="5" fill="#38bdf8" fillOpacity="0.6" stroke="#94a3b8" strokeWidth="3" />
          <rect x="17" y="14" width="14" height="5" rx="1" fill="#0f172a" />
          <line x1="16" y1="30" x2="32" y2="30" stroke="#bae6fd" strokeWidth="2" />
        </svg>
      );
    case 'bomb_squad':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <rect x="8" y="31" width="26" height="8" rx="4" fill="#18181b" />
          <rect x="11" y="23" width="20" height="9" rx="2" fill="#facc15" />
          <circle cx="15" cy="20" r="2.5" fill="#f97316" />
          <path d="M24 24 L31 14 L39 19" fill="none" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
          <path d="M38 17 L43 15 M38 21 L43 23" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'shovel_tool':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <line x1="12" y1="36" x2="30" y2="18" stroke="#fca5a5" strokeWidth="4" strokeLinecap="round" />
          <path d="M27 15 L36 10 L33 21 Z" fill="#fef2f2" stroke="#991b1b" strokeWidth="2" />
          <circle cx="12" cy="36" r="3.5" fill="none" stroke="#fecaca" strokeWidth="2.5" />
        </svg>
      );
    case 'taser_officer':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="19" cy="14" r="6" fill="#e6b89c" />
          <path d="M12 11 h14 l-1 -4 h-12 z" fill="#0e7490" />
          <rect x="12" y="21" width="14" height="18" rx="3" fill="#0f3f57" />
          <rect x="24" y="24" width="18" height="4" rx="1" fill="#1e293b" />
          <path d="M40 22 L35 28 L40 30 L34 38" stroke="#67e8f9" strokeWidth="2.5" fill="none" />
        </svg>
      );
    case 'cryo_enforcer':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="18" cy="14" r="6" fill="#e6b89c" />
          <path d="M11 11 h14 l-1 -4 h-12 z" fill="#1e3a5f" />
          <rect x="11" y="21" width="14" height="18" rx="3" fill="#dbeafe" />
          <circle cx="31" cy="25" r="6" fill="#bfdbfe" stroke="#0ea5e9" strokeWidth="2" />
          <path d="M31 17 v16 M23 25 h16 M25 19 l12 12 M37 19 l-12 12" stroke="#7dd3fc" strokeWidth="1.6" />
        </svg>
      );
    case 'recon_drone':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <rect x="18" y="20" width="14" height="8" rx="3" fill="#312546" />
          <circle cx="25" cy="24" r="2.5" fill="#a78bfa" />
          <path d="M10 14 h10 M30 14 h10 M10 34 h10 M30 34 h10" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <circle cx="8" cy="14" r="4" fill="none" stroke="#67e8f9" strokeWidth="2" />
          <circle cx="42" cy="14" r="4" fill="none" stroke="#67e8f9" strokeWidth="2" />
          <circle cx="8" cy="34" r="4" fill="none" stroke="#67e8f9" strokeWidth="2" />
          <circle cx="42" cy="34" r="4" fill="none" stroke="#67e8f9" strokeWidth="2" />
        </svg>
      );
    case 'railgun_marksman':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="16" cy="15" r="5.5" fill="#1e293b" />
          <rect x="10" y="21" width="14" height="18" rx="3" fill="#2a2440" />
          <rect x="22" y="23" width="24" height="3" rx="1" fill="#94a3b8" />
          <rect x="22" y="28" width="24" height="3" rx="1" fill="#94a3b8" />
          <rect x="30" y="24" width="8" height="6" rx="2" fill="#a78bfa" />
          <rect x="14" y="17" width="8" height="3" rx="1" fill="#c4b5fd" />
        </svg>
      );
    default:
      return null;
  }
};
