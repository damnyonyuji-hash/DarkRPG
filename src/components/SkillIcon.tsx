import { EquipSlot, SkillDef } from '../game/types';

export function SkillIconSvg({ icon, color }: { icon: SkillDef['icon']; color: string }) {
  switch (icon) {
    case 'bolt':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l3.2 6.8L22 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" fill={color} fillOpacity="0.22" />
          <circle cx="12" cy="12" r="2.2" fill={color} />
        </svg>
      );
    case 'frost':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" />
          <path d="M12 5l-2-2M12 5l2-2M12 19l-2 2M12 19l2 2" strokeWidth="1.7" />
        </svg>
      );
    case 'lance_ice':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20l13-13M13 7l7-3-3 7-4-4zM6 12l4-4M12 18l4-4" />
        </svg>
      );
    case 'blizzard':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M4 8h11a3 3 0 1 0-3-3M2 13h16a3 3 0 1 1-3 3M6 18h4M15 6h2M8 4h2" />
          <circle cx="6" cy="20" r="1.2" fill={color} />
          <circle cx="13" cy="21" r="1.2" fill={color} />
          <circle cx="19" cy="19" r="1.2" fill={color} />
        </svg>
      );
    case 'nova_arcane':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" />
        </svg>
      );
    case 'chain':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L4 12h6l-1 10 9-11h-6z" fill={color} fillOpacity="0.22" />
          <path d="M17 4l3 2M18 9l3 1" strokeWidth="1.7" />
        </svg>
      );
    case 'meteor':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="15" r="5" fill={color} fillOpacity="0.25" />
          <path d="M13 11l8-8M11 8l6-5M16 13l5-5" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12,2 20,6.5 20,17.5 12,22 4,17.5 4,6.5" fill={color} fillOpacity="0.18" />
          <circle cx="12" cy="12" r="3.2" />
        </svg>
      );
    case 'slash':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20L19 5M14 4h6v6" />
          <path d="M7 13l4 4M4 17c4-1 9-4 13-9" strokeOpacity="0.6" />
        </svg>
      );
    case 'bash':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.3">
          <path d="M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7l7-4z" fill={color} fillOpacity="0.2" />
          <path d="M9 12h6M12 9v6" />
        </svg>
      );
    case 'whirl':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M5 12a7 7 0 0 1 12.5-4.2" />
          <path d="M19 12a7 7 0 0 1-12.5 4.2" />
          <path d="M15.5 4.5l2.5 3.5-3.8.5M8.5 19.5L6 16l3.8-.5" />
          <circle cx="12" cy="12" r="1.8" fill={color} />
        </svg>
      );
    case 'slam':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round">
          <path d="M12 4v10M6 10l6 6 6-6M3 20h18" />
        </svg>
      );
    case 'blade_wave':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M5 4c7 4 7 12 0 16M11 3c9 5 9 13 0 18" />
        </svg>
      );
    case 'leap':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 18C6 7 14 4 19 14" />
          <path d="M15 12l4 3-5 2M3 20h18" />
        </svg>
      );
    case 'divine_leap':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v14M7 8h10" />
          <path d="M4 19c2-2 5-3 8-3s6 1 8 3" fill={color} fillOpacity="0.2" />
          <path d="M6 21h12" />
        </svg>
      );
    case 'frenzy_leap':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 16l6-9 4 5 5-8" />
          <path d="M18 11l3 8-5-3-4 4-3-4-5 3" />
        </svg>
      );
    case 'banner':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3v18M6 4h11l-3 4 3 4H6" fill={color} fillOpacity="0.22" />
        </svg>
      );
    case 'resolve':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill={color} fillOpacity="0.2" />
          <path d="M12 9v6M9 12h6" />
        </svg>
      );
    case 'arrow':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round">
          <path d="M5 19L19 5M12 5h7v7M4 15l5 5" />
        </svg>
      );
    case 'volley':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M3 16L19 6M3 12h18M3 8l16 10" />
        </svg>
      );
    case 'rain':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M6 4v13M12 2v17M18 6v13M4 15l2 2 2-2M10 17l2 2 2-2M16 17l2 2 2-2" />
        </svg>
      );
    case 'bomb_arrow':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 20l10-10M16 4l1.5 3L21 6l-2.2 2.8L21 12l-3.5-.5L16 15l-1.5-3.5L11 11l2.2-2.2L11 5.5l3.5.5z" />
        </svg>
      );
    case 'snare':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 17h18M5 17l2-5 3 3 2-5 2 5 3-3 2 5" />
          <circle cx="12" cy="18" r="2" fill={color} />
        </svg>
      );
    case 'snipe_beam':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h18M15 7l6 5-6 5" />
          <circle cx="8" cy="12" r="3" />
        </svg>
      );
    case 'radiant_beam':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M6 4v16M2 12h20" />
          <circle cx="6" cy="12" r="3.2" fill={color} fillOpacity="0.28" />
          <path d="M12 8h8M12 16h8" strokeOpacity="0.7" />
        </svg>
      );
    case 'laser_beam':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="8" width="6" height="8" rx="1" fill={color} fillOpacity="0.25" />
          <path d="M8 10h13M8 14h13M8 12h14" />
        </svg>
      );
    case 'venom':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l6 10a6 6 0 1 1-12 0z" fill={color} fillOpacity="0.22" />
          <path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5" />
        </svg>
      );
    case 'vault':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round">
          <path d="M4 17c3-8 10-10 16-6M14 5l6 6-7 1" />
        </svg>
      );
    case 'twin':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M4 20L18 6M8 20L21 7M14 5h5v5" />
        </svg>
      );
    case 'dash':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round">
          <path d="M3 12h13M11 6l6 6-6 6M3 7h5M3 17h5" />
        </svg>
      );
    case 'knives':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M12 12L4 5M12 12l8-7M12 12l-8 7M12 12l8 7M12 12V3" />
        </svg>
      );
    case 'clone_slash':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M4 18L12 6l4 5-8 9M11 18l8-12 2 3-7 11" />
        </svg>
      );
    case 'backstab':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 4L9 14M6 17l-2 3 3-2 4-4-2-2z" />
          <path d="M14 14l4 4M18 14l-4 4" />
        </svg>
      );
    case 'poison_cloud':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="8" cy="14" r="3.5" />
          <circle cx="15" cy="14" r="4" />
          <circle cx="12" cy="9" r="3.2" />
          <circle cx="9" cy="13.5" r="0.9" fill={color} />
          <circle cx="15.5" cy="13" r="0.9" fill={color} />
          <circle cx="12" cy="8.5" r="0.9" fill={color} />
        </svg>
      );
    case 'blossom':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c2 3 2 6 0 9-2-3-2-6 0-9zM21 12c-3 2-6 2-9 0 3-2 6-2 9 0zM12 21c-2-3-2-6 0-9 2 3 2 6 0 9zM3 12c3-2 6-2 9 0-3 2-6 2-9 0z" fill={color} fillOpacity="0.25" />
          <circle cx="12" cy="12" r="2.2" fill={color} />
        </svg>
      );
    case 'smoke':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <circle cx="9" cy="14" r="4" />
          <circle cx="15" cy="13" r="4.5" />
          <circle cx="12" cy="9.5" r="3.5" />
        </svg>
      );
    // ===== PALADIN =====
    case 'hammer':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="4" width="12" height="6" rx="1" />
          <path d="M12 10v11M9 21h6" />
        </svg>
      );
    case 'hammer_orbit':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="8" strokeDasharray="3 3" />
          <rect x="9" y="2" width="6" height="3.5" fill={color} />
          <rect x="18" y="10" width="4" height="5" fill={color} />
          <rect x="9" y="18.5" width="6" height="3.5" fill={color} />
          <rect x="2" y="10" width="4" height="5" fill={color} />
        </svg>
      );
    case 'wave_holy':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 3v18M7 9h10M4 17c4 4 12 4 16 0" />
        </svg>
      );
    case 'consecrate':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
          <ellipse cx="12" cy="17" rx="9" ry="4" />
          <path d="M12 3v11M8 8h8" />
        </svg>
      );
    case 'aegis':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M12 2l8 4v6c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-4z" />
          <path d="M12 6v12M8 10h8" />
        </svg>
      );
    // ===== NECROMANCER =====
    case 'spear_bone':
    case 'bone_rain':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          {icon === 'bone_rain' ? (
            <>
              <path d="M6 3v14l-2-2M12 2v17l-2-2M18 5v14l-2-2" />
              <path d="M6 17l2-2M12 19l2-2M18 19l2-2" />
            </>
          ) : (
            <>
              <path d="M3 19L16 6" />
              <path d="M14 4l6 2-2 6-4-4z" fill={color} />
              <path d="M6 16l2 2M9 13l2 2" />
            </>
          )}
        </svg>
      );
    case 'siphon':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="5" cy="12" r="2.5" />
          <circle cx="19" cy="7" r="2.5" />
          <circle cx="19" cy="17" r="2.5" />
          <path d="M7.5 11.2L16.5 7.8M7.5 12.8L16.5 16.2" />
        </svg>
      );
    case 'veil':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c-4.5 0-7 3.5-7 8v8l2.5-2 2.5 2 2-2 2 2 2.5-2 2.5 2v-8c0-4.5-2.5-8-7-8z" />
          <circle cx="9.5" cy="10.5" r="1" fill={color} />
          <circle cx="14.5" cy="10.5" r="1" fill={color} />
        </svg>
      );
    case 'spectral_scythe':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 20L15 5" />
          <path d="M15 5c-4-2-9-1-12 3 4-1 8 0 11 2" />
        </svg>
      );
    case 'harvest':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="12" cy="10" r="5" />
          <path d="M9 15v3h6v-3M10 10h.01M14 10h.01M4 19l4-3M20 19l-4-3" />
        </svg>
      );
    case 'curse_nova':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="12" cy="12" r="8" strokeDasharray="4 2" />
          <path d="M9 9l6 6M15 9l-6 6" />
        </svg>
      );
    // ===== BERSERKER =====
    case 'axe':
    case 'axe_throw':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 19L19 5" />
          <path d="M13 4c3 0 6 2 7 6-3 1-5 0-7-2l-2-2c0-1 1-2 2-2z" />
          {icon === 'axe_throw' && <path d="M4 12a8 8 0 0 1 6-7" strokeDasharray="2 2" />}
        </svg>
      );
    case 'charge':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h16M13 6l7 6-7 6M2 7h7M2 17h7" />
        </svg>
      );
    case 'warcry':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 14l5-2 6-5v10l-6-5-5 2v-4z" />
          <path d="M18 8c2 2 2 6 0 8M20.5 6c3 3.5 3 8.5 0 12" />
        </svg>
      );
    case 'quake':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 18h20M4 14l4-4 3 3 3-6 3 5 3-2" />
        </svg>
      );
    case 'blood_vortex':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M12 12a2 2 0 1 0 2-2 4 4 0 1 0-4 4 6 6 0 1 0 6-6 8 8 0 0 0-8 8" />
        </svg>
      );
    // ===== GUNNER =====
    case 'bullet':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9h10c4 0 6 1.3 6 3s-2 3-6 3H4z" />
          <path d="M8 9v6" />
        </svg>
      );
    case 'scatter':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <circle cx="5" cy="12" r="2" fill={color} />
          <circle cx="13" cy="8" r="1.6" fill={color} />
          <circle cx="13" cy="16" r="1.6" fill={color} />
          <circle cx="19" cy="5" r="1.5" fill={color} />
          <circle cx="19" cy="12" r="1.5" fill={color} />
          <circle cx="19" cy="19" r="1.5" fill={color} />
        </svg>
      );
    case 'grenade':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="14" r="6" />
          <path d="M10 8V5h4v3M14 5l3-2" />
          <path d="M9 14h6M12 11v6" />
        </svg>
      );
    case 'overdrive':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case 'turret_volley':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="9" width="10" height="7" rx="1.5" />
          <path d="M13 11h6M13 14h4M6 16l-2 4M10 16l2 4M20 7l2-1M20 15l2 1" />
        </svg>
      );
    case 'barrage':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="7" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          <circle cx="12" cy="12" r="1.8" fill={color} />
        </svg>
      );
    case 'napalm':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 19h18" />
          <path d="M7 19c0-4 2-6 3-9 2 2 2 4 2 4s2-4 3-7c2 3 4 7 2 12" />
        </svg>
      );
    // ===== NECROMANCER SUMMONS =====
    case 'summon_skeleton':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="9" r="3.5" />
          <path d="M6.5 19v-3a2.5 2.5 0 0 1 5 0v3" />
          <circle cx="17" cy="10" r="2.6" />
          <path d="M15 19v-2.2a2 2 0 0 1 4 0V19M12 3v3M10.5 4.5h3" />
          <circle cx="8" cy="8.8" r="0.6" fill={color} />
          <circle cx="10" cy="8.8" r="0.6" fill={color} />
        </svg>
      );
    case 'summon_golem':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <rect x="7" y="4" width="10" height="7" rx="1.5" />
          <path d="M4 11h16v6H4zM8 17v4M16 17v4" />
          <circle cx="10" cy="7.5" r="0.9" fill={color} />
          <circle cx="14" cy="7.5" r="0.9" fill={color} />
        </svg>
      );
    // ===== DRUID =====
    case 'thorn_dart':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 18C9 15 14 10 20 5M14 6l6-1-1 6M9 12l-2-3M12 15l3 2" />
        </svg>
      );
    case 'roots':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 20c1-6 4-9 7-11 3 2 6 5 7 11" />
          <path d="M12 9V3M8 14c-2-2-4-2-5-1M16 14c2-2 4-2 5-1" />
          <path d="M3 20h18" />
        </svg>
      );
    case 'grove_ward':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" strokeDasharray="3 2" fill={color} fillOpacity="0.14" />
          <path d="M12 18v-8M12 12c-3 0-5-1.5-5-4 3 0 5 1.5 5 4zM12 10c3 0 5-1.5 5-4-3 0-5 1.5-5 4z" />
        </svg>
      );
    case 'nature_bloom':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="2.8" fill={color} />
          <path d="M12 3a3 3 0 0 1 2 5.2M21 12a3 3 0 0 1-5.2 2M12 21a3 3 0 0 1-2-5.2M3 12a3 3 0 0 1 5.2-2" />
        </svg>
      );
    case 'spirit_wolf':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 13l3-7 4 3h2l4-3 3 7-3 5-5 2-5-2-3-5z" />
          <circle cx="9.5" cy="12.5" r="0.9" fill={color} />
          <circle cx="14.5" cy="12.5" r="0.9" fill={color} />
          <path d="M10.5 16l1.5 1 1.5-1" />
        </svg>
      );
    case 'lunar_beam':
    case 'solar_storm':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          {icon === 'lunar_beam' ? (
            <>
              <path d="M15 4a7 7 0 1 0 5 11.8A5.5 5.5 0 1 1 15 4z" />
              <path d="M4 19h16" />
            </>
          ) : (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
            </>
          )}
        </svg>
      );
    case 'boulder':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round">
          <polygon points="7,4 17,5 21,12 16,20 7,19 3,12" />
          <path d="M7 9l5 3 4-2" />
        </svg>
      );
    // ===== MONK =====
    case 'palm_strike':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 12V6a1.4 1.4 0 0 1 2.8 0v5M9.8 11V4.5a1.4 1.4 0 0 1 2.8 0V11M12.6 11V5.5a1.4 1.4 0 0 1 2.8 0V12M15.4 11V8a1.4 1.4 0 0 1 2.8 0v6a6 6 0 0 1-11.2 2" fill={color} fillOpacity="0.16" />
        </svg>
      );
    case 'fists':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="6" width="8" height="6" rx="2" fill={color} fillOpacity="0.22" />
          <rect x="12" y="13" width="8" height="6" rx="2" fill={color} fillOpacity="0.22" />
          <path d="M14 7h6M16 10h4M4 15h6M4 18h4" />
        </svg>
      );
    case 'dragon_kick':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 16c5-1 9-4 13-9l4 2-6 8-7 3z" fill={color} fillOpacity="0.2" />
          <path d="M5 7l4 1M3 11l3 1" />
        </svg>
      );
    case 'cyclone':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <path d="M4 6h16M6 10h12M8 14h8M10 18h4M11 21h2" />
        </svg>
      );
    case 'chi_barrier':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12,2 20,7 20,17 12,22 4,17 4,7" fill={color} fillOpacity="0.16" />
          <path d="M12 7c2 3 2 7 0 10-2-3-2-7 0-10zM7 12c3-2 7-2 10 0-3 2-7 2-10 0z" />
        </svg>
      );
    case 'zen':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="12" cy="12" r="8" fill={color} fillOpacity="0.14" />
          <path d="M12 4a4 4 0 0 1 0 8 4 4 0 0 0 0 8" />
          <circle cx="12" cy="8" r="1.2" fill={color} />
          <circle cx="12" cy="16" r="1.2" fill={color} />
        </svg>
      );
    case 'chi_wave':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0" />
          <path d="M4 7h10M10 17h10" strokeOpacity="0.65" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 16H6c1.5-2 2-4 2-7a4 4 0 0 1 8 0c0 3 .5 5 2 7z" fill={color} fillOpacity="0.2" />
          <path d="M10 19a2 2 0 0 0 4 0M12 2v3" />
        </svg>
      );
    // ===== VALKYRIE =====
    case 'lance':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21L17 7" />
          <path d="M14 4l7-1-1 7-3-3-3-3z" fill={color} fillOpacity="0.28" />
        </svg>
      );
    case 'sky_throw':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 15C7 6 14 5 20 8M16 4l5 4-6 2" />
          <path d="M4 19l5-1M3 12l4-1" strokeOpacity="0.6" />
        </svg>
      );
    case 'lightning_spear':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20L19 5M14 4l6 0 0 6" />
          <path d="M5 10l4 1-2 4 4 1" strokeWidth="1.9" />
        </svg>
      );
    case 'wing_dash':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 14c4-7 10-9 18-7-3 5-7 8-13 9" fill={color} fillOpacity="0.2" />
          <path d="M2 19h10M15 16l6-1-3 5" />
        </svg>
      );
    case 'aegis_wings':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5l4 2v4c0 3-2 5-4 6-2-1-4-3-4-6V7l4-2z" fill={color} fillOpacity="0.25" />
          <path d="M8 9C5 8 3 6 2 4c0 4 2 7 6 8M16 9c3-1 5-3 6-5 0 4-2 7-6 8" />
        </svg>
      );
    case 'feathers':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 18l5-10M10 19l4-13M16 18l4-9" />
          <path d="M8 8c1 2 0 4-2 5M14 6c1 3 0 6-2 7M20 9c0 2-1 4-2 5" />
        </svg>
      );
    case 'valhalla':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v14M8 12l4 5 4-5" />
          <ellipse cx="12" cy="18" rx="8" ry="3" fill={color} fillOpacity="0.18" />
        </svg>
      );
    case 'heaven_choir':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="6" rx="7" ry="2.5" fill={color} fillOpacity="0.22" />
          <path d="M7 11l-2 9M12 11v10M17 11l2 9" />
          <circle cx="12" cy="15" r="2" fill={color} />
        </svg>
      );
    // ===== PYROMANCER =====
    case 'ember':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="13" r="5.5" fill={color} fillOpacity="0.28" />
          <path d="M12 3l1 3M19 6l-2 2M20 13h-3M16 19l-1.5-2" />
        </svg>
      );
    case 'inferno_pillars':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 20V11l2-3 2 3v9M10 20V6l2-4 2 4v14M15 20v-8l2-3 2 3v8" fill={color} fillOpacity="0.2" />
          <path d="M3 20h18" />
        </svg>
      );
    case 'flame_wave':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 18c2-8 5-12 7-7 2-5 5-7 7-3 2 2 3 6 4 10H3z" fill={color} fillOpacity="0.2" />
        </svg>
      );
    case 'lava_fissure':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 19h18M6 19l3-6 2 3 3-8 2 5 2 6" />
          <path d="M11 4v3M14 5l1.5 2M8 7L7 9" strokeWidth="1.7" />
        </svg>
      );
    case 'dragon_breath':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l5 3-5 3V9z" fill={color} />
          <path d="M8 12l13-7M8 12h13M8 12l13 7" />
        </svg>
      );
    case 'fire_ring':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="12" cy="12" r="7.5" strokeDasharray="4 2" />
          <path d="M12 7c2 3 3 4.5 2 7a2.5 2.5 0 0 1-5 0c-1-2 1-4 3-7z" fill={color} fillOpacity="0.28" />
        </svg>
      );
    case 'supernova':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" fill={color} fillOpacity="0.35" />
          <path d="M12 1v5M12 18v5M1 12h5M18 12h5M4.2 4.2l3.5 3.5M16.3 16.3l3.5 3.5M19.8 4.2l-3.5 3.5M7.7 16.3l-3.5 3.5" />
        </svg>
      );
    case 'phoenix':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V9M12 9L5 5c0 4 2 7 7 8M12 9l7-4c0 4-2 7-7 8M9 21l3-3 3 3" fill={color} fillOpacity="0.2" />
          <circle cx="12" cy="6" r="1.5" fill={color} />
        </svg>
      );
    case 'soul_bolt':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="14" cy="11" r="4.5" fill={color} fillOpacity="0.26" />
          <path d="M3 16c4 0 5-4 7-4M5 20c3-1 5-3 6-5" strokeOpacity="0.8" />
          <circle cx="13" cy="10.5" r="0.9" fill={color} />
          <circle cx="15.8" cy="10.5" r="0.9" fill={color} />
        </svg>
      );
    case 'heavens_hammer':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="7" width="12" height="6" rx="1" fill={color} fillOpacity="0.25" />
          <path d="M12 13v8M9 21h6M6 3l2 2M12 2v3M18 3l-2 2" />
        </svg>
      );
    case 'raging_spin':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="7" strokeDasharray="5 3" />
          <path d="M12 3l3 4H9zM12 21l-3-4h6zM3 12l4-3v6zM21 12l-4 3V9z" fill={color} fillOpacity="0.3" />
        </svg>
      );
    // ===== SHADOW MONARCH =====
    case 'sm_slash':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 17C8 8 15 5 21 5c-4 5-8 10-14 15z" fill={color} fillOpacity="0.32" />
          <path d="M8 20c3-4 7-7 12-9" strokeOpacity="0.9" />
          <path d="M5 6l1.5 2L9 7 7 9.5l1.5 2" strokeWidth="1.6" />
          <circle cx="19" cy="5" r="1.3" fill={color} />
        </svg>
      );
    case 'sm_arise':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="19.5" rx="8" ry="2.2" fill={color} fillOpacity="0.24" />
          <path d="M7 15v-3a5 5 0 0 1 10 0v3l-2 2H9z" fill={color} fillOpacity="0.3" />
          <path d="M7 9L4 4l4 3M17 9l3-5-4 3M12 7V3" />
          <rect x="9.3" y="11" width="1.8" height="1.8" fill={color} stroke="none" />
          <rect x="12.9" y="11" width="1.8" height="1.8" fill={color} stroke="none" />
        </svg>
      );
    case 'sm_step':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="5.5" cy="12" rx="2.5" ry="6.5" fill={color} fillOpacity="0.24" />
          <ellipse cx="18.5" cy="12" rx="2.5" ry="6.5" fill={color} fillOpacity="0.32" />
          <path d="M7 12l4-3-1 4 4-3 3 2" strokeWidth="2.2" />
          <path d="M12 4l1 2M12 18l-1 2" strokeWidth="1.5" />
        </svg>
      );
    case 'sm_dominion':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" strokeDasharray="3 3" strokeOpacity="0.65" />
          <path d="M5.5 16L4.5 9l4.5 3.5L12 7l3 5.5L19.5 9l-1 7z" fill={color} fillOpacity="0.32" />
          <path d="M6.5 18.5h11" strokeWidth="2.2" />
          <circle cx="12" cy="13.5" r="1.2" fill={color} stroke="none" />
        </svg>
      );
    case 'sm_eclipse':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="11.5" r="6.5" fill="#1e1b4b" fillOpacity="0.65" />
          <path d="M14.5 5.6A6.5 6.5 0 1 0 14.5 17.4a4.8 4.8 0 1 1 0-11.8z" fill={color} fillOpacity="0.45" />
          <path d="M3 11.5h2M19 11.5h2M12 2.5v2M6 6l1.5 1.5M18 6l-1.5 1.5" strokeWidth="1.7" />
          <path d="M5 20.5l7-5 7 5" strokeWidth="2" />
        </svg>
      );
    case 'sm_legion':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 8L6 4l3.5 2.5L12 3l2.5 3.5L18 4l-1 4z" fill={color} fillOpacity="0.35" />
          <path d="M6 21l2-10M12 21V9M18 21l-2-10" strokeWidth="2.1" />
          <path d="M6.5 12.5L8 10l1.5 2.5M10.5 11.5L12 8.5l1.5 3M14.5 12.5L16 10l1.5 2.5" fill={color} fillOpacity="0.4" />
        </svg>
      );
    // ===== DRAGON KNIGHT =====
    case 'dk_cleave':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19L16 7l3-3-1 5-8 8z" fill={color} fillOpacity="0.3" />
          <path d="M4 15l3 3M2 21l3-3" strokeWidth="2.2" />
          <path d="M10 3c4 0 9 3 10 9-2-2-4-3-6-3" fill={color} fillOpacity="0.28" />
          <path d="M15 19c2 0 4-1.5 5-4" strokeOpacity="0.85" />
        </svg>
      );
    case 'dk_charge':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 17L11 9l6-3 4 5-3 6z" fill={color} fillOpacity="0.32" />
          <path d="M12 9L8 4l6 2M16 6l1-3" />
          <path d="M2 10h5M3 14h4M2 18h6" strokeWidth="2.1" />
          <circle cx="16.5" cy="10.5" r="1.1" fill={color} stroke="none" />
        </svg>
      );
    case 'dk_tempest':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="2.8" fill={color} fillOpacity="0.45" />
          <path d="M12 3c5 0 8 4 6 8-1-3-3-4-6-4" fill={color} fillOpacity="0.25" />
          <path d="M12 21c-5 0-8-4-6-8 1 3 3 4 6 4" fill={color} fillOpacity="0.25" />
          <path d="M3 12c0-5 4-8 8-6-3 1-4 3-4 6M21 12c0 5-4 8-8 6 3-1 4-3 4-6" />
        </svg>
      );
    case 'dk_scales':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.5l7.5 3.5v6c0 5-3.2 8.2-7.5 9.8-4.3-1.6-7.5-4.8-7.5-9.8V6z" fill={color} fillOpacity="0.22" />
          <path d="M8.5 9.5a3.5 3.5 0 0 0 7 0M7 13.5a5 5 0 0 0 10 0M9.5 17a2.8 2.8 0 0 0 5 0" />
          <path d="M12 6l2 2.5-2 2.5-2-2.5z" fill={color} fillOpacity="0.55" />
        </svg>
      );
    case 'dk_fall':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l3.5 6.5L12 15l-3.5-5.5z" fill={color} fillOpacity="0.4" />
          <path d="M7 3l1.5 3.5M17 3l-1.5 3.5" strokeWidth="1.8" />
          <path d="M3 20l4-4 3 3 2-3 2 3 3-3 4 4" fill={color} fillOpacity="0.26" />
          <path d="M2 21h20" strokeWidth="2.2" />
        </svg>
      );
    case 'dk_wyrmstorm':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8.5" strokeDasharray="4 2.5" />
          <path d="M7 16c0-5 2-8 6-9l4-1-2 4 3 2-5 1c-2 1-3 3-2 5-2 0-4-1-4-2z" fill={color} fillOpacity="0.38" />
          <path d="M4 6l2 1M20 18l-2-1M18 4l-1 2M6 20l1-2" strokeWidth="1.7" />
        </svg>
      );
    // ===== ARCHMAGE =====
    case 'am_astral':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4.8" fill={color} fillOpacity="0.32" />
          <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-24 12 12)" />
          <circle cx="4.5" cy="15.5" r="1.4" fill={color} stroke="none" />
          <circle cx="19.5" cy="8.5" r="1.4" fill={color} stroke="none" />
          <path d="M12 2.5v2M12 19.5v2" strokeWidth="1.6" />
        </svg>
      );
    case 'am_chrono':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 3h10M7 21h10" strokeWidth="2.2" />
          <path d="M8 3c0 4 3 6.5 4 9-1 2.5-4 5-4 9M16 3c0 4-3 6.5-4 9 1 2.5 4 5 4 9" fill={color} fillOpacity="0.24" />
          <path d="M2 12h3M19 12h3M3.5 7l2.5 1.5M20.5 17L18 15.5" strokeWidth="1.6" />
        </svg>
      );
    case 'am_starbeam':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 12L2 8v8z" fill={color} fillOpacity="0.35" />
          <path d="M6 12h16" strokeWidth="3.2" />
          <path d="M11 7l3-3M11 17l3 3M17 7l3-2M17 17l3 2" strokeWidth="1.7" />
          <circle cx="15" cy="12" r="2" fill={color} />
        </svg>
      );
    case 'am_aegis':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8.5" strokeOpacity="0.85" />
          <path d="M12 3.5l2.2 6.3L20.5 12l-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2z" fill={color} fillOpacity="0.3" />
          <circle cx="12" cy="12" r="1.8" fill={color} stroke="none" />
        </svg>
      );
    case 'am_cataclysm':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6l5 5M11 3l5 5M15 11l6 6" strokeWidth="2.1" />
          <circle cx="8" cy="11" r="1.8" fill={color} stroke="none" />
          <circle cx="16" cy="8" r="1.8" fill={color} stroke="none" />
          <circle cx="20" cy="16" r="1.8" fill={color} stroke="none" />
          <ellipse cx="9.5" cy="18.5" rx="6.5" ry="2.5" fill={color} fillOpacity="0.22" />
        </svg>
      );
    case 'am_singularity':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" fill="#09090f" stroke={color} strokeWidth="2.2" />
          <ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-18 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="2.8" transform="rotate(32 12 12)" strokeOpacity="0.7" />
          <circle cx="12" cy="3" r="1.2" fill={color} stroke="none" />
          <circle cx="12" cy="21" r="1.2" fill={color} stroke="none" />
        </svg>
      );
    // ===== WINDSTRIDER (ARCHER) =====
    case 'ws_arrow':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 16L19 6M14 5l6 1-2 6" />
          <path d="M4 9c3-1 5 0 7-1M6 19c4-1 7 0 11-2" strokeOpacity="0.8" />
        </svg>
      );
    case 'ws_rain':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 4v12M5 16l-2-3M5 16l2-3M12 2v16M12 18l-2-3M12 18l2-3M19 5v12M19 17l-2-3M19 17l2-3" />
          <path d="M3 21h18" strokeOpacity="0.7" />
        </svg>
      );
    case 'ws_pierce':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h18M15 7l6 5-6 5" />
          <ellipse cx="9" cy="12" rx="2.5" ry="6" fill={color} fillOpacity="0.22" />
          <ellipse cx="14" cy="12" rx="1.8" ry="4.5" strokeOpacity="0.7" />
        </svg>
      );
    case 'ws_cloak':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 17c4-6 10-8 16-7-4 5-8 8-12 10z" fill={color} fillOpacity="0.25" />
          <path d="M6 8c3-3 8-4 13-2M3 13c3-2 6-2 9-1" strokeOpacity="0.85" />
        </svg>
      );
    case 'ws_falcon':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11c4-4 7-4 9-1 2-3 5-3 9 1-4 1-6 3-9 7-3-4-5-6-9-7z" fill={color} fillOpacity="0.28" />
          <path d="M12 10V4l2 2" />
        </svg>
      );
    case 'ws_hurricane':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5.5" rx="8.5" ry="2.6" fill={color} fillOpacity="0.2" />
          <ellipse cx="12" cy="10.5" rx="6.2" ry="2" />
          <ellipse cx="12" cy="15.5" rx="4" ry="1.6" />
          <path d="M12 17v4M4 11l3 3M20 11l-3 3" />
        </svg>
      );
    // ===== PHANTOM BLADE (ROGUE) =====
    case 'pb_cut':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20L19 5M14 5h5v5" />
          <path d="M7 4l13 13" strokeOpacity="0.7" />
          <circle cx="12" cy="12" r="2.2" fill={color} fillOpacity="0.35" />
        </svg>
      );
    case 'pb_flurry':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6l16 4M3 12l18 0M4 18l16-4" />
          <circle cx="17" cy="10" r="1.2" fill={color} stroke="none" />
          <circle cx="19" cy="12" r="1.2" fill={color} stroke="none" />
          <circle cx="17" cy="14" r="1.2" fill={color} stroke="none" />
        </svg>
      );
    case 'pb_blink':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 17L10 7l4 9 5-10" />
          <circle cx="5" cy="17" r="2" fill={color} fillOpacity="0.25" />
          <circle cx="19" cy="6" r="2.2" fill={color} fillOpacity="0.45" />
        </svg>
      );
    case 'pb_shroud':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3C7 5 5 10 5 15c2 2 4 4 7 6 3-2 5-4 7-6 0-5-2-10-7-12z" fill={color} fillOpacity="0.26" />
          <circle cx="9.5" cy="12" r="1.2" fill={color} stroke="none" />
          <circle cx="14.5" cy="12" r="1.2" fill={color} stroke="none" />
        </svg>
      );
    case 'pb_mark':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="7.5" strokeDasharray="3 3" />
          <path d="M8 8l8 8M16 8l-8 8" strokeWidth="2.2" />
          <circle cx="12" cy="12" r="2" fill={color} />
        </svg>
      );
    case 'pb_execution':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 18C7 10 13 6 21 5c-4 6-8 11-14 15z" fill={color} fillOpacity="0.35" />
          <circle cx="12" cy="12" r="8.5" strokeOpacity="0.65" />
          <path d="M12 2v3M12 19v3" />
        </svg>
      );
    // ===== SERAPHIM (PALADIN) =====
    case 'sr_smite':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v18M6 9h12" strokeWidth="2.6" />
          <circle cx="12" cy="9" r="5" fill={color} fillOpacity="0.22" />
        </svg>
      );
    case 'sr_hammers':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8" strokeDasharray="4 4" />
          <rect x="9" y="2.5" width="6" height="3.5" rx="0.8" fill={color} fillOpacity="0.35" />
          <rect x="9" y="18" width="6" height="3.5" rx="0.8" fill={color} fillOpacity="0.35" />
          <rect x="2.5" y="9" width="3.5" height="6" rx="0.8" fill={color} fillOpacity="0.35" />
          <rect x="18" y="9" width="3.5" height="6" rx="0.8" fill={color} fillOpacity="0.35" />
        </svg>
      );
    case 'sr_sanctuary':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="18.5" rx="8.5" ry="2.8" fill={color} fillOpacity="0.22" />
          <path d="M12 3v12M8 7h8M6 12l2 6M18 12l-2 6" />
        </svg>
      );
    case 'sr_aegis':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5.5" rx="6" ry="2" fill={color} fillOpacity="0.22" />
          <path d="M12 9l6 3v4c0 3.5-2.5 5.5-6 6.5-3.5-1-6-3-6-6.5v-4z" fill={color} fillOpacity="0.28" />
          <path d="M12 11.5v7M9.5 14.5h5" />
        </svg>
      );
    case 'sr_decree':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 2v13M12 2v17M17 2v13" strokeWidth="2.4" />
          <path d="M3 20l9-4 9 4" fill={color} fillOpacity="0.25" />
        </svg>
      );
    case 'sr_judgment':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9c4-3 7 0 9 3 2-3 5-6 9-3-2 4-5 6-9 8-4-2-7-4-9-8z" fill={color} fillOpacity="0.28" />
          <path d="M12 2v20M7 6h10" strokeWidth="2.2" />
        </svg>
      );
    // ===== BLOODLORD (BERSERKER) =====
    case 'bl_rend':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 19L16 8M10 4c4 0 8 4 8 8l-6 1z" fill={color} fillOpacity="0.32" />
          <path d="M3 13l4-1M13 21l-1-4" />
        </svg>
      );
    case 'bl_spin':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="7.5" strokeDasharray="6 3" />
          <path d="M12 4l4 5H8zM12 20l-4-5h8z" fill={color} fillOpacity="0.38" />
          <circle cx="12" cy="12" r="2.2" fill={color} />
        </svg>
      );
    case 'bl_pull':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h6M21 12h-6M6 8l3 4-3 4M18 8l-3 4 3 4" />
          <circle cx="12" cy="12" r="3" fill={color} fillOpacity="0.4" />
        </svg>
      );
    case 'bl_rage':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c2 4 6 5 6 10a6 6 0 1 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-2 0-4 1-6z" fill={color} fillOpacity="0.32" />
          <path d="M9.5 14.5l1.5 1.5M14.5 14.5L13 16" />
        </svg>
      );
    case 'bl_apocalypse':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v12M8 6l4-4 4 4" />
          <path d="M3 19l4-4 5 5 5-5 4 4" fill={color} fillOpacity="0.3" />
          <path d="M2 21h20" strokeWidth="2.2" />
        </svg>
      );
    case 'bl_bloodmoon':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="10" r="6.5" fill={color} fillOpacity="0.34" />
          <path d="M3 20c5-4 13-4 18 0" strokeWidth="2.5" />
          <path d="M12 10l6-4" />
        </svg>
      );
    // ===== CYBER MECH (GUNNER) =====
    case 'cm_rail':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="9" width="12" height="6" rx="1" fill={color} fillOpacity="0.28" />
          <path d="M14 12h8M17 8l4 4-4 4" />
        </svg>
      );
    case 'cm_salvo':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7h9l4 2-4 2H3zM3 14h10l5 2-5 2H3z" fill={color} fillOpacity="0.28" />
          <path d="M19 6l2 1M20 12h2M19 19l2-1" />
        </svg>
      );
    case 'cm_laser':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h20" strokeWidth="3.5" />
          <path d="M6 7l3 5-3 5M14 7l3 5-3 5" strokeOpacity="0.85" />
        </svg>
      );
    case 'cm_barrier':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill={color} fillOpacity="0.24" />
          <polygon points="12,7 16,9.5 16,14.5 12,17 8,14.5 8,9.5" strokeOpacity="0.8" />
        </svg>
      );
    case 'cm_nuke':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
          <circle cx="12" cy="12" r="2.8" fill={color} fillOpacity="0.45" />
        </svg>
      );
    case 'cm_hyperion':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 2v14M12 2v18M19 2v14" strokeWidth="2.4" />
          <ellipse cx="12" cy="19" rx="9" ry="2.5" fill={color} fillOpacity="0.28" />
        </svg>
      );
    // ===== ARCHDRUID (DRUID) =====
    case 'ad_thorn':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19C9 15 14 10 19 4" />
          <path d="M9 14l-3-2M12 11l3 2M15 8l-3-2" fill={color} fillOpacity="0.35" />
        </svg>
      );
    case 'ad_pack':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 17v-5l3-4 4 4 4-4 3 4v5z" fill={color} fillOpacity="0.28" />
          <circle cx="9.5" cy="13" r="1" fill={color} stroke="none" />
          <circle cx="14.5" cy="13" r="1" fill={color} stroke="none" />
        </svg>
      );
    case 'ad_roots':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4v16M12 10c-4 0-7 3-8 8M12 10c4 0 7 3 8 8M7 19h10" />
        </svg>
      );
    case 'ad_bloom':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="2.8" fill={color} />
          <path d="M12 3c2 3 2 5 0 6-2-1-2-3 0-6zM12 21c-2-3-2-5 0-6 2 1 2 3 0 6zM3 12c3-2 5-2 6 0-1 2-3 2-6 0zM21 12c-3 2-5 2-6 0 1-2 3-2 6 0z" fill={color} fillOpacity="0.32" />
        </svg>
      );
    case 'ad_colossus':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 20v-7l-3-2 3-4 5-4 5 4 3 4-3 2v7z" fill={color} fillOpacity="0.28" />
          <circle cx="10" cy="11" r="1.2" fill={color} stroke="none" />
          <circle cx="14" cy="11" r="1.2" fill={color} stroke="none" />
        </svg>
      );
    case 'ad_primal':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8" strokeDasharray="4 2.5" />
          <path d="M12 5l2.5 5H17l-3 4 1 5-3-2-3 2 1-5-3-4h2.5z" fill={color} fillOpacity="0.32" />
        </svg>
      );
    // ===== ASURA (MONK) =====
    case 'as_fist':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="7" y="7" width="11" height="10" rx="2.5" fill={color} fillOpacity="0.3" />
          <path d="M3 10h4M3 14h4M10 10v4M14 10v4" />
        </svg>
      );
    case 'as_flurry':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7" cy="7" r="3" fill={color} fillOpacity="0.28" />
          <circle cx="17" cy="7" r="3" fill={color} fillOpacity="0.28" />
          <circle cx="12" cy="16" r="3.5" fill={color} fillOpacity="0.38" />
          <path d="M2 12h4M18 12h4M12 2v4" />
        </svg>
      );
    case 'as_palm':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 12v-4M10 11V4M14 11V5M18 12V7M6 12c0 5 2 8 6 8s6-3 6-8" fill={color} fillOpacity="0.26" />
          <path d="M2 12l2-1M22 12l-2-1" />
        </svg>
      );
    case 'as_seal':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8.5" />
          <rect x="7.5" y="7.5" width="9" height="9" transform="rotate(45 12 12)" fill={color} fillOpacity="0.28" />
          <circle cx="12" cy="12" r="2" fill={color} />
        </svg>
      );
    case 'as_lotus':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5c3 3 4 7 0 11-4-4-3-8 0-11z" fill={color} fillOpacity="0.34" />
          <path d="M5 10c4 0 6 3 7 6-4 0-6-2-7-6zM19 10c-4 0-6 3-7 6 4 0 6-2 7-6zM4 18h16" />
        </svg>
      );
    case 'as_buddha':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" strokeDasharray="3 2" />
          <circle cx="12" cy="12" r="4" fill={color} fillOpacity="0.35" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
      );
    // ===== ASTRAL VALKYRIE (VALKYRIE) =====
    case 'av_lance':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20L19 5M14 4l6 1-1 6z" fill={color} fillOpacity="0.3" />
          <path d="M9 11l4 4" />
        </svg>
      );
    case 'av_dive':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v14M8 13l4 5 4-5" />
          <path d="M3 10c3-3 6-3 9 0 3-3 6-3 9 0" strokeOpacity="0.8" />
          <path d="M4 21h16" strokeWidth="2.2" />
        </svg>
      );
    case 'av_bifrost':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 4l3 14M12 2v18M19 4l-3 14" strokeWidth="2.2" />
          <ellipse cx="12" cy="20" rx="8" ry="2" fill={color} fillOpacity="0.25" />
        </svg>
      );
    case 'av_wings':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 8c5-2 8 1 10 5 2-4 5-7 10-5-2 5-5 8-10 10-5-2-8-5-10-10z" fill={color} fillOpacity="0.28" />
          <circle cx="12" cy="12" r="2" fill={color} />
        </svg>
      );
    case 'av_ragnarok':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L5 13h6l-1 9 9-11h-6z" fill={color} fillOpacity="0.32" />
        </svg>
      );
    case 'av_descent':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l3 8h6l-5 4 2 7-6-4-6 4 2-7-5-4h6z" fill={color} fillOpacity="0.32" />
        </svg>
      );
    // ===== SOLAR SOVEREIGN (PYROMANCER) =====
    case 'ss_bolt':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="13" cy="12" r="4.5" fill={color} fillOpacity="0.38" />
          <path d="M3 12h5M5 8l4 2M5 16l4-2M19 12h2" />
        </svg>
      );
    case 'ss_eruption':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20l4-9 4 5 4-5 4 9z" fill={color} fillOpacity="0.3" />
          <path d="M12 3v7M8 6l1 3M16 6l-1 3" />
        </svg>
      );
    case 'ss_lance':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h16M14 7l6 5-6 5" fill={color} fillOpacity="0.3" />
          <path d="M5 8l4 2M5 16l4-2" />
        </svg>
      );
    case 'ss_corona':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5.5" fill={color} fillOpacity="0.35" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
        </svg>
      );
    case 'ss_collapse':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="7" strokeDasharray="4 2" />
          <circle cx="12" cy="12" r="3" fill={color} />
          <path d="M4 4l3 3M20 4l-3 3M4 20l3-3M20 20l-3-3" />
        </svg>
      );
    case 'ss_helios':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5" fill={color} fillOpacity="0.4" />
          <path d="M12 1.5l1.5 4M12 22.5l-1.5-4M1.5 12l4-1.5M22.5 12l-4 1.5M4.5 4.5l3.5 2M19.5 19.5l-3.5-2M19.5 4.5l-2 3.5M4.5 19.5l2-3.5" />
        </svg>
      );
  }
}

export function EquipSlotBadge({ slot }: { slot: EquipSlot }) {
  const map: Record<EquipSlot, string> = {
    weapon: 'WPN',
    helmet: 'HLM',
    armor: 'ARM',
    gloves: 'GLV',
    boots: 'BTS',
    belt: 'BLT',
    ring: 'RNG',
    amulet: 'AMU',
  };
  return (
    <span className="font-pixel text-[9px] tracking-wider text-slate-300">
      {map[slot]}
    </span>
  );
}
