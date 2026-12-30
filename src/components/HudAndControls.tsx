import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Backpack,
  Gem,
  Hammer,
  Home,
  Lock,
  Map,
  Menu,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Settings,
  Sparkles,
  Store,
  Swords,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ADVANCED_CLASSES, CLASS_META, DIFFICULTY_META, getDefaultEquippedSkills, getTown } from '../game/constants';
import { getHeroPortraitDataUrl } from '../game/sprites';
import { GameMode, HeroClass, HudSnapshot, OverlayPanel, SkillDef, TownStationId } from '../game/types';
import { SkillIconSvg } from './SkillIcon';

function compactNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 100_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString();
}

interface TopHudProps {
  hud: HudSnapshot;
  mode: GameMode;
  heroClass: HeroClass;
  muted: boolean;
  isPortrait: boolean;
  claimableQuests?: number;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onOpenSettings: () => void;
  onOpenMenu: () => void;
  onOpenClasses: () => void;
  onOpenStation?: (station: TownStationId) => void;
}

export function TopHud({
  hud,
  mode,
  heroClass,
  muted,
  isPortrait,
  claimableQuests = 0,
  onToggleMute,
  onTogglePause,
  onOpenSettings,
  onOpenMenu,
  onOpenClasses,
  onOpenStation,
}: TopHudProps) {
  const activeAdv =
    hud.advancedClass && ADVANCED_CLASSES[hud.advancedClass]?.baseClass === heroClass
      ? ADVANCED_CLASSES[hud.advancedClass]
      : null;
  const portrait = getHeroPortraitDataUrl(heroClass, activeAdv?.id);
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));
  const xpPct = Math.max(0, Math.min(100, (hud.xp / Math.max(1, hud.xpToNext)) * 100));

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 safe-top">
      <div className={`flex items-start justify-between gap-2 ${isPortrait ? 'px-2 pt-2' : 'px-3 pt-2.5'}`}>
        {/* Left: Hex Portrait + HP/MP/XP bars */}
        <div className="pointer-events-auto flex items-center gap-1.5 min-w-0 flex-1 max-w-[60%] sm:max-w-[290px]">
          <button
            onClick={onOpenClasses}
            title={activeAdv ? activeAdv.name : 'Hero Class'}
            className="relative shrink-0 w-11 h-11 sm:w-14 sm:h-14 flex items-center justify-center active:scale-95 transition-transform"
          >
            <div
              className="hex-clip absolute inset-0"
              style={{
                background: activeAdv
                  ? `linear-gradient(180deg, ${activeAdv.glow}, ${activeAdv.accent}, #1e1b4b)`
                  : 'linear-gradient(180deg, #e8bf60, #a37523, #4f340c)',
              }}
            />
            <div className="hex-clip absolute inset-[3px] bg-[#161826] flex items-center justify-center overflow-hidden">
              {portrait && (
                <img src={portrait} alt={activeAdv ? activeAdv.name : heroClass} className="w-full h-full object-cover pixelated" />
              )}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 bg-[#0f1320] border border-[#d6a949] px-1 rounded text-[9px] font-pixel text-[#fde68a] tabular-nums leading-tight">
              {hud.level}
            </span>
          </button>

          <div className="flex flex-col gap-[3px] flex-1 min-w-0">
            {hud.shield > 0 && (
              <div className="text-[8px] sm:text-[9px] font-pixel text-[#e9d5ff] leading-none tabular-nums truncate">
                SHD {compactNum(hud.shield)}
              </div>
            )}
            <div className="relative h-4 sm:h-[18px] bg-[#0b0d16] border border-[#4c5472] rounded-sm overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#991b1b] via-[#dc2626] to-[#ef4444] transition-all duration-100"
                style={{ width: `${hpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-pixel text-[8px] sm:text-[10px] text-white drop-shadow-[0_1px_1px_#000] tabular-nums whitespace-nowrap px-1">
                {compactNum(hud.hp)}/{compactNum(hud.maxHp)}
              </span>
            </div>
            <div className="relative h-3 sm:h-[14px] bg-[#0b0d16] border border-[#3e4c6b] rounded-sm overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#38bdf8] transition-all duration-100"
                style={{ width: `${mpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-pixel text-[7px] sm:text-[9px] text-sky-100 drop-shadow-[0_1px_1px_#000] tabular-nums whitespace-nowrap px-1">
                {compactNum(hud.mp)}/{compactNum(hud.maxMp)}
              </span>
            </div>
            <div className="h-[4px] bg-[#0b0d16] border border-[#2d3247] rounded-sm overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#7c3aed] to-[#c084fc]"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Currency + Minimal Combat Actions + SINGLE Main Menu Button */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5 shrink-0">
          <div className="flex items-center gap-2 bg-[#0e111ccc] backdrop-blur-sm border border-[#3c425c] px-2 py-1 rounded">
            <span className="flex items-center gap-1 font-pixel text-[9px] sm:text-[11px] text-[#fde047] tabular-nums whitespace-nowrap">
              <span className="inline-block w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#f59e0b] border border-[#fef08a] shrink-0" />
              {compactNum(hud.gold)}
            </span>
            <span className="flex items-center gap-1 font-pixel text-[9px] sm:text-[11px] text-[#7dd3fc] tabular-nums whitespace-nowrap">
              <span className="inline-block w-2 h-2 sm:w-2.5 sm:h-2.5 rotate-45 bg-[#38bdf8] border border-[#e0f2fe] shrink-0" />
              {compactNum(hud.diamonds)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {mode === 'battle' && (
              <button
                onClick={onTogglePause}
                aria-label="Pause"
                className="rpg-btn-stone w-9 h-9 rounded flex items-center justify-center text-slate-100"
              >
                {hud.paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
            <button
              onClick={onToggleMute}
              aria-label="Toggle Sound"
              className="rpg-btn-stone w-9 h-9 rounded flex items-center justify-center text-slate-100"
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button
              onClick={onOpenSettings}
              aria-label="Settings"
              title="Settings"
              className="rpg-btn-stone w-9 h-9 rounded flex items-center justify-center text-slate-100"
            >
              <Settings size={16} />
            </button>
            <button
              onClick={onOpenMenu}
              aria-label="Menu"
              className="relative rpg-btn-stone h-9 px-2.5 rounded border-[#d6a949] flex items-center gap-1 text-[#fde68a] font-pixel text-[10px] whitespace-nowrap"
            >
              <Menu size={16} />
              <span className="hidden min-[400px]:inline">Menu</span>
              {(hud.skillPoints > 0 || claimableQuests > 0) && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-[#0b0e18] shadow-[0_0_6px_#facc15]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Location + Wave info strip (or Town Name + Unique Facilities strip) */}
      <div className="flex flex-col items-center mt-1 px-2 gap-1">
        {mode === 'battle' && (
          <div className="flex items-center gap-1.5 sm:gap-2 max-w-full bg-[#0d101ad6] border border-[#3a4058] px-2.5 py-0.5 rounded font-pixel text-[8px] sm:text-[10px] tabular-nums">
            <span className="shrink-0" style={{ color: DIFFICULTY_META[hud.difficulty].color }}>
              {DIFFICULTY_META[hud.difficulty].label}
            </span>
            <span className="text-slate-500 shrink-0">·</span>
            <span className="text-slate-100 truncate max-w-[115px] sm:max-w-[230px]">
              #{hud.locationId} {hud.locationName}
            </span>
            <span className="text-slate-500 shrink-0">·</span>
            <span className="text-amber-300 shrink-0">
              W{hud.wave}/{hud.totalWaves}
            </span>
            <span className="text-slate-500 shrink-0">·</span>
            <span className="text-rose-300 shrink-0">
              {hud.enemiesRemaining}
            </span>
          </div>
        )}

        {mode === 'town' && (() => {
          const town = getTown(hud.currentTownId);
          const facilityMeta: Record<TownStationId, { label: string; color: string }> = {
            shop: { label: 'Shop', color: '#38bdf8' },
            smith: { label: 'Smith', color: '#fb923c' },
            gems: { label: 'Gems', color: '#c084fc' },
            classes: { label: 'Class', color: '#fde047' },
            quests: { label: 'Quests', color: '#4ade80' },
            map: { label: 'Map', color: '#f87171' },
          };
          return (
            <div className="pointer-events-auto flex flex-col items-center gap-1 max-w-full">
              <div
                className="flex items-center gap-1.5 bg-[#0d101ae6] border px-2.5 py-0.5 rounded font-pixel text-[8px] sm:text-[10px]"
                style={{ borderColor: town.accent }}
              >
                <span style={{ color: town.glow }}>{town.name}</span>
                <span className="text-slate-500 hidden sm:inline">·</span>
                <span className="text-slate-300 hidden sm:inline">{town.subtitle}</span>
              </div>
              {onOpenStation && (
                <div className="flex flex-wrap items-center justify-center gap-1">
                  {town.facilities
                    .filter((f) => f !== 'map')
                    .map((f) => {
                      const fm = facilityMeta[f];
                      const showDot = f === 'quests' && claimableQuests > 0;
                      return (
                        <button
                          key={f}
                          onClick={() => onOpenStation(f)}
                          className="relative px-2 py-1 rounded bg-[#0e121ee6] border border-[#3a425e] font-pixel text-[8px] sm:text-[9px] active:scale-95 whitespace-nowrap"
                          style={{ color: fm.color }}
                        >
                          {fm.label}
                          {showDot && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-300 border border-[#0b0e18] text-[7px] text-[#0b0e18] flex items-center justify-center">
                              !
                            </span>
                          )}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>
          );
        })()}

        {/* Active Buffs + Combo */}
        {(hud.buffs.length > 0 || hud.combo >= 4) && mode === 'battle' && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 font-pixel text-[8px] sm:text-[9px]">
            {hud.buffs.map((b) => (
              <span
                key={b.id}
                className="bg-[#0b0e18cc] border border-[#3e4666] px-1.5 py-0.5 rounded tabular-nums whitespace-nowrap"
                style={{ color: b.color }}
              >
                {b.label} {Math.ceil(b.remaining)}s
              </span>
            ))}
            {hud.combo >= 4 && (
              <span className="text-[#facc15] drop-shadow-[0_1px_2px_#000] tabular-nums whitespace-nowrap">
                {hud.combo} HIT
              </span>
            )}
          </div>
        )}

        {/* Boss HP Bar */}
        {hud.boss && mode === 'battle' && (
          <div className="w-[86%] max-w-[380px] mt-0.5">
            <div className="flex justify-between gap-2 font-pixel text-[8px] sm:text-[9px] px-0.5 mb-0.5">
              <span className={`truncate ${hud.boss.defective ? 'text-fuchsia-300' : 'text-amber-300'}`}>
                {hud.boss.name}
              </span>
              <span className="text-white tabular-nums shrink-0">
                {compactNum(hud.boss.hp)} / {compactNum(hud.boss.maxHp)}
              </span>
            </div>
            <div className="relative h-3 bg-[#090912] border-2 border-[#b88930] rounded-sm overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-[#fef08a] transition-all duration-150"
                style={{ width: `${Math.max(0, (hud.boss.trailHp / hud.boss.maxHp) * 100)}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#7f1d1d] via-[#dc2626] to-[#f43f5e]"
                style={{ width: `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Transient Wave / Boss Banner */}
        {hud.bannerText && (
          <div className="mt-1.5 font-pixel text-xs sm:text-base text-[#fde68a] tracking-wider drop-shadow-[0_2px_4px_#000] text-center">
            {hud.bannerText}
          </div>
        )}
      </div>
    </div>
  );
}

interface MainMenuModalProps {
  open: boolean;
  mode: GameMode;
  heroClass: HeroClass;
  skillPoints: number;
  onClose: () => void;
  onSelectPanel: (panel: OverlayPanel) => void;
  onGoTown: () => void;
  onRestartStage: () => void;
  onPlayStage: () => void;
  onOpenSettings: () => void;
}

export function MainMenuModal({
  open,
  mode,
  heroClass,
  skillPoints,
  onClose,
  onSelectPanel,
  onGoTown,
  onRestartStage,
  onPlayStage,
  onOpenSettings,
}: MainMenuModalProps) {
  if (!open) return null;

  const entries: { id: OverlayPanel; label: string; desc: string; icon: typeof Map; color: string }[] = [
    { id: 'map', label: 'World Map', desc: '5 towns · 100 stages', icon: Map, color: 'text-amber-300' },
    { id: 'quests', label: 'Town Quests', desc: 'NPC story rewards', icon: ScrollText, color: 'text-lime-300' },
    { id: 'inventory', label: 'Gear & Bag', desc: 'Compare · equip', icon: Backpack, color: 'text-sky-300' },
    { id: 'smith', label: 'Blacksmith', desc: 'Enhance · reforge', icon: Hammer, color: 'text-orange-300' },
    { id: 'gems', label: 'Gem Shrine', desc: 'Fuse 3→1 gems', icon: Gem, color: 'text-purple-300' },
    { id: 'shop', label: 'Merchant', desc: 'Potions & crates', icon: Store, color: 'text-emerald-300' },
    { id: 'classes', label: 'Classes', desc: CLASS_META[heroClass].name, icon: Users, color: 'text-rose-300' },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 safe-bottom">
      <div className="rpg-panel w-full sm:w-[92%] max-w-md rounded-t-2xl sm:rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#343b55]">
          <div className="flex items-center gap-2">
            <Menu size={18} className="text-[#fde047]" />
            <h2 className="font-pixel text-sm text-[#fde68a]">Menu</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Menu"
            className="rpg-btn-stone w-9 h-9 rounded flex items-center justify-center text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Featured Skill Tree & Battle Loadout button */}
        <button
          onClick={() => onSelectPanel('skills')}
          className="w-full min-h-[56px] px-3.5 py-2.5 rounded-lg bg-gradient-to-r from-[#251b45] via-[#1c2342] to-[#17283b] border-2 border-amber-400/80 flex items-center justify-between gap-2 text-left active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles size={20} className="text-amber-300 shrink-0" />
            <div className="min-w-0">
              <div className="font-pixel text-[11px] text-amber-200 truncate">Skill Tree</div>
              <div className="text-[10px] text-slate-300 truncate">
                Unlock skills &amp; swap battle slots
              </div>
            </div>
          </div>
          {skillPoints > 0 && (
            <span className="shrink-0 px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300 font-pixel text-[9px] text-amber-200 tabular-nums">
              {skillPoints} SP
            </span>
          )}
        </button>

        {/* Outside Town notice */}
        {mode !== 'town' && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-950/40 border border-amber-500/40 text-[10px] text-amber-200 leading-tight">
            <Lock size={12} className="shrink-0 text-amber-300" />
            <span>Town services &amp; hero switching are only available in Town.</span>
          </div>
        )}

        {/* All non-combat RPG menus consolidated cleanly in a 2x3 grid */}
        <div className="grid grid-cols-2 gap-2">
          {entries.map((item) => {
            const Icon = item.icon;
            const isTownOnly =
              item.id === 'quests' ||
              item.id === 'smith' ||
              item.id === 'gems' ||
              item.id === 'shop' ||
              item.id === 'classes';
            const locked = isTownOnly && mode !== 'town';
            return (
              <button
                key={item.id}
                disabled={locked}
                onClick={() => {
                  if (!locked) onSelectPanel(item.id);
                }}
                className={`rpg-btn-stone min-h-[60px] px-3 py-2 rounded-lg flex items-center gap-2.5 text-left ${
                  locked ? 'opacity-45 cursor-not-allowed' : ''
                }`}
              >
                <div className="relative shrink-0">
                  <Icon size={20} className={locked ? 'text-slate-400' : item.color} />
                  {locked && (
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#0b0e18] border border-slate-500 flex items-center justify-center">
                      <Lock size={8} className="text-amber-300" />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className={`font-pixel text-[10px] truncate ${locked ? 'text-slate-300' : 'text-white'}`}>
                    {item.label}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {locked ? 'Town only' : item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Mode Actions */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {mode === 'battle' ? (
            <>
              <button
                onClick={onRestartStage}
                className="rpg-btn-stone h-11 rounded-lg font-pixel text-[10px] text-slate-100 flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={14} /> Restart
              </button>
              <button
                onClick={onGoTown}
                className="rpg-btn-stone h-11 rounded-lg font-pixel text-[10px] text-amber-200 flex items-center justify-center gap-1.5"
              >
                <Home size={14} /> Town
              </button>
            </>
          ) : (
            <button
              onClick={onPlayStage}
              className="col-span-2 h-11 rounded-lg bg-gradient-to-b from-amber-500 to-amber-700 border-2 border-amber-300 font-pixel text-[11px] text-white flex items-center justify-center gap-2 active:scale-95"
            >
              <Swords size={15} /> Play Stage
            </button>
          )}
        </div>

        <button
          onClick={onOpenSettings}
          className="rpg-btn-stone w-full h-11 rounded-lg font-pixel text-[10px] text-amber-200 flex items-center justify-center gap-1.5"
        >
          <Settings size={14} /> Settings &amp; Reset
        </button>

        <button
          onClick={onClose}
          className="w-full h-11 rounded-lg bg-gradient-to-b from-emerald-600 to-emerald-800 border-2 border-emerald-400 font-pixel text-[11px] text-white flex items-center justify-center gap-1.5 active:scale-95"
        >
          <Play size={14} /> Resume
        </button>
      </div>
    </div>
  );
}

interface SettingsModalProps {
  open: boolean;
  muted: boolean;
  heroClass: HeroClass;
  heroLevel: number;
  mode: GameMode;
  onClose: () => void;
  onToggleMute: () => void;
  onGoTitle: () => void;
  onResetHero: () => void;
  onResetAll: () => void;
  onActivateDemo: () => void;
}

export function SettingsModal({
  open,
  muted,
  heroClass,
  heroLevel,
  mode,
  onClose,
  onToggleMute,
  onGoTitle,
  onResetHero,
  onResetAll,
  onActivateDemo,
}: SettingsModalProps) {
  const [confirmMode, setConfirmMode] = useState<'none' | 'demo' | 'hero' | 'all'>('none');

  if (!open) return null;

  const className = CLASS_META[heroClass].name;

  const handleClose = () => {
    setConfirmMode('none');
    onClose();
  };

  const handleGoTitle = () => {
    setConfirmMode('none');
    onGoTitle();
  };

  const handleConfirmHero = () => {
    setConfirmMode('none');
    onResetHero();
  };

  const handleConfirmAll = () => {
    setConfirmMode('none');
    onResetAll();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 safe-bottom">
      <div className="rpg-panel w-full sm:w-[92%] max-w-md rounded-t-2xl sm:rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#343b55]">
          <div className="flex items-center gap-2">
            <Settings size={18} className="text-[#fde047]" />
            <h2 className="font-pixel text-sm text-[#fde68a]">Settings &amp; Reset</h2>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close Settings"
            className="rpg-btn-stone w-9 h-9 rounded flex items-center justify-center text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Audio & Navigation */}
        <div className="space-y-2">
          <button
            onClick={onToggleMute}
            className="rpg-btn-stone w-full min-h-[48px] px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-2 text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {muted ? (
                <VolumeX size={18} className="text-rose-300 shrink-0" />
              ) : (
                <Volume2 size={18} className="text-emerald-300 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="font-pixel text-[10px] text-white">Sound Effects</div>
                <div className="text-[10px] text-slate-300">Combat, loot &amp; UI audio</div>
              </div>
            </div>
            <span
              className={`shrink-0 px-2 py-0.5 rounded font-pixel text-[9px] border ${
                muted
                  ? 'bg-rose-950/60 border-rose-500/70 text-rose-200'
                  : 'bg-emerald-950/60 border-emerald-500/70 text-emerald-200'
              }`}
            >
              {muted ? 'OFF' : 'ON'}
            </span>
          </button>

          {mode !== 'title' && (
            <button
              onClick={handleGoTitle}
              className="rpg-btn-stone w-full min-h-[48px] px-3.5 py-2.5 rounded-lg flex items-center gap-2.5 text-left"
            >
              <Home size={18} className="text-amber-300 shrink-0" />
              <div className="min-w-0">
                <div className="font-pixel text-[10px] text-amber-200">Title Screen</div>
                <div className="text-[10px] text-slate-300">Progress is saved automatically</div>
              </div>
            </button>
          )}
        </div>

        {/* Demo Mode */}
        <div className="pt-2 border-t border-[#343b55] space-y-2">
          <div className="font-pixel text-[9px] text-fuchsia-300 uppercase tracking-wider px-0.5">
            Demo &amp; Testing
          </div>
          {confirmMode === 'demo' ? (
            <div className="p-3 rounded-lg bg-fuchsia-950/45 border border-fuchsia-400/80 space-y-2.5">
              <div className="text-[11px] text-fuchsia-100 leading-snug">
                Activate <span className="font-bold text-amber-300">Demo Mode</span> for all 12 heroes? Grants <span className="font-bold">Lv.30</span>, <span className="font-bold">99,999</span> Gold/Shards/SP, unlocks all Advanced Classes &amp; <span className="font-bold text-rose-300">Abyssal Sovereign</span>!
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setConfirmMode('none')}
                  className="rpg-btn-stone h-10 rounded-lg font-pixel text-[10px] text-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setConfirmMode('none');
                    onActivateDemo();
                  }}
                  className="h-10 rounded-lg bg-gradient-to-b from-fuchsia-600 to-purple-800 border-2 border-amber-300 font-pixel text-[10px] text-white active:scale-95"
                >
                  Activate Demo
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmMode('demo')}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-gradient-to-r from-[#261136] to-[#1e1233] border border-fuchsia-400/70 hover:border-amber-300 flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform"
            >
              <Sparkles size={18} className="text-amber-300 shrink-0" />
              <div className="min-w-0">
                <div className="font-pixel text-[10px] text-amber-200 truncate">
                  Demo Mode (Unlock All)
                </div>
                <div className="text-[10px] text-slate-300 truncate">
                  Lv.30 · 99,999 Gold/Shards/SP · All Classes
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Reset Zone */}
        <div className="pt-2 border-t border-[#343b55] space-y-2">
          <div className="font-pixel text-[9px] text-rose-300 uppercase tracking-wider px-0.5">
            Reset Data
          </div>

          {confirmMode === 'hero' ? (
            <div className="p-3 rounded-lg bg-amber-950/45 border border-amber-500/70 space-y-2.5">
              <div className="text-[11px] text-amber-100 leading-snug">
                Reset <span className="font-bold text-amber-300">{className} (Lv.{heroLevel})</span> back to Lv.1 with starter gear? Other heroes stay safe.
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setConfirmMode('none')}
                  className="rpg-btn-stone h-10 rounded-lg font-pixel text-[10px] text-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmHero}
                  className="h-10 rounded-lg bg-gradient-to-b from-amber-600 to-amber-800 border-2 border-amber-300 font-pixel text-[10px] text-white active:scale-95"
                >
                  Yes, Reset
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmMode('hero')}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#261e12] border border-amber-600/60 hover:border-amber-400 flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform"
            >
              <RotateCcw size={18} className="text-amber-300 shrink-0" />
              <div className="min-w-0">
                <div className="font-pixel text-[10px] text-amber-200 truncate">
                  Reset {className}
                </div>
                <div className="text-[10px] text-slate-300 truncate">
                  Restart Lv.{heroLevel} hero from scratch
                </div>
              </div>
            </button>
          )}

          {confirmMode === 'all' ? (
            <div className="p-3 rounded-lg bg-rose-950/55 border border-rose-500/80 space-y-2.5">
              <div className="text-[11px] text-rose-100 leading-snug">
                Delete <span className="font-bold text-rose-300">all 12 heroes</span>, items, Skill Books, gold, quests, and stages permanently?
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setConfirmMode('none')}
                  className="rpg-btn-stone h-10 rounded-lg font-pixel text-[10px] text-slate-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmAll}
                  className="h-10 rounded-lg bg-gradient-to-b from-rose-600 to-rose-800 border-2 border-rose-300 font-pixel text-[10px] text-white active:scale-95"
                >
                  Delete All
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmMode('all')}
              className="w-full min-h-[48px] px-3.5 py-2.5 rounded-lg bg-[#2a131a] border border-rose-600/60 hover:border-rose-400 flex items-center gap-2.5 text-left active:scale-[0.98] transition-transform"
            >
              <Trash2 size={18} className="text-rose-300 shrink-0" />
              <div className="min-w-0">
                <div className="font-pixel text-[10px] text-rose-200 truncate">Reset All Data</div>
                <div className="text-[10px] text-slate-300 truncate">
                  Wipe every hero, item &amp; progress
                </div>
              </div>
            </button>
          )}
        </div>

        <button
          onClick={handleClose}
          className="w-full h-11 rounded-lg bg-gradient-to-b from-emerald-600 to-emerald-800 border-2 border-emerald-400 font-pixel text-[11px] text-white flex items-center justify-center gap-1.5 active:scale-95"
        >
          Done
        </button>
      </div>
    </div>
  );
}

interface ControlsProps {
  heroClass: HeroClass;
  hud: HudSnapshot;
  mode: GameMode;
  isPortrait: boolean;
  onMoveLeft: (down: boolean) => void;
  onMoveRight: (down: boolean) => void;
  onJumpDown: () => void;
  onJumpUp: () => void;
  onSkillHeld: (idx: number, held: boolean) => void;
  onTriggerFusion: () => void;
  onUsePotion: (kind: 'hp' | 'mp') => void;
  onOpenMap: () => void;
  onTownInteract: () => void;
}

export function TouchControls({
  heroClass,
  hud,
  mode,
  isPortrait,
  onMoveLeft,
  onMoveRight,
  onJumpDown,
  onJumpUp,
  onSkillHeld,
  onTriggerFusion,
  onUsePotion,
  onOpenMap,
  onTownInteract,
}: ControlsProps) {
  const activeAdv =
    hud.advancedClass && ADVANCED_CLASSES[hud.advancedClass]?.baseClass === heroClass
      ? ADVANCED_CLASSES[hud.advancedClass]
      : null;
  const allClassSkills = activeAdv ? activeAdv.skills : CLASS_META[heroClass].skills;
  const fallbackIds = getDefaultEquippedSkills(heroClass);
  const skills: SkillDef[] = activeAdv
    ? activeAdv.skills
    : [0, 1, 2, 3, 4].map((slot) => {
        const id = hud.equippedSkillIds?.[slot] ?? fallbackIds[slot];
        return allClassSkills.find((s) => s.id === id) ?? allClassSkills[slot] ?? allClassSkills[0];
      });
  const dpadRef = useRef<HTMLDivElement>(null);
  const dpadPointerIdRef = useRef<number | null>(null);
  const [activeDir, setActiveDir] = useState<'none' | 'left' | 'right'>('none');

  const updateDpadFromClientX = (clientX: number) => {
    const el = dpadRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = clientX - rect.left;
    if (relX < rect.width * 0.5) {
      setActiveDir('left');
      onMoveLeft(true);
      onMoveRight(false);
    } else {
      setActiveDir('right');
      onMoveLeft(false);
      onMoveRight(true);
    }
  };

  const handleDpadDown = (e: React.PointerEvent) => {
    e.preventDefault();
    dpadPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    updateDpadFromClientX(e.clientX);
  };

  const handleDpadMove = (e: React.PointerEvent) => {
    if (dpadPointerIdRef.current !== e.pointerId) return;
    updateDpadFromClientX(e.clientX);
  };

  const clearDpad = (e?: React.PointerEvent) => {
    if (e && dpadPointerIdRef.current !== null && e.pointerId !== dpadPointerIdRef.current) return;
    dpadPointerIdRef.current = null;
    setActiveDir('none');
    onMoveLeft(false);
    onMoveRight(false);
  };

  const renderSkillButton = (
    skill: SkillDef,
    idx: number,
    sizePx: number,
    rightPx: number,
    bottomPx: number
  ) => {
    const cd = hud.skillCooldowns[idx] ?? 0;
    const maxCd = hud.skillMaxCooldowns[idx] ?? skill.cooldown;
    const onCd = cd > 0.05;
    const lowMana = hud.mp < skill.manaCost;
    const pct = maxCd > 0 ? Math.min(100, (cd / maxCd) * 100) : 0;
    const isFusionPrimed = mode === 'battle' && hud.fusionPrimedSkillId === skill.id;
    const isFusionEx = mode === 'battle' && hud.fusionNextSkillId === skill.id && !onCd;
    const isFusionAny =
      mode === 'battle' &&
      Boolean(hud.fusionPrimedSkillId) &&
      skill.manaCost > 0 &&
      skill.id !== hud.fusionPrimedSkillId &&
      !isFusionEx &&
      !onCd;

    return (
      <button
        key={skill.id}
        aria-label={skill.name}
        style={{
          position: 'absolute',
          width: `${sizePx}px`,
          height: `${sizePx}px`,
          right: `${rightPx}px`,
          bottom: `${bottomPx}px`,
          borderColor: onCd
            ? '#3e445c'
            : isFusionEx
            ? '#fde047'
            : isFusionAny
            ? '#67e8f9'
            : isFusionPrimed
            ? '#f59e0b'
            : lowMana
            ? '#334155'
            : skill.accent,
          boxShadow: onCd
            ? 'inset 0 2px 6px rgba(0,0,0,0.65)'
            : isFusionEx
            ? '0 0 18px #fde047cc, 0 0 8px #f59e0b, inset 0 2px 0 rgba(255,255,255,0.35)'
            : isFusionAny
            ? '0 0 14px #22d3eeaa, inset 0 2px 0 rgba(255,255,255,0.28)'
            : activeAdv
            ? `0 0 0 2px ${activeAdv.glow}99, 0 0 16px ${activeAdv.accent}aa, inset 0 2px 0 rgba(255,255,255,0.35)`
            : `0 0 10px ${skill.accent}66, inset 0 2px 0 rgba(255,255,255,0.22)`,
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
          onSkillHeld(idx, true);
        }}
        onPointerUp={() => onSkillHeld(idx, false)}
        onPointerCancel={() => onSkillHeld(idx, false)}
        onLostPointerCapture={() => onSkillHeld(idx, false)}
        className={`rounded-full border-[2.5px] flex items-center justify-center active:scale-90 transition-transform select-none touch-none ${
          activeAdv
            ? 'bg-gradient-to-b from-[#2e1a47] via-[#1b1430] to-[#0a0914]'
            : 'bg-gradient-to-b from-[#252b42] to-[#111420]'
        } ${
          lowMana && !onCd ? 'opacity-65' : ''
        } ${isFusionEx ? 'animate-pulse' : ''}`}
      >
        {activeAdv && !isFusionEx && !isFusionAny && !isFusionPrimed && !onCd && (
          <span
            aria-hidden="true"
            className="absolute -top-[5px] w-2 h-2 rotate-45 pointer-events-none"
            style={{
              backgroundColor: activeAdv.glow,
              boxShadow: `0 0 6px ${activeAdv.accent}`,
              border: `1px solid ${activeAdv.accent}`,
            }}
          />
        )}
        {isFusionEx && (
          <span className="absolute -top-[11px] px-1.5 py-[1px] rounded bg-amber-400 border border-[#0f172a] font-pixel text-[6px] sm:text-[7px] text-[#0b0e18] leading-none pointer-events-none">
            EX
          </span>
        )}
        {isFusionAny && (
          <span className="absolute -top-[11px] px-1 py-[1px] rounded bg-cyan-400 border border-[#0f172a] font-pixel text-[6px] sm:text-[7px] text-[#0b0e18] leading-none pointer-events-none">
            LINK
          </span>
        )}
        {isFusionPrimed && (
          <span className="absolute -top-[11px] px-1 py-[1px] rounded bg-amber-600 border border-[#fde68a] font-pixel text-[6px] sm:text-[7px] text-white leading-none pointer-events-none">
            1ST
          </span>
        )}
        <div className={`${onCd ? 'opacity-35' : ''} scale-90 sm:scale-100 pointer-events-none`}>
          <SkillIconSvg icon={skill.icon} color={onCd ? '#94a3b8' : skill.glow} />
        </div>
        {onCd && (
          <>
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `conic-gradient(rgba(0,0,0,0.74) ${pct * 3.6}deg, transparent 0deg)`,
              }}
            />
            <span className="absolute font-pixel text-[10px] text-white drop-shadow-[0_1px_2px_#000] tabular-nums pointer-events-none">
              {cd >= 1 ? Math.ceil(cd) : cd.toFixed(1)}
            </span>
          </>
        )}
        <span
          className="absolute -bottom-[7px] px-1 py-[1px] rounded font-pixel text-[7px] sm:text-[8px] border tabular-nums leading-none pointer-events-none"
          style={{
            backgroundColor: skill.manaCost === 0 ? '#0f172a' : '#082f49',
            borderColor: lowMana ? '#ef4444' : skill.accent,
            color: lowMana ? '#fca5a5' : '#e0f2fe',
          }}
        >
          {skill.manaCost}
        </span>
      </button>
    );
  };

  const renderFusionButton = () => {
    const f = hud.fusionReady;
    if (mode !== 'battle' || !f) return null;
    const pct = Math.max(0, Math.min(100, (f.remaining / Math.max(0.1, f.maxDuration)) * 100));
    return (
      <button
        onPointerDown={(e) => {
          e.preventDefault();
          onTriggerFusion();
        }}
        aria-label={`Fusion: ${f.name}`}
        className="pointer-events-auto relative flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 bg-[#14172a]/95 border-2 active:scale-90 transition-transform select-none touch-none animate-pulse"
        style={{
          borderColor: f.isSignature ? '#fde047' : f.accent,
          boxShadow: `0 0 22px ${f.accent}bb, 0 0 10px ${f.glow}88`,
        }}
      >
        <div className="relative w-10 h-10 rounded-full flex items-center justify-center shrink-0">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(${f.accent} ${pct * 3.6}deg, rgba(15,23,42,0.85) 0deg)`,
            }}
          />
          <div className="relative w-8 h-8 rounded-full bg-[#0d101c] flex items-center justify-center">
            <div className="scale-90 pointer-events-none">
              <SkillIconSvg icon={f.icon} color={f.glow} />
            </div>
          </div>
          {f.secondIcon && (
            <div
              className="absolute -bottom-0.5 -left-0.5 w-4 h-4 rounded-full bg-[#0d101c] border flex items-center justify-center pointer-events-none"
              style={{ borderColor: f.secondAccent ?? '#fde047' }}
            >
              <div className="scale-[0.48]">
                <SkillIconSvg icon={f.secondIcon} color={f.secondAccent ?? '#fde047'} />
              </div>
            </div>
          )}
        </div>
        <div className="text-left leading-tight pointer-events-none">
          <div className="font-pixel text-[7px] text-[#fde047] tracking-wider">
            {f.isSignature ? 'EX FUSION' : 'FUSION'}
          </div>
          <div className="font-pixel text-[9px] sm:text-[10px] text-white whitespace-nowrap max-w-[110px] truncate">
            {f.shortName}
          </div>
        </div>
      </button>
    );
  };

  if (isPortrait) {
    // ===== ULTRA-CLEAN PORTRAIT COMBAT DECK (Pure combat controls — more room for the battle!) =====
    return (
      <div className="relative z-20 flex items-end justify-between gap-2 bg-gradient-to-b from-[#171b2b] via-[#101320] to-[#0a0c14] border-t-2 border-[#474e6d] px-3 pt-3 pb-3.5 safe-bottom w-full">
        {/* Floating Fusion Trigger Button cleanly above the right skill arc */}
        {hud.fusionReady && mode === 'battle' && (
          <div className="absolute -top-[62px] right-3 z-30">{renderFusionButton()}</div>
        )}
        {/* Left Column: Combat Potions stacked cleanly ABOVE the D-Pad */}
        <div className="flex flex-col gap-3 shrink-0 pb-1">
          {mode === 'battle' && (
            <div className="flex items-center gap-2">
              <button
                onPointerDown={(e) => {
                  e.preventDefault();
                  onUsePotion('hp');
                }}
                aria-label="HP Potion"
                className="rpg-btn-stone h-10 flex-1 min-w-[58px] px-2 rounded-full flex items-center justify-center gap-1.5 border-rose-500/85"
              >
                <span className="w-3 h-3 rounded-full bg-gradient-to-t from-red-700 to-rose-400 border border-rose-200 shrink-0" />
                <span className="font-pixel text-[10px] text-rose-100 tabular-nums">
                  {hud.hpPotions}
                </span>
              </button>
              <button
                onPointerDown={(e) => {
                  e.preventDefault();
                  onUsePotion('mp');
                }}
                aria-label="MP Potion"
                className="rpg-btn-stone h-10 flex-1 min-w-[58px] px-2 rounded-full flex items-center justify-center gap-1.5 border-sky-500/85"
              >
                <span className="w-3 h-3 rounded-full bg-gradient-to-t from-sky-700 to-cyan-300 border border-sky-200 shrink-0" />
                <span className="font-pixel text-[10px] text-sky-100 tabular-nums">
                  {hud.mpPotions}
                </span>
              </button>
            </div>
          )}

          {/* Sliding Dual Stone Arrow Pad */}
          <div
            ref={dpadRef}
            onPointerDown={handleDpadDown}
            onPointerMove={handleDpadMove}
            onPointerUp={clearDpad}
            onPointerCancel={clearDpad}
            onLostPointerCapture={clearDpad}
            className="flex items-center gap-2 touch-none select-none shrink-0"
          >
            <div
              data-active={activeDir === 'left'}
              className="rpg-btn-stone w-[62px] h-[68px] min-[400px]:w-[68px] min-[400px]:h-[72px] rounded-xl flex items-center justify-center pointer-events-none"
            >
              <ArrowLeft size={30} className="text-[#fde68a]" strokeWidth={2.6} />
            </div>
            <div
              data-active={activeDir === 'right'}
              className="rpg-btn-stone w-[62px] h-[68px] min-[400px]:w-[68px] min-[400px]:h-[72px] rounded-xl flex items-center justify-center pointer-events-none"
            >
              <ArrowRight size={30} className="text-[#fde68a]" strokeWidth={2.6} />
            </div>
          </div>
        </div>

        {/* Right Side: Pure Combat Skill Arc + Jump (or Town Interact/Deploy) */}
        {mode === 'town' ? (
          <div className="flex flex-col gap-2 flex-1 max-w-[190px] pb-1">
            <button
              onClick={onTownInteract}
              className="rpg-btn-stone h-12 w-full rounded-lg border-amber-400/90 font-pixel text-[10px] text-amber-200 whitespace-nowrap"
            >
              Enter Building
            </button>
            <button
              onClick={onOpenMap}
              className="h-12 w-full rounded-lg bg-gradient-to-b from-[#d97706] to-[#92400e] border-2 border-[#fde047] font-pixel text-[10px] text-white active:scale-95 whitespace-nowrap"
            >
              Play Stage
            </button>
          </div>
        ) : (
          <div className="relative w-[176px] h-[166px] shrink-0">
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // ignore
                }
                onJumpDown();
              }}
              onPointerUp={onJumpUp}
              onPointerCancel={onJumpUp}
              onLostPointerCapture={onJumpUp}
              aria-label="Jump"
              style={{ position: 'absolute', right: '0px', bottom: '0px', width: '62px', height: '62px' }}
              className="rpg-btn-stone rounded-full flex items-center justify-center touch-none"
            >
              <ArrowUp size={29} className="text-[#fde68a]" strokeWidth={2.8} />
            </button>

            {renderSkillButton(skills[0], 0, 52, 70, 4)}
            {renderSkillButton(skills[1], 1, 45, 128, 38)}
            {renderSkillButton(skills[2], 2, 45, 114, 94)}
            {renderSkillButton(skills[3], 3, 45, 59, 118)}
            {renderSkillButton(skills[4], 4, 48, 2, 84)}
          </div>
        )}
      </div>
    );
  }

  // ===== ULTRA-CLEAN LANDSCAPE / DESKTOP FLOATING COMBAT CONTROLS =====
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 p-3 sm:p-4 safe-bottom">
      {/* Floating Fusion Trigger Button cleanly above the skill arc */}
      {hud.fusionReady && mode === 'battle' && (
        <div className="fixed right-4 bottom-[204px] z-30">{renderFusionButton()}</div>
      )}
      {/* Left: Pure Movement Arrows */}
      <div
        ref={dpadRef}
        onPointerDown={handleDpadDown}
        onPointerMove={handleDpadMove}
        onPointerUp={clearDpad}
        onPointerCancel={clearDpad}
        onLostPointerCapture={clearDpad}
        className="pointer-events-auto flex items-center gap-2.5 opacity-92 touch-none shrink-0"
      >
        <div
          data-active={activeDir === 'left'}
          className="rpg-btn-stone w-16 h-14 rounded-xl flex items-center justify-center pointer-events-none"
        >
          <ArrowLeft size={28} className="text-[#fde68a]" strokeWidth={2.5} />
        </div>
        <div
          data-active={activeDir === 'right'}
          className="rpg-btn-stone w-16 h-14 rounded-xl flex items-center justify-center pointer-events-none"
        >
          <ArrowRight size={28} className="text-[#fde68a]" strokeWidth={2.5} />
        </div>
      </div>

      {/* Right: Potions + Skill Arc + Jump */}
      <div className="pointer-events-auto flex items-end gap-2.5 shrink-0">
        {mode === 'battle' && (
          <div className="flex flex-col gap-2 mb-1">
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onUsePotion('hp');
              }}
              aria-label="HP Potion"
              className="rpg-btn-stone h-10 px-2.5 rounded-full flex items-center gap-1.5 border-rose-500/85"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shrink-0" />
              <span className="font-pixel text-[10px] text-rose-100 tabular-nums">{hud.hpPotions}</span>
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                onUsePotion('mp');
              }}
              aria-label="MP Potion"
              className="rpg-btn-stone h-10 px-2.5 rounded-full flex items-center gap-1.5 border-sky-500/85"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-sky-300 shrink-0" />
              <span className="font-pixel text-[10px] text-sky-100 tabular-nums">{hud.mpPotions}</span>
            </button>
          </div>
        )}
        {mode === 'town' ? (
          <div className="flex items-center gap-2">
            <button
              onClick={onTownInteract}
              className="rpg-btn-stone h-12 px-4 rounded-lg border-amber-400 font-pixel text-xs text-amber-200 whitespace-nowrap"
            >
              Enter Station
            </button>
            <button
              onClick={onOpenMap}
              className="h-12 px-5 rounded-lg bg-gradient-to-b from-[#d97706] to-[#92400e] border-2 border-[#fde047] font-pixel text-xs text-white active:scale-95 whitespace-nowrap"
            >
              Deploy Battle
            </button>
          </div>
        ) : (
          <div className="relative w-[214px] h-[184px] shrink-0">
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // ignore
                }
                onJumpDown();
              }}
              onPointerUp={onJumpUp}
              onPointerCancel={onJumpUp}
              onLostPointerCapture={onJumpUp}
              aria-label="Jump"
              style={{ position: 'absolute', right: '0px', bottom: '0px', width: '68px', height: '68px' }}
              className="rpg-btn-stone rounded-full flex items-center justify-center touch-none"
            >
              <ArrowUp size={32} className="text-[#fde68a]" strokeWidth={2.8} />
            </button>
            {renderSkillButton(skills[0], 0, 58, 82, 4)}
            {renderSkillButton(skills[1], 1, 50, 156, 32)}
            {renderSkillButton(skills[2], 2, 50, 138, 98)}
            {renderSkillButton(skills[3], 3, 50, 72, 126)}
            {renderSkillButton(skills[4], 4, 52, 2, 94)}
          </div>
        )}
      </div>
    </div>
  );
}
