import { useState } from 'react';
import { ArrowDown, ArrowLeftRight, BookOpen, Lock, RotateCcw, Sparkles } from 'lucide-react';
import { sfx } from '../game/audio';
import {
  CLASS_META,
  RARITY_META,
  RARITY_ORDER,
  SKILL_BOOK_META,
  SKILL_FUSIONS,
  getActiveAdvancedClass,
  getDefaultEquippedSkills,
  getDefaultSkillRanks,
  getEquippedSkills,
  getSkillRankBonusNote,
  getSkillRankCooldown,
  getSkillRankMultiplier,
  getSkillTotalInvested,
  getSkillUpgradeCost,
  skillResetCost,
} from '../game/constants';
import { getHeroPortraitDataUrl } from '../game/sprites';
import { CharacterSave, Rarity, SkillDef } from '../game/types';
import { SkillIconSvg } from './SkillIcon';

interface SkillTreePanelProps {
  save: CharacterSave;
  onUpdateSave: (updater: (prev: CharacterSave) => CharacterSave) => void;
  onToast: (msg: string, color?: string) => void;
}

const SLOT_LABELS = ['Basic', 'S1', 'S2', 'S3', 'Ult'];
const BRANCH_COLOR: Record<SkillDef['branch'], string> = {
  core: '#38bdf8',
  offense: '#fb7185',
  utility: '#4ade80',
};

export function SkillTreePanel({ save, onUpdateSave, onToast }: SkillTreePanelProps) {
  const [targetSlot, setTargetSlot] = useState<number>(1);
  const [recentUpId, setRecentUpId] = useState<string | null>(null);
  const activeAdv = getActiveAdvancedClass(save);
  const meta = CLASS_META[save.heroClass];
  const skills = activeAdv ? activeAdv.skills : meta.skills;
  const equipped = getEquippedSkills(save);
  const sp = save.skillPoints ?? 0;
  const ranks = save.skillRanks ?? getDefaultSkillRanks(save.heroClass);
  const resetCost = skillResetCost(save.level);
  const fusion = activeAdv
    ? { ...activeAdv.signatureFusion, heroClass: save.heroClass, effectTag: 'EX Fusion' }
    : SKILL_FUSIONS[save.heroClass];
  const fusionFirst = skills.find((s) => s.id === fusion.firstSkillId);
  const fusionSecond = skills.find((s) => s.id === fusion.secondSkillId);
  const fusionReadyToUse =
    equipped.some((s) => s.id === fusion.firstSkillId) &&
    equipped.some((s) => s.id === fusion.secondSkillId);

  const rankFor = (skId: string): number => {
    const val = ranks[skId];
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    return activeAdv ? 1 : 0;
  };

  const bookCounts = save.skillBooks ?? {};
  const totalBooksOwned = RARITY_ORDER.reduce((sum, r) => sum + Math.max(0, bookCounts[r] ?? 0), 0);
  const totalBooksSp = RARITY_ORDER.reduce(
    (sum, r) => sum + Math.max(0, bookCounts[r] ?? 0) * SKILL_BOOK_META[r].sp,
    0
  );

  const handleReadBook = (rarity: Rarity) => {
    const cnt = Math.max(0, save.skillBooks?.[rarity] ?? 0);
    if (cnt <= 0) return;
    const metaBook = SKILL_BOOK_META[rarity];
    onUpdateSave((prev) => {
      const cur = Math.max(0, prev.skillBooks?.[rarity] ?? 0);
      if (cur <= 0) return prev;
      return {
        ...prev,
        skillPoints: (prev.skillPoints ?? 0) + metaBook.sp,
        skillBooks: { ...(prev.skillBooks ?? {}), [rarity]: cur - 1 },
      };
    });
    if (rarity === 'legendary' || rarity === 'unique' || rarity === 'epic') sfx.playLevelUp();
    else sfx.playSpell();
    onToast(`Read ${metaBook.name} → +${metaBook.sp} SP!`, RARITY_META[rarity].color);
  };

  const handleReadAllBooks = () => {
    if (totalBooksOwned <= 0) return;
    const gained = totalBooksSp;
    onUpdateSave((prev) => {
      const prevBooks = prev.skillBooks ?? {};
      const sumSp = RARITY_ORDER.reduce(
        (acc, r) => acc + Math.max(0, prevBooks[r] ?? 0) * SKILL_BOOK_META[r].sp,
        0
      );
      if (sumSp <= 0) return prev;
      return {
        ...prev,
        skillPoints: (prev.skillPoints ?? 0) + sumSp,
        skillBooks: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0, unique: 0 },
      };
    });
    sfx.playLevelUp();
    onToast(`Read ${totalBooksOwned} Book(s) → +${gained} SP!`, '#38bdf8');
  };

  const canUnlockSkill = (sk: SkillDef): boolean => {
    const rank = rankFor(sk.id);
    if (rank >= sk.maxRank) return false;
    const cost = getSkillUpgradeCost(rank);
    if (sp < cost) return false;
    if (!activeAdv && sk.requires && (ranks[sk.requires] ?? 0) <= 0) return false;
    return true;
  };

  const handleUpgrade = (sk: SkillDef) => {
    const rank = rankFor(sk.id);
    if (rank >= sk.maxRank) {
      onToast('Already MAX rank', '#94a3b8');
      return;
    }
    if (!activeAdv && sk.requires && (ranks[sk.requires] ?? 0) <= 0) {
      const parent = skills.find((s) => s.id === sk.requires);
      onToast(`Unlock ${parent?.name ?? 'parent skill'} first`, '#fbbf24');
      return;
    }
    const cost = getSkillUpgradeCost(rank);
    if (sp < cost) {
      onToast(`Need ${cost} SP — read Skill Books from Map or Shop!`, '#fb7185');
      return;
    }

    onUpdateSave((prev) => {
      const prevRanks = { ...getDefaultSkillRanks(prev.heroClass), ...(prev.skillRanks ?? {}) };
      const advActive = getActiveAdvancedClass(prev);
      const curRank =
        typeof prevRanks[sk.id] === 'number' && Number.isFinite(prevRanks[sk.id])
          ? prevRanks[sk.id]
          : advActive
          ? 1
          : 0;
      const c = getSkillUpgradeCost(curRank);
      if ((prev.skillPoints ?? 0) < c || curRank >= sk.maxRank) return prev;
      prevRanks[sk.id] = curRank + 1;
      return {
        ...prev,
        skillPoints: Math.max(0, (prev.skillPoints ?? 0) - c),
        skillRanks: prevRanks,
      };
    });

    setRecentUpId(sk.id);
    setTimeout(() => setRecentUpId((id) => (id === sk.id ? null : id)), 900);

    if (rank === 0) {
      sfx.playLevelUp();
      onToast(`Unlocked ${sk.name} (-${cost} SP)!`, sk.glow);
    } else {
      const nextPow = Math.round(getSkillRankMultiplier(rank + 1) * 100);
      const nextCd = getSkillRankCooldown(sk.cooldown, rank + 1);
      sfx.playLevelUp();
      onToast(`${sk.name} → R${rank + 1} (${nextPow}% PWR · ${nextCd}s CD · NEW EFFECT!)`, sk.glow);
    }
  };

  const handleEquip = (sk: SkillDef) => {
    if (activeAdv) {
      onToast(`All 5 ${activeAdv.name} skills are equipped!`, activeAdv.glow);
      return;
    }
    const rank = ranks[sk.id] ?? 0;
    if (rank <= 0) {
      onToast('Unlock this skill first!', '#fbbf24');
      return;
    }

    onUpdateSave((prev) => {
      const current = [...getEquippedSkills(prev).map((s) => s.id)];
      const existingSlot = current.indexOf(sk.id);
      if (existingSlot === targetSlot) return prev;
      if (existingSlot >= 0) {
        // Swap cleanly so no duplicates appear across battle slots
        const displaced = current[targetSlot];
        current[targetSlot] = sk.id;
        current[existingSlot] = displaced;
      } else {
        current[targetSlot] = sk.id;
      }
      return {
        ...prev,
        equippedSkills: current,
      };
    });

    sfx.playLoot();
    onToast(`${sk.shortName} → ${SLOT_LABELS[targetSlot]}`, '#fde047');
  };

  const handleReset = () => {
    const defaultRanks = getDefaultSkillRanks(save.heroClass);
    const invested = skills.reduce((sum, s) => {
      const base = activeAdv ? 1 : (defaultRanks[s.id] ?? 0);
      const cur = rankFor(s.id);
      return sum + getSkillTotalInvested(base, cur);
    }, 0);
    if (invested <= 0) {
      onToast('Nothing to reset', '#94a3b8');
      return;
    }
    if (save.gold < resetCost) {
      onToast(`Need ${resetCost}g to reset`, '#fb7185');
      return;
    }

    onUpdateSave((prev) => {
      const advActive = getActiveAdvancedClass(prev);
      const defRanks = getDefaultSkillRanks(prev.heroClass);
      const nextRanks = { ...defRanks, ...(prev.skillRanks ?? {}) };
      let refund = 0;
      if (advActive) {
        for (const s of advActive.skills) {
          const cur = Math.max(1, nextRanks[s.id] ?? 1);
          refund += getSkillTotalInvested(1, cur);
          nextRanks[s.id] = 1;
        }
        return {
          ...prev,
          gold: prev.gold - resetCost,
          skillPoints: (prev.skillPoints ?? 0) + refund,
          skillRanks: nextRanks,
        };
      }
      for (const s of CLASS_META[prev.heroClass].skills) {
        const base = defRanks[s.id] ?? 0;
        const cur = nextRanks[s.id] ?? base;
        refund += getSkillTotalInvested(base, cur);
        nextRanks[s.id] = base;
      }
      return {
        ...prev,
        gold: prev.gold - resetCost,
        skillPoints: (prev.skillPoints ?? 0) + refund,
        skillRanks: nextRanks,
        equippedSkills: getDefaultEquippedSkills(prev.heroClass),
      };
    });

    sfx.playSpell();
    onToast(`Refunded +${invested} SP!`, '#38bdf8');
  };

  const tiers: { tier: 1 | 2 | 3; title: string; subtitle: string }[] = [
    { tier: 1, title: 'Tier I · Core', subtitle: 'Starter foundation' },
    { tier: 2, title: 'Tier II · Mastery', subtitle: 'Branching combat skills' },
    { tier: 3, title: 'Tier III · Ultimate', subtitle: 'Signature finishers' },
  ];

  return (
    <div className="space-y-3">
      {/* Top Class + SP Summary */}
      <div
        className="flex items-center justify-between gap-2 bg-[#0d101b] border rounded-xl p-2.5"
        style={{ borderColor: activeAdv ? activeAdv.accent : '#343c59' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-10 h-10 rounded-lg bg-[#090b12] border overflow-hidden shrink-0"
            style={{ borderColor: activeAdv ? activeAdv.glow : '#fbbf24cc' }}
          >
            <img
              src={getHeroPortraitDataUrl(save.heroClass, activeAdv?.id)}
              alt={activeAdv ? activeAdv.name : meta.name}
              className="w-full h-full pixelated"
            />
          </div>
          <div className="min-w-0">
            <div className="font-pixel text-[11px] truncate" style={{ color: activeAdv ? activeAdv.glow : '#fde68a' }}>
              {activeAdv ? `${activeAdv.name} Kit` : `${meta.name} Tree`}
            </div>
            <div className="text-[10px] text-slate-300 tabular-nums">
              {activeAdv && <span style={{ color: activeAdv.glow }}>Awakened · </span>}
              SP: <span className={sp > 0 ? 'text-sky-300 font-bold' : 'text-slate-400'}>{sp}</span> · Lv.{save.level}
            </div>
          </div>
        </div>

        <button
          onClick={handleReset}
          className="rpg-btn-stone h-9 px-2.5 rounded-lg flex items-center gap-1.5 font-pixel text-[9px] text-slate-200 shrink-0"
        >
          <RotateCcw size={12} />
          <span className="tabular-nums">{resetCost}g</span>
        </button>
      </div>

      {/* Tiered Skill Book Shelf (Primary Source of SP — works for BOTH Base & Advanced Class!) */}
      <div className="bg-[#111525] border border-sky-500/40 rounded-xl p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <BookOpen size={13} className="text-sky-300 shrink-0" />
              <span className="font-pixel text-[9px] text-sky-200 truncate">
                Skill Books · Upgrades: 5 / 15 / 25 / 50 SP
              </span>
            </div>
            {totalBooksOwned > 0 && (
              <button
                onClick={handleReadAllBooks}
                className="px-2.5 h-7 rounded-md bg-gradient-to-b from-sky-500 to-sky-700 border border-sky-300 font-pixel text-[8px] text-white shrink-0 active:scale-95"
              >
                Read All (+{totalBooksSp})
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {RARITY_ORDER.map((r) => {
              const b = SKILL_BOOK_META[r];
              const rm = RARITY_META[r];
              const qty = Math.max(0, bookCounts[r] ?? 0);
              return (
                <button
                  key={r}
                  onClick={() => handleReadBook(r)}
                  disabled={qty <= 0}
                  className={`rounded-lg border p-1.5 text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                    qty > 0
                      ? 'bg-[#171e35] hover:brightness-110 active:scale-95 cursor-pointer'
                      : 'bg-[#0b0e18] border-[#252b40] opacity-55 cursor-default'
                  }`}
                  style={{ borderColor: qty > 0 ? rm.color : '#252b40' }}
                >
                  <span className="font-pixel text-[8px] truncate max-w-full" style={{ color: rm.color }}>
                    {b.shortName}
                  </span>
                  <span className="text-[9px] font-bold text-sky-200 tabular-nums">+{b.sp} SP</span>
                  <span className="text-[8px] text-slate-400 tabular-nums">x{qty}</span>
                </button>
              );
            })}
          </div>
          {totalBooksOwned === 0 && (
            <div className="text-[9px] text-slate-400 text-center">
              Find Skill Books from Mini-Bosses / Bosses or buy in the Shop (Books tab).
            </div>
          )}
        </div>

      {/* Equipped 5-Slot Combat Loadout Strip */}
      <div className="bg-[#101424] border border-[#4a3e23] rounded-xl p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="font-pixel text-[9px] text-[#fde68a] flex items-center gap-1">
            <ArrowLeftRight size={11} /> Battle Slots (Tap slot to target)
          </span>
          <span className="text-[9px] text-slate-300 font-pixel">
            Target: <span className="text-amber-300">{SLOT_LABELS[targetSlot]}</span>
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {equipped.map((sk, idx) => {
            const selected = targetSlot === idx;
            const rk = Math.max(1, rankFor(sk.id));
            return (
              <button
                key={`${idx}_${sk.id}`}
                onClick={() => setTargetSlot(idx)}
                className={`relative rounded-xl p-1.5 flex flex-col items-center justify-center gap-1 border-2 transition-all active:scale-95 ${
                  selected
                    ? 'bg-[#28203c] border-[#fde047] shadow-[0_0_12px_rgba(253,224,71,0.35)]'
                    : 'bg-[#0b0e18] border-[#313854]'
                }`}
              >
                <span className="font-pixel text-[7px] text-slate-400 leading-none">{SLOT_LABELS[idx]}</span>
                <div
                  className="w-9 h-9 rounded-full bg-[#151a2c] border-2 flex items-center justify-center"
                  style={{ borderColor: sk.accent }}
                >
                  <div className="scale-90 pointer-events-none">
                    <SkillIconSvg icon={sk.icon} color={sk.glow} />
                  </div>
                </div>
                <span className="font-pixel text-[7px] text-slate-100 truncate max-w-full leading-none">
                  {sk.shortName}
                </span>
                <span className="absolute top-1 right-1 font-pixel text-[7px] text-amber-300 tabular-nums">
                  {rk}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Secret Skill Fusion Combo Recipe Card */}
      {fusionFirst && fusionSecond && (
        <div
          className="rounded-xl p-2.5 border-2 bg-gradient-to-r from-[#13172a] via-[#171d33] to-[#111829] space-y-2"
          style={{ borderColor: fusion.accent + 'aa' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sparkles size={13} style={{ color: fusion.glow }} className="shrink-0" />
              <span className="font-pixel text-[9px] text-amber-200 truncate">
                Universal Fusion · Any 2 Skills
              </span>
            </div>
            <span className="shrink-0 px-1.5 py-0.5 rounded font-pixel text-[8px] border bg-cyan-500/20 border-cyan-400 text-cyan-200">
              ALL PAIRS
            </span>
          </div>

          <div className="text-[10px] text-slate-300 leading-snug px-0.5">
            Combine <span className="text-cyan-200 font-semibold">any 2 different active skills</span> in sequence to trigger a dual-effect Fusion. Below is the bonus <span className="text-amber-200 font-semibold">EX Signature</span> (+45% power, either order):
          </div>

          <div className="flex items-center justify-between gap-1.5 bg-[#0b0e18]/80 rounded-lg px-2 py-1.5 border border-[#2a314d]">
            <div className="flex flex-col items-center gap-0.5 min-w-0 flex-1">
              <div
                className="w-7 h-7 rounded-full bg-[#151a2c] border flex items-center justify-center"
                style={{ borderColor: fusionFirst.accent }}
              >
                <div className="scale-75 pointer-events-none">
                  <SkillIconSvg icon={fusionFirst.icon} color={fusionFirst.glow} />
                </div>
              </div>
              <span className="font-pixel text-[7px] text-slate-200 truncate max-w-full">
                {fusionFirst.shortName}
              </span>
            </div>

            <span className="font-pixel text-[11px] text-amber-300 shrink-0">+</span>

            <div className="flex flex-col items-center gap-0.5 min-w-0 flex-1">
              <div
                className="w-7 h-7 rounded-full bg-[#151a2c] border flex items-center justify-center"
                style={{ borderColor: fusionSecond.accent }}
              >
                <div className="scale-75 pointer-events-none">
                  <SkillIconSvg icon={fusionSecond.icon} color={fusionSecond.glow} />
                </div>
              </div>
              <span className="font-pixel text-[7px] text-slate-200 truncate max-w-full">
                {fusionSecond.shortName}
              </span>
            </div>

            <span className="font-pixel text-[11px] text-slate-400 shrink-0">=</span>

            <div className="flex flex-col items-center gap-0.5 min-w-0 flex-1">
              <div
                className="w-8 h-8 rounded-full bg-[#151a2c] border-2 flex items-center justify-center"
                style={{ borderColor: fusion.accent, boxShadow: `0 0 10px ${fusion.accent}66` }}
              >
                <div className="scale-85 pointer-events-none">
                  <SkillIconSvg icon={fusion.icon} color={fusion.glow} />
                </div>
              </div>
              <span className="font-pixel text-[7px] truncate max-w-full" style={{ color: fusion.glow }}>
                {fusion.shortName}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] text-slate-300 leading-snug px-0.5">
            <span className="min-w-0">
              <span className="font-pixel text-[9px] text-amber-200 mr-1">EX {fusion.name}:</span>
              {fusion.desc}
            </span>
            <span
              className={`shrink-0 px-1.5 py-0.5 rounded font-pixel text-[7px] border ${
                fusionReadyToUse
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-amber-500/15 border-amber-400/70 text-amber-200'
              }`}
            >
              {fusionReadyToUse ? 'EX READY' : 'OPTIONAL'}
            </span>
          </div>
        </div>
      )}

      {/* 3-Tier Visual Skill Tree */}
      <div className="space-y-1.5">
        {tiers.map((t, tIdx) => {
          const tierSkills = skills.filter((s) => s.tier === t.tier);
          return (
            <div key={t.tier} className="space-y-1.5">
              {tIdx > 0 && (
                <div className="flex items-center justify-center py-0.5 text-[#5b658a]">
                  <div className="h-[1px] flex-1 bg-[#2c334d]" />
                  <ArrowDown size={13} className="mx-2 text-amber-400/70" />
                  <div className="h-[1px] flex-1 bg-[#2c334d]" />
                </div>
              )}

              <div className="flex items-baseline justify-between px-1">
                <span className="font-pixel text-[10px] text-amber-200">{t.title}</span>
                <span className="text-[10px] text-slate-400">{t.subtitle}</span>
              </div>

              <div className={`grid gap-2 ${tierSkills.length === 2 || tierSkills.length === 4 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'}`}>
                {tierSkills.map((sk) => {
                  const rank = rankFor(sk.id);
                  const unlocked = Boolean(activeAdv) || rank > 0;
                  const parentSkill = sk.requires ? skills.find((s) => s.id === sk.requires) : undefined;
                  const prereqMet = Boolean(activeAdv) || !sk.requires || (ranks[sk.requires] ?? 0) > 0;
                  const equippedIdx = equipped.findIndex((e) => e.id === sk.id);
                  const upgradeable = canUnlockSkill(sk);
                  const effRank = Math.max(1, rank);
                  const isMax = rank >= sk.maxRank;
                  const curMultPct = Math.round(getSkillRankMultiplier(effRank) * 100);
                  const nextMultPct = Math.round(getSkillRankMultiplier(Math.min(sk.maxRank, effRank + 1)) * 100);
                  const curCd = getSkillRankCooldown(sk.cooldown, effRank);
                  const nextCd = getSkillRankCooldown(sk.cooldown, Math.min(sk.maxRank, effRank + 1));
                  const isBasic = sk.slotIndex === 0 || sk.manaCost === 0 && sk.cooldown <= 0.6;
                  const rankNote = getSkillRankBonusNote(sk, effRank);
                  const nextNote = unlocked && !isMax ? getSkillRankBonusNote(sk, effRank + 1) : '';
                  const noteChanges = Boolean(nextNote && nextNote !== rankNote);
                  const justUp = recentUpId === sk.id;

                  return (
                    <div
                      key={sk.id}
                      className={`rounded-xl border-2 p-2.5 flex flex-col justify-between gap-2 transition-all ${
                        justUp
                          ? 'bg-[#222846] border-[#fde047] shadow-[0_0_16px_rgba(253,224,71,0.45)] scale-[1.01]'
                          : equippedIdx >= 0
                          ? 'bg-[#1a1c32] border-amber-400/80'
                          : unlocked
                          ? 'bg-[#131727] border-[#3d4768]'
                          : prereqMet
                          ? 'bg-[#0f1320] border-[#333c57]'
                          : 'bg-[#0b0d16] border-[#24293d] opacity-75'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {/* Icon */}
                        <div
                          className="relative w-11 h-11 rounded-full bg-[#090c14] border-2 flex items-center justify-center shrink-0"
                          style={{
                            borderColor: unlocked ? sk.accent : '#334155',
                            boxShadow: unlocked ? `0 0 10px ${sk.accent}55` : 'none',
                          }}
                        >
                          <div className={unlocked ? '' : 'opacity-45'}>
                            <SkillIconSvg icon={sk.icon} color={unlocked ? sk.glow : '#94a3b8'} />
                          </div>
                          {!unlocked && (
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#1e293b] border border-slate-500 flex items-center justify-center">
                              <Lock size={9} className="text-slate-300" />
                            </div>
                          )}
                        </div>

                        {/* Title + Effect Tag + Stats */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-pixel text-[10px] text-white truncate">{sk.name}</span>
                            {equippedIdx >= 0 && (
                              <span className="font-pixel text-[8px] text-amber-300 shrink-0">
                                {SLOT_LABELS[equippedIdx]}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 mt-0.5 text-[9px]">
                            <span style={{ color: BRANCH_COLOR[sk.branch] }} className="font-semibold">
                              {sk.effectTag}
                            </span>
                            <span className="text-slate-500">·</span>
                            <span className="text-sky-300 tabular-nums">{sk.manaCost} MP</span>
                            <span className="text-slate-500">·</span>
                            <span className="text-slate-200 tabular-nums">
                              {isBasic ? `${sk.cooldown}s` : `${curCd}s`}
                              {!isBasic && unlocked && !isMax && nextCd < curCd && (
                                <span className="text-emerald-400"> → {nextCd}s</span>
                              )}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-300 leading-snug mt-1">{sk.desc}</p>
                        </div>
                      </div>

                      {/* Live Rank Scaling Readout */}
                      <div className="bg-[#0a0d16] border border-[#262e48] rounded-lg px-2 py-1.5 space-y-0.5 text-[9px] tabular-nums">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-400">Rank Power</span>
                          {unlocked && !isMax ? (
                            <span className="font-semibold text-amber-200">
                              {curMultPct}% <span className="text-emerald-400">→ {nextMultPct}%</span>
                            </span>
                          ) : (
                            <span className="font-semibold" style={{ color: isMax ? '#fde047' : '#cbd5e1' }}>
                              {isMax ? `MAX ${curMultPct}%` : `R1 ${curMultPct}% · R${sk.maxRank} ${Math.round(getSkillRankMultiplier(sk.maxRank) * 100)}%`}
                            </span>
                          )}
                        </div>
                        <div className="text-[9px] text-sky-200/90 leading-snug">
                          {noteChanges ? `${rankNote} → ${nextNote}` : rankNote}
                        </div>
                      </div>

                      {/* Rank Pips + Rank Status */}
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: sk.maxRank }).map((_, i) => (
                            <span
                              key={i}
                              className="w-2.5 h-2.5 rounded-full border"
                              style={{
                                backgroundColor: i < rank ? sk.accent : '#090c14',
                                borderColor: i < rank ? sk.glow : '#3a425e',
                              }}
                            />
                          ))}
                        </div>
                        <span className="text-[9px] text-slate-400 tabular-nums">
                          {rank > 0 ? `R${rank}/${sk.maxRank}` : parentSkill && !prereqMet ? `Need ${parentSkill.shortName}` : 'Locked'}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                        <button
                          onClick={() => handleUpgrade(sk)}
                          disabled={!upgradeable}
                          className={`h-9 rounded-lg font-pixel text-[8px] flex items-center justify-center gap-1 border active:scale-95 transition-transform ${
                            upgradeable
                              ? unlocked
                                ? 'bg-gradient-to-b from-sky-600 to-sky-800 border-sky-300 text-white'
                                : 'bg-gradient-to-b from-emerald-600 to-emerald-800 border-emerald-300 text-white'
                              : 'bg-[#101420] border-[#2d334c] text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Sparkles size={10} />
                          {isMax
                            ? 'MAX'
                            : unlocked
                            ? `R${rank + 1} · ${getSkillUpgradeCost(rank)} SP`
                            : `Unlock · ${getSkillUpgradeCost(0)} SP`}
                        </button>

                        <button
                          onClick={() => handleEquip(sk)}
                          disabled={!unlocked || equippedIdx === targetSlot}
                          className={`h-9 rounded-lg font-pixel text-[9px] flex items-center justify-center gap-1 border active:scale-95 transition-transform ${
                            !unlocked
                              ? 'bg-[#101420] border-[#2d334c] text-slate-500 cursor-not-allowed'
                              : equippedIdx === targetSlot
                              ? 'bg-[#2a2210] border-amber-400/70 text-amber-300 cursor-default'
                              : 'rpg-btn-stone border-amber-400/75 text-amber-100'
                          }`}
                        >
                          {equippedIdx === targetSlot ? 'Active' : `→ ${SLOT_LABELS[targetSlot]}`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
