import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Crown,
  Lock,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import {
  ADVANCED_CLASSES,
  CLASS_META,
  HERO_CLASSES,
  getActiveAdvancedClass,
} from '../game/constants';
import { sfx } from '../game/audio';
import { getHeroPortraitDataUrl } from '../game/sprites';
import {
  AdvancedClassId,
  AdvancedClassMeta,
  CharacterSave,
  HeroClass,
} from '../game/types';
import { SkillIconSvg } from './SkillIcon';

interface ClassesPanelProps {
  save: CharacterSave;
  allCharacters?: Record<HeroClass, CharacterSave>;
  onSwitchClass: (cls: HeroClass) => void;
  onUpdateSave: (updater: (prev: CharacterSave) => CharacterSave) => void;
  onFlashToast: (msg: string, color?: string) => void;
}

type StageKey = 'base' | AdvancedClassId;

function isAdvancedUnlocked(
  charSave: CharacterSave,
  adv: AdvancedClassMeta
): boolean {
  if (charSave.heroClass !== adv.baseClass) return false;
  return Boolean(
    charSave.unlockedAdvanced?.includes(adv.id) ||
      charSave.advancedClass === adv.id ||
      (adv.id === 'shadow_monarch' && charSave.advancedClass === 'abyssal_sovereign')
  );
}

function getHeroAdvList(heroClass: HeroClass): AdvancedClassMeta[] {
  return Object.values(ADVANCED_CLASSES)
    .filter((a) => a.baseClass === heroClass)
    .sort((a, b) => (a.tier ?? 2) - (b.tier ?? 2));
}

function getHighestUnlockedAdv(charSave: CharacterSave): AdvancedClassMeta | null {
  const active = getActiveAdvancedClass(charSave);
  if (active) return active;
  const list = getHeroAdvList(charSave.heroClass);
  for (let i = list.length - 1; i >= 0; i--) {
    if (isAdvancedUnlocked(charSave, list[i])) return list[i];
  }
  return null;
}

export function ClassesPanel({
  save,
  allCharacters,
  onSwitchClass,
  onUpdateSave,
  onFlashToast,
}: ClassesPanelProps) {
  const [view, setView] = useState<'evolution' | 'roster'>('evolution');
  const [selectedHero, setSelectedHero] = useState<HeroClass>(save.heroClass);
  const [selectedStage, setSelectedStage] = useState<StageKey>(
    () => getActiveAdvancedClass(save)?.id ?? 'base'
  );

  // Keep preview synced if the active class changes externally
  useEffect(() => {
    setSelectedHero(save.heroClass);
    setSelectedStage(getActiveAdvancedClass(save)?.id ?? 'base');
  }, [save.heroClass, save.advancedClass]);

  const getCharSave = (cid: HeroClass): CharacterSave => {
    if (cid === save.heroClass) return save;
    return allCharacters?.[cid] ?? { ...save, heroClass: cid, advancedClass: undefined, unlockedAdvanced: [] };
  };

  const heroSave = getCharSave(selectedHero);
  const heroMeta = CLASS_META[selectedHero];
  const isCurrentHero = selectedHero === save.heroClass;
  const activeAdvOnHero = getActiveAdvancedClass(heroSave);
  const advList = useMemo(() => getHeroAdvList(selectedHero), [selectedHero]);

  const handleSelectHero = (cid: HeroClass, switchToEvolution = false) => {
    setSelectedHero(cid);
    const targetSave = getCharSave(cid);
    const targetActiveAdv = getActiveAdvancedClass(targetSave);
    const targetAdvs = getHeroAdvList(cid);
    setSelectedStage(targetActiveAdv?.id ?? targetAdvs[0]?.id ?? 'base');
    if (switchToEvolution) setView('evolution');
  };

  const activeStageAdv: AdvancedClassMeta | null =
    selectedStage === 'base'
      ? null
      : advList.find((a) => a.id === selectedStage) ?? null;

  const displayedSkills = activeStageAdv
    ? activeStageAdv.skills
    : heroMeta.skills.filter((sk) => sk.slotIndex >= 0);

  const stageIsActive =
    isCurrentHero &&
    (selectedStage === 'base'
      ? !activeAdvOnHero
      : activeAdvOnHero?.id === selectedStage);

  const stageUnlocked =
    !activeStageAdv || isAdvancedUnlocked(heroSave, activeStageAdv);

  const reqAdvId = activeStageAdv?.requiresAdvancedId;
  const reqAdvMet =
    !reqAdvId ||
    stageUnlocked ||
    Boolean(
      heroSave.advancedClass === reqAdvId ||
        heroSave.unlockedAdvanced?.includes(reqAdvId)
    );
  const levelMet = !activeStageAdv || heroSave.level >= activeStageAdv.reqLevel;
  const canAfford = !activeStageAdv || heroSave.gold >= activeStageAdv.goldCost;
  const lvlPct = activeStageAdv
    ? Math.min(100, Math.round((heroSave.level / activeStageAdv.reqLevel) * 100))
    : 100;

  const handleAwaken = (adv: AdvancedClassMeta) => {
    if (!isCurrentHero) {
      onSwitchClass(adv.baseClass);
      onFlashToast(`Switched to ${CLASS_META[adv.baseClass].name}`, '#fde047');
      return;
    }
    if (isAdvancedUnlocked(save, adv)) {
      onUpdateSave((prev) => {
        const nextRanks = { ...(prev.skillRanks ?? {}) };
        for (const s of adv.skills) {
          if (typeof nextRanks[s.id] !== 'number' || !Number.isFinite(nextRanks[s.id]) || nextRanks[s.id] < 1) {
            nextRanks[s.id] = 1;
          }
        }
        return { ...prev, advancedClass: adv.id, skillRanks: nextRanks };
      });
      sfx.playLevelUp();
      onFlashToast(`Switched to ${adv.name}`, adv.glow);
      return;
    }
    if (!canAfford) {
      onFlashToast(`Need ${adv.goldCost.toLocaleString()}g`, '#fb7185');
      return;
    }
    onUpdateSave((prev) => {
      const nextRanks = { ...(prev.skillRanks ?? {}) };
      for (const s of adv.skills) {
        if (typeof nextRanks[s.id] !== 'number' || !Number.isFinite(nextRanks[s.id]) || nextRanks[s.id] < 1) {
          nextRanks[s.id] = 1;
        }
      }
      const nextUnlocked = Array.from(
        new Set([...(prev.unlockedAdvanced ?? []), adv.id])
      );
      return {
        ...prev,
        gold: prev.gold - adv.goldCost,
        advancedClass: adv.id,
        unlockedAdvanced: nextUnlocked,
        skillRanks: nextRanks,
      };
    });
    sfx.playLevelUp();
    onFlashToast(`Awakened ${adv.name}!`, adv.glow);
  };

  const handleRevertBase = () => {
    onUpdateSave((prev) => ({ ...prev, advancedClass: undefined }));
    sfx.playSpell();
    onFlashToast(`Returned to ${heroMeta.name}`, '#cbd5e1');
  };

  const totalUnlockedCount = useMemo(() => {
    let n = 0;
    for (const cid of HERO_CLASSES) {
      const cs = cid === save.heroClass ? save : allCharacters?.[cid];
      if (!cs) continue;
      for (const adv of getHeroAdvList(cid)) {
        if (isAdvancedUnlocked(cs, adv)) n++;
      }
    }
    return n;
  }, [save, allCharacters]);

  const totalEvolutions = Object.keys(ADVANCED_CLASSES).length;

  return (
    <div className="space-y-3">
      {/* Top Segmented Control + Quiet Progress Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0b0e18] border border-[#2b324a]">
          <button
            onClick={() => setView('evolution')}
            className={`px-3 py-1.5 rounded-md font-pixel text-[9px] sm:text-[10px] whitespace-nowrap shrink-0 transition-colors ${
              view === 'evolution'
                ? 'bg-[#28203f] text-[#fde68a] border border-amber-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Evolution Path
          </button>
          <button
            onClick={() => setView('roster')}
            className={`px-3 py-1.5 rounded-md font-pixel text-[9px] sm:text-[10px] whitespace-nowrap shrink-0 transition-colors ${
              view === 'roster'
                ? 'bg-[#28203f] text-[#fde68a] border border-amber-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            All Heroes (12)
          </button>
        </div>

        <div className="text-[10px] text-slate-400 tabular-nums whitespace-nowrap">
          <span>Awakened</span>{' '}
          <span className="text-amber-300 font-semibold">
            {totalUnlockedCount}/{totalEvolutions}
          </span>
        </div>
      </div>

      {/* ====== EVOLUTION VIEW ====== */}
      {view === 'evolution' && (
        <div className="space-y-3">
          {/* Compact Horizontal 12-Hero Picker Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto rpg-scroll pb-1 -mx-0.5 px-0.5">
            {HERO_CLASSES.map((cid) => {
              const cs = getCharSave(cid);
              const meta = CLASS_META[cid];
              const isSelected = selectedHero === cid;
              const isActive = save.heroClass === cid;
              const unlockedAdv = getHighestUnlockedAdv(cs);
              return (
                <button
                  key={cid}
                  onClick={() => handleSelectHero(cid)}
                  title={`${meta.name} (Lv.${cs.level})`}
                  className={`relative shrink-0 flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-colors min-w-[56px] ${
                    isSelected
                      ? 'bg-[#221d38] border-amber-400'
                      : isActive
                      ? 'bg-[#181c2e] border-emerald-500/60 hover:border-amber-300/70'
                      : 'bg-[#101423] border-[#293047] hover:border-slate-500'
                  }`}
                >
                  <div className="relative w-10 h-10 rounded-md bg-[#090c14] border border-[#323a57] overflow-hidden">
                    <img
                      src={getHeroPortraitDataUrl(cid, unlockedAdv?.id)}
                      alt={meta.name}
                      className="w-full h-full pixelated"
                    />
                    {unlockedAdv && (
                      <Crown
                        size={11}
                        className="absolute top-0.5 right-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                        style={{ color: unlockedAdv.tier === 3 ? '#fde047' : '#f59e0b' }}
                      />
                    )}
                  </div>
                  <span
                    className={`text-[9px] font-medium leading-none truncate max-w-[52px] ${
                      isSelected ? 'text-amber-200' : 'text-slate-300'
                    }`}
                  >
                    {meta.name.split(' ')[0]}
                  </span>
                  {isActive && (
                    <span className="text-[8px] font-pixel text-emerald-400 leading-none">
                      USE
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Hero Summary Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#2b324a]">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 rounded-lg bg-[#0b0e18] border-2 overflow-hidden shrink-0"
                style={{
                  borderColor: activeAdvOnHero ? activeAdvOnHero.glow : '#475569',
                }}
              >
                <img
                  src={getHeroPortraitDataUrl(selectedHero, activeAdvOnHero?.id)}
                  alt={heroMeta.name}
                  className="w-full h-full pixelated"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-pixel text-xs sm:text-sm text-[#fde68a]">
                    {heroMeta.name}
                  </span>
                  {isCurrentHero && (
                    <span className="text-[10px] font-medium text-emerald-400">
                      Active Hero
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 flex-wrap tabular-nums">
                  <span>{heroMeta.role}</span>
                  <span aria-hidden="true">·</span>
                  <span>Lv.{heroSave.level}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300">{heroSave.gold.toLocaleString()}g</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] pt-0.5">
                  <span className="text-emerald-300/90 flex items-center gap-1">
                    <Swords size={10} className="shrink-0" /> {heroMeta.strength}
                  </span>
                  <span className="text-rose-300/90 flex items-center gap-1">
                    <Shield size={10} className="shrink-0" /> {heroMeta.weakness}
                  </span>
                </div>
              </div>
            </div>

            {!isCurrentHero && (
              <button
                onClick={() => {
                  onSwitchClass(selectedHero);
                  sfx.playSpell();
                  onFlashToast(`Switched to ${heroMeta.name}`, '#fde047');
                }}
                className="rpg-btn-stone px-3.5 h-9 rounded-lg font-pixel text-[9px] text-amber-200 whitespace-nowrap shrink-0"
              >
                Use {heroMeta.name}
              </button>
            )}
          </div>

          {/* Connected Evolution Path (Base → Tier 2 → Tier 3) */}
          <div className="flex items-stretch gap-1.5 sm:gap-2 overflow-x-auto pb-0.5">
            {/* Tier 1: Base */}
            <button
              onClick={() => setSelectedStage('base')}
              className={`flex-1 min-w-[104px] p-2.5 rounded-xl border text-left transition-all flex flex-col items-center gap-1.5 ${
                selectedStage === 'base'
                  ? 'bg-[#1f2438] border-amber-300'
                  : 'bg-[#111524] border-[#2c334d] hover:border-slate-500'
              }`}
            >
              <span className="text-[9px] font-medium text-slate-400">Tier 1 · Base</span>
              <div
                className="w-12 h-12 rounded-lg bg-[#090c14] border overflow-hidden"
                style={{
                  borderColor:
                    isCurrentHero && !activeAdvOnHero ? '#34d399' : '#3a4262',
                }}
              >
                <img
                  src={getHeroPortraitDataUrl(selectedHero)}
                  alt={heroMeta.name}
                  className="w-full h-full pixelated"
                />
              </div>
              <div className="text-center w-full">
                <div className="font-pixel text-[9px] text-slate-100 truncate">
                  {heroMeta.name}
                </div>
                <div
                  className={`text-[9px] mt-0.5 ${
                    isCurrentHero && !activeAdvOnHero
                      ? 'text-emerald-400 font-semibold'
                      : 'text-slate-400'
                  }`}
                >
                  {isCurrentHero && !activeAdvOnHero ? 'Active' : 'Unlocked'}
                </div>
              </div>
            </button>

            {/* Tier 2 & Tier 3 Evolutions */}
            {advList.map((adv) => {
              const isSelectedNode = selectedStage === adv.id;
              const nodeActive = isCurrentHero && activeAdvOnHero?.id === adv.id;
              const nodeUnlocked = isAdvancedUnlocked(heroSave, adv);
              const nodeReqMet =
                !adv.requiresAdvancedId ||
                nodeUnlocked ||
                Boolean(
                  heroSave.advancedClass === adv.requiresAdvancedId ||
                    heroSave.unlockedAdvanced?.includes(adv.requiresAdvancedId)
                );
              const nodeLvlMet = heroSave.level >= adv.reqLevel;
              const tierLabel = adv.tier === 3 ? 'Tier 3 · Awakening' : 'Tier 2 · Advanced';

              return (
                <div key={adv.id} className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-[116px]">
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-amber-400/70"
                  />
                  <button
                    onClick={() => setSelectedStage(adv.id)}
                    className={`flex-1 h-full p-2.5 rounded-xl border text-left transition-all flex flex-col items-center gap-1.5 ${
                      isSelectedNode
                        ? 'bg-[#1f1c36]'
                        : 'bg-[#111524] hover:border-slate-500'
                    }`}
                    style={{
                      borderColor: isSelectedNode
                        ? adv.glow
                        : nodeActive
                        ? '#34d399'
                        : `${adv.accent}66`,
                    }}
                  >
                    <span
                      className="text-[9px] font-medium whitespace-nowrap"
                      style={{ color: adv.tier === 3 ? '#fde047' : '#cbd5e1' }}
                    >
                      {tierLabel}
                    </span>
                    <div
                      className="relative w-12 h-12 rounded-lg bg-[#090c14] border overflow-hidden"
                      style={{
                        borderColor: nodeUnlocked ? adv.glow : '#3a4262',
                      }}
                    >
                      <img
                        src={getHeroPortraitDataUrl(selectedHero, adv.id)}
                        alt={adv.name}
                        className={`w-full h-full pixelated ${
                          nodeUnlocked ? '' : 'opacity-65 grayscale-[35%]'
                        }`}
                      />
                      {!nodeUnlocked && (
                        <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded bg-black/80 flex items-center justify-center">
                          <Lock size={9} className="text-amber-300" />
                        </span>
                      )}
                    </div>
                    <div className="text-center w-full">
                      <div
                        className="font-pixel text-[9px] truncate"
                        style={{ color: adv.glow }}
                      >
                        {adv.name}
                      </div>
                      <div
                        className={`text-[9px] mt-0.5 tabular-nums ${
                          nodeActive
                            ? 'text-emerald-400 font-semibold'
                            : nodeUnlocked
                            ? 'text-sky-300'
                            : !nodeReqMet
                            ? 'text-rose-300'
                            : nodeLvlMet
                            ? 'text-amber-300'
                            : 'text-slate-400'
                        }`}
                      >
                        {nodeActive
                          ? 'Active'
                          : nodeUnlocked
                          ? 'Unlocked'
                          : !nodeReqMet
                          ? 'Locked'
                          : `Lv.${adv.reqLevel}`}
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Selected Stage Detail Card */}
          <div
            className="rounded-xl p-3.5 sm:p-4 bg-[#121626] border space-y-3.5"
            style={{
              borderColor: activeStageAdv ? `${activeStageAdv.accent}aa` : '#323a57',
            }}
          >
            {/* Title Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3
                    className="font-pixel text-xs sm:text-sm"
                    style={{ color: activeStageAdv ? activeStageAdv.glow : '#fde68a' }}
                  >
                    {activeStageAdv ? activeStageAdv.name : heroMeta.name}
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    {activeStageAdv
                      ? activeStageAdv.title
                      : heroMeta.role}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeStageAdv
                    ? activeStageAdv.desc
                    : `Base ${heroMeta.name} class. Reach Lv. 30 to awaken into ${advList[0]?.name ?? 'an advanced class'}.`}
                </p>
              </div>
              {activeStageAdv && !stageUnlocked && (
                <div className="text-right shrink-0 tabular-nums">
                  <div className="font-pixel text-[10px] text-amber-300">
                    {activeStageAdv.goldCost.toLocaleString()}g
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Lv.{activeStageAdv.reqLevel}
                  </div>
                </div>
              )}
            </div>

            {/* Stats Strip (hairline dividers, zero pill clutter) */}
            {activeStageAdv ? (
              <div className="grid grid-cols-3 sm:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#272e46] rounded-lg bg-[#0c0f1a] border border-[#272e46] tabular-nums">
                {[
                  {
                    label: 'ATK',
                    value: `+${Math.round((activeStageAdv.statMult.atk - 1) * 100)}%`,
                    color: 'text-rose-300',
                  },
                  {
                    label: 'HP',
                    value: `+${Math.round((activeStageAdv.statMult.hp - 1) * 100)}%`,
                    color: 'text-emerald-300',
                  },
                  {
                    label: 'MP',
                    value: `+${Math.round((activeStageAdv.statMult.mp - 1) * 100)}%`,
                    color: 'text-sky-300',
                  },
                  {
                    label: 'ARM',
                    value: `+${Math.round((activeStageAdv.statMult.armor - 1) * 100)}%`,
                    color: 'text-slate-200',
                  },
                  {
                    label: 'CRIT',
                    value: `+${activeStageAdv.statMult.critChance}%`,
                    color: 'text-amber-300',
                  },
                  {
                    label: 'C.DMG',
                    value: `+${activeStageAdv.statMult.critDmg}%`,
                    color: 'text-purple-300',
                  },
                ].map((st) => (
                  <div key={st.label} className="px-2 py-2 text-center">
                    <div className="text-[9px] text-slate-400">{st.label}</div>
                    <div className={`font-pixel text-[10px] mt-0.5 ${st.color}`}>
                      {st.value}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-4 divide-x divide-[#272e46] rounded-lg bg-[#0c0f1a] border border-[#272e46] tabular-nums">
                {[
                  { label: 'HP', value: heroMeta.baseHp, color: 'text-emerald-300' },
                  { label: 'MP', value: heroMeta.baseMp, color: 'text-sky-300' },
                  { label: 'ATK', value: heroMeta.baseAtk, color: 'text-rose-300' },
                  { label: 'CRIT', value: `${heroMeta.baseCrit}%`, color: 'text-amber-300' },
                ].map((st) => (
                  <div key={st.label} className="px-2 py-2 text-center">
                    <div className="text-[9px] text-slate-400">{st.label}</div>
                    <div className={`font-pixel text-[10px] mt-0.5 ${st.color}`}>
                      {st.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Signature Fusion Banner (Tier 2 / 3) */}
            {activeStageAdv && (
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#0c0f1a] border border-[#2d3450]">
                <div
                  className="w-8 h-8 rounded-full bg-[#151a2c] border flex items-center justify-center shrink-0"
                  style={{ borderColor: activeStageAdv.signatureFusion.accent }}
                >
                  <div className="scale-90 pointer-events-none">
                    <SkillIconSvg
                      icon={activeStageAdv.signatureFusion.icon}
                      color={activeStageAdv.signatureFusion.glow}
                    />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Sparkles size={11} className="text-amber-300 shrink-0" />
                    <span className="font-pixel text-[9px] text-amber-200">
                      {activeStageAdv.signatureFusion.name}
                    </span>
                    <span className="text-[10px] text-slate-400">· Signature Fusion</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                    {activeStageAdv.signatureFusion.desc}
                  </p>
                </div>
              </div>
            )}

            {/* 5 Skills List (legible names & descriptions) */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-medium text-slate-400">
                Skills ({displayedSkills.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {displayedSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-start gap-2.5 p-2 rounded-lg bg-[#0c0f1a] border border-[#252c44]"
                  >
                    <div
                      className="w-9 h-9 rounded-full bg-[#151a2c] border flex items-center justify-center shrink-0 mt-0.5"
                      style={{ borderColor: sk.accent }}
                    >
                      <SkillIconSvg icon={sk.icon} color={sk.glow} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-pixel text-[9px] text-slate-100 truncate">
                          {sk.name}
                        </span>
                        <span className="text-[9px] text-slate-400 tabular-nums shrink-0">
                          {sk.manaCost > 0 ? `${sk.manaCost}MP · ` : ''}
                          {sk.cooldown}s
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                        {sk.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Primary Action Footer */}
            <div className="pt-1">
              {!isCurrentHero ? (
                <button
                  onClick={() => {
                    onSwitchClass(selectedHero);
                    sfx.playSpell();
                    onFlashToast(`Switched to ${heroMeta.name}`, '#fde047');
                  }}
                  className="rpg-btn-stone w-full h-10 rounded-lg font-pixel text-[10px] text-amber-200"
                >
                  Switch to {heroMeta.name}
                </button>
              ) : !activeStageAdv ? (
                stageIsActive ? (
                  <div className="h-10 rounded-lg bg-[#0c0f1a] border border-emerald-500/40 flex items-center justify-center gap-1.5 font-pixel text-[9px] text-emerald-300">
                    <Check size={13} /> Currently Active
                  </div>
                ) : (
                  <button
                    onClick={handleRevertBase}
                    className="rpg-btn-stone w-full h-10 rounded-lg font-pixel text-[10px] text-slate-100"
                  >
                    Revert to {heroMeta.name} (Free)
                  </button>
                )
              ) : stageIsActive ? (
                <button
                  onClick={handleRevertBase}
                  className="rpg-btn-stone w-full h-10 rounded-lg font-pixel text-[10px] text-slate-200"
                >
                  Active · Revert to {heroMeta.name} (Free)
                </button>
              ) : stageUnlocked ? (
                <button
                  onClick={() => handleAwaken(activeStageAdv)}
                  className="w-full h-10 rounded-lg font-pixel text-[10px] text-white border-2 active:scale-[0.98] transition-transform flex items-center justify-center gap-1.5"
                  style={{
                    background: `linear-gradient(180deg, ${activeStageAdv.accent}, #1e1b4b)`,
                    borderColor: activeStageAdv.glow,
                  }}
                >
                  <Crown size={14} /> Switch to {activeStageAdv.name} (Free)
                </button>
              ) : !reqAdvMet && reqAdvId ? (
                <div className="h-10 rounded-lg bg-[#0c0f1a] border border-rose-500/40 flex items-center justify-center gap-1.5 font-pixel text-[9px] text-rose-200">
                  <Lock size={12} className="text-rose-300" />
                  Awaken {ADVANCED_CLASSES[reqAdvId].name} First
                </div>
              ) : !levelMet ? (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-slate-300 tabular-nums">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Lock size={11} className="text-amber-300" />
                      Requires Lv.{activeStageAdv.reqLevel}
                    </span>
                    <span>
                      Lv.{heroSave.level} / {activeStageAdv.reqLevel}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#090b12] border border-[#2d334d] overflow-hidden">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${lvlPct}%`,
                        backgroundColor: activeStageAdv.accent,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => handleAwaken(activeStageAdv)}
                  className="w-full h-11 rounded-lg font-pixel text-[10px] text-white border-2 active:scale-[0.98] transition-transform flex items-center justify-center gap-1.5"
                  style={{
                    background: canAfford
                      ? `linear-gradient(180deg, ${activeStageAdv.accent}, #1e1b4b)`
                      : '#1e293b',
                    borderColor: canAfford ? activeStageAdv.glow : '#475569',
                    opacity: canAfford ? 1 : 0.75,
                  }}
                >
                  <Crown size={14} /> Awaken {activeStageAdv.name} ·{' '}
                  {activeStageAdv.goldCost.toLocaleString()}g
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====== ALL HEROES ROSTER (12) ====== */}
      {view === 'roster' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {HERO_CLASSES.map((cid) => {
            const cs = getCharSave(cid);
            const meta = CLASS_META[cid];
            const isActive = save.heroClass === cid;
            const activeAdv = getActiveAdvancedClass(cs);
            const unlockedAdv = getHighestUnlockedAdv(cs);
            const advOptions = getHeroAdvList(cid);
            const maxTier = Math.max(2, ...advOptions.map((a) => a.tier ?? 2));

            return (
              <div
                key={cid}
                className={`rounded-xl p-3 border flex flex-col justify-between gap-2.5 transition-colors ${
                  isActive
                    ? 'bg-[#201b36] border-amber-400'
                    : 'bg-[#121626] border-[#2d344e] hover:border-slate-500'
                }`}
              >
                <button
                  onClick={() => handleSelectHero(cid, true)}
                  className="flex items-start gap-2.5 text-left w-full"
                >
                  <div
                    className="relative w-12 h-12 rounded-lg bg-[#090c14] border overflow-hidden shrink-0"
                    style={{
                      borderColor: activeAdv
                        ? activeAdv.glow
                        : unlockedAdv
                        ? unlockedAdv.accent
                        : '#3a4262',
                    }}
                  >
                    <img
                      src={getHeroPortraitDataUrl(cid, (activeAdv ?? unlockedAdv)?.id)}
                      alt={meta.name}
                      className="w-full h-full pixelated"
                    />
                    {unlockedAdv && (
                      <Crown
                        size={11}
                        className="absolute top-0.5 right-0.5"
                        style={{ color: unlockedAdv.tier === 3 ? '#fde047' : '#f59e0b' }}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div
                      className="font-pixel text-[10px] truncate"
                      style={{ color: activeAdv ? activeAdv.glow : '#fde68a' }}
                    >
                      {activeAdv ? activeAdv.name : meta.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {activeAdv ? `${meta.name} · T${activeAdv.tier ?? 2}` : meta.role}
                    </div>
                    <div className="text-[10px] text-slate-300 tabular-nums">
                      Lv.{cs.level}
                      <span className="text-slate-600 mx-1">·</span>
                      <span className={unlockedAdv ? 'text-amber-300' : 'text-slate-500'}>
                        {unlockedAdv
                          ? `T${unlockedAdv.tier ?? 2} Unlocked`
                          : `Up to T${maxTier}`}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 pt-1 border-t border-[#262d45]">
                  <button
                    onClick={() => handleSelectHero(cid, true)}
                    className="flex-1 h-8 rounded-md bg-[#0c0f1a] border border-[#2f3754] hover:border-slate-400 text-[10px] font-medium text-slate-200 transition-colors"
                  >
                    Evolution
                  </button>
                  {isActive ? (
                    <div className="flex-1 h-8 rounded-md bg-emerald-950/50 border border-emerald-500/40 flex items-center justify-center gap-1 text-[10px] font-medium text-emerald-300">
                      <Check size={11} /> Active
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        onSwitchClass(cid);
                        sfx.playSpell();
                        onFlashToast(`Switched to ${meta.name}`, '#fde047');
                      }}
                      className="flex-1 h-8 rounded-md bg-amber-600/25 border border-amber-400/60 hover:bg-amber-600/40 text-[10px] font-medium text-amber-200 transition-colors"
                    >
                      Use
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
