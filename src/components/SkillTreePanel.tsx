import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  BookOpen,
  Check,
  Lock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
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

type SkillTab = 'skills' | 'books' | 'fusion';

const SLOT_LABELS = ['Basic', 'S1', 'S2', 'S3', 'Ult'];
const BRANCH_COLOR: Record<SkillDef['branch'], string> = {
  core: '#38bdf8',
  offense: '#fb7185',
  utility: '#4ade80',
};

const UPGRADE_COSTS = [
  { label: 'R1 → R2', sp: getSkillUpgradeCost(1) },
  { label: 'R2 → R3', sp: getSkillUpgradeCost(2) },
  { label: 'R3 → R4', sp: getSkillUpgradeCost(3) },
  { label: 'R4 → R5', sp: getSkillUpgradeCost(4) },
];

export function SkillTreePanel({ save, onUpdateSave, onToast }: SkillTreePanelProps) {
  const [tab, setTab] = useState<SkillTab>('skills');
  const [targetSlot, setTargetSlot] = useState<number>(1);
  const [recentUpId, setRecentUpId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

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

  const defaultRanksForReset = getDefaultSkillRanks(save.heroClass);
  const totalInvested = skills.reduce((sum, s) => {
    const base = activeAdv ? 1 : (defaultRanksForReset[s.id] ?? 0);
    const cur = rankFor(s.id);
    return sum + getSkillTotalInvested(base, cur);
  }, 0);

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
    onToast(`Read ${metaBook.name} → +${metaBook.sp} SP`, RARITY_META[rarity].color);
  };

  const handleReadAllBooks = () => {
    if (totalBooksOwned <= 0) return;
    const gained = totalBooksSp;
    const count = totalBooksOwned;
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
    onToast(`Read ${count} book(s) → +${gained} SP`, '#38bdf8');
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
      onToast(`Need ${cost} SP — read Skill Books first`, '#fb7185');
      return;
    }

    onUpdateSave((prev) => {
      const prevRanks = { ...getDefaultSkillRanks(prev.heroClass), ...(prev.skillRanks ?? {}) };
      const advActive = getActiveAdvancedClass(prev);
      if (!advActive && sk.requires && (prevRanks[sk.requires] ?? 0) <= 0) return prev;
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
    setTimeout(() => setRecentUpId((id) => (id === sk.id ? null : id)), 700);

    sfx.playLevelUp();
    if (rank === 0) {
      onToast(`Unlocked ${sk.name} (-${cost} SP)`, sk.glow);
    } else {
      const nextPow = Math.round(getSkillRankMultiplier(rank + 1) * 100);
      const nextCd = getSkillRankCooldown(sk.cooldown, rank + 1);
      onToast(`${sk.name} → R${rank + 1} (${nextPow}% · ${nextCd}s CD)`, sk.glow);
    }
  };

  const handleEquip = (sk: SkillDef) => {
    if (activeAdv) return;
    const rank = ranks[sk.id] ?? 0;
    if (rank <= 0) {
      onToast('Unlock this skill first', '#fbbf24');
      return;
    }

    onUpdateSave((prev) => {
      const current = [...getEquippedSkills(prev).map((s) => s.id)];
      const existingSlot = current.indexOf(sk.id);
      if (existingSlot === targetSlot) return prev;
      if (existingSlot >= 0) {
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
    if (totalInvested <= 0) {
      onToast('No SP invested yet', '#94a3b8');
      return;
    }
    if (save.gold < resetCost) {
      onToast(`Need ${resetCost.toLocaleString()}g to reset`, '#fb7185');
      return;
    }
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      onToast(`Tap Reset again to refund ${totalInvested} SP`, '#fbbf24');
      return;
    }

    setConfirmReset(false);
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
    onToast(`Refunded +${totalInvested} SP`, '#38bdf8');
  };

  const tiers: { tier: 1 | 2 | 3; title: string }[] = [
    { tier: 1, title: 'Tier I · Core' },
    { tier: 2, title: 'Tier II · Mastery' },
    { tier: 3, title: 'Tier III · Ultimate' },
  ];

  const canAffordReset = totalInvested > 0 && save.gold >= resetCost;

  return (
    <div className="space-y-3">
      {/* Compact Hero + SP Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#2b324a]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-11 h-11 rounded-lg bg-[#090b12] border-2 overflow-hidden shrink-0"
            style={{ borderColor: activeAdv ? activeAdv.glow : '#fbbf24aa' }}
          >
            <img
              src={getHeroPortraitDataUrl(save.heroClass, activeAdv?.id)}
              alt={activeAdv ? activeAdv.name : meta.name}
              className="w-full h-full pixelated"
            />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div
              className="font-pixel text-xs sm:text-sm truncate"
              style={{ color: activeAdv ? activeAdv.glow : '#fde68a' }}
            >
              {activeAdv ? activeAdv.name : meta.name}
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 flex-wrap tabular-nums">
              <span>
                SP{' '}
                <strong className={sp > 0 ? 'text-sky-300' : 'text-slate-300'}>
                  {sp.toLocaleString()}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Lv.{save.level}</span>
              {activeAdv && (
                <>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: activeAdv.glow }}>
                    {activeAdv.tier === 3 ? 'Tier 3 Kit' : 'Tier 2 Kit'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={handleReset}
          disabled={!canAffordReset}
          className={`h-9 px-3 rounded-lg flex items-center gap-1.5 font-pixel text-[9px] shrink-0 border transition-colors ${
            confirmReset
              ? 'bg-rose-900/80 border-rose-400 text-rose-100'
              : canAffordReset
              ? 'rpg-btn-stone border-[#424b6b] text-slate-200 hover:border-amber-300/70'
              : 'bg-[#0e121e] border-[#262d42] text-slate-500 cursor-not-allowed'
          }`}
        >
          <RotateCcw size={12} />
          <span className="tabular-nums">
            {confirmReset ? 'Confirm Reset' : `Reset · ${resetCost.toLocaleString()}g`}
          </span>
        </button>
      </div>

      {/* Segmented View Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0b0e18] border border-[#2b324a]">
          <button
            onClick={() => setTab('skills')}
            className={`px-3 py-1.5 rounded-md font-pixel text-[9px] sm:text-[10px] whitespace-nowrap shrink-0 transition-colors ${
              tab === 'skills'
                ? 'bg-[#28203f] text-[#fde68a] border border-amber-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Skills ({skills.length})
          </button>
          <button
            onClick={() => setTab('books')}
            className={`px-3 py-1.5 rounded-md font-pixel text-[9px] sm:text-[10px] whitespace-nowrap shrink-0 transition-colors ${
              tab === 'books'
                ? 'bg-[#28203f] text-[#fde68a] border border-amber-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Books{totalBooksOwned > 0 ? ` (${totalBooksOwned})` : ''}
          </button>
          <button
            onClick={() => setTab('fusion')}
            className={`px-3 py-1.5 rounded-md font-pixel text-[9px] sm:text-[10px] whitespace-nowrap shrink-0 transition-colors ${
              tab === 'fusion'
                ? 'bg-[#28203f] text-[#fde68a] border border-amber-400/60'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Fusion
          </button>
        </div>

        <span className="text-[10px] text-slate-400 tabular-nums whitespace-nowrap">
          Invested <strong className="text-slate-200">{totalInvested.toLocaleString()}</strong> SP
        </span>
      </div>

      {/* ====== SKILLS TAB ====== */}
      {tab === 'skills' && (
        <div className="space-y-3">
          {/* Quiet 1-line banner only when unread Skill Books exist */}
          {totalBooksOwned > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-sky-950/35 border border-sky-500/45">
              <div className="flex items-center gap-2 text-[11px] text-sky-200 tabular-nums">
                <BookOpen size={14} className="text-sky-300 shrink-0" />
                <span>
                  <strong>{totalBooksOwned}</strong> unread Skill Book(s) worth{' '}
                  <strong className="text-white">+{totalBooksSp.toLocaleString()} SP</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTab('books')}
                  className="text-[10px] font-medium text-sky-300 hover:text-sky-200 whitespace-nowrap"
                >
                  Open Shelf
                </button>
                <button
                  onClick={handleReadAllBooks}
                  className="px-2.5 h-7 rounded-md bg-sky-600 hover:bg-sky-500 border border-sky-300 font-pixel text-[8px] text-white whitespace-nowrap active:scale-95 transition-transform"
                >
                  Read All
                </button>
              </div>
            </div>
          )}

          {/* Equipped 5-Slot Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 px-0.5 text-[10px]">
              <span className="text-slate-300 font-medium flex items-center gap-1.5">
                <ArrowLeftRight size={11} className="text-amber-300" />
                {activeAdv ? 'Active 5-Skill Kit (All Equipped)' : 'Active Slots (Tap slot to assign)'}
              </span>
              {!activeAdv && (
                <span className="text-slate-400">
                  Target: <strong className="text-amber-300">{SLOT_LABELS[targetSlot]}</strong>
                </span>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {equipped.map((sk, idx) => {
                const selected = !activeAdv && targetSlot === idx;
                const rk = Math.max(1, rankFor(sk.id));
                return (
                  <button
                    key={`${idx}_${sk.id}`}
                    onClick={() => !activeAdv && setTargetSlot(idx)}
                    disabled={Boolean(activeAdv)}
                    className={`relative rounded-xl px-1.5 py-2 flex flex-col items-center justify-center gap-1 border transition-colors ${
                      selected
                        ? 'bg-[#261f3d] border-amber-300'
                        : activeAdv
                        ? 'bg-[#101423] border-[#2e3652] cursor-default'
                        : 'bg-[#101423] border-[#2e3652] hover:border-slate-400'
                    }`}
                  >
                    <span className="text-[9px] text-slate-400 leading-none">
                      {SLOT_LABELS[idx]}
                    </span>
                    <div
                      className="w-9 h-9 rounded-full bg-[#151a2c] border flex items-center justify-center"
                      style={{ borderColor: sk.accent }}
                    >
                      <SkillIconSvg icon={sk.icon} color={sk.glow} />
                    </div>
                    <span className="font-pixel text-[8px] text-slate-100 truncate max-w-full leading-none">
                      {sk.shortName}
                    </span>
                    <span className="absolute top-1 right-1.5 text-[9px] font-semibold text-amber-300 tabular-nums">
                      R{rk}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skill Cards grouped cleanly by Tier */}
          <div className="space-y-3">
            {tiers.map((t, tIdx) => {
              const tierSkills = skills.filter((s) => s.tier === t.tier);
              if (tierSkills.length === 0) return null;
              return (
                <div key={t.tier} className="space-y-2">
                  {tIdx > 0 && (
                    <div className="flex items-center gap-2 pt-1 text-[#5b658a]">
                      <div className="h-px flex-1 bg-[#28304a]" />
                      <ArrowDown size={12} className="text-amber-400/60" />
                      <div className="h-px flex-1 bg-[#28304a]" />
                    </div>
                  )}

                  <div className="flex items-baseline justify-between px-0.5">
                    <span className="font-pixel text-[10px] text-[#fde68a]">{t.title}</span>
                    <span className="text-[10px] text-slate-400 tabular-nums">
                      {tierSkills.length} skill{tierSkills.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {tierSkills.map((sk) => {
                      const rank = rankFor(sk.id);
                      const unlocked = Boolean(activeAdv) || rank > 0;
                      const parentSkill = sk.requires
                        ? skills.find((s) => s.id === sk.requires)
                        : undefined;
                      const prereqMet =
                        Boolean(activeAdv) || !sk.requires || (ranks[sk.requires] ?? 0) > 0;
                      const equippedIdx = equipped.findIndex((e) => e.id === sk.id);
                      const upgradeable = canUnlockSkill(sk);
                      const effRank = Math.max(1, rank);
                      const isMax = rank >= sk.maxRank;
                      const curMultPct = Math.round(getSkillRankMultiplier(effRank) * 100);
                      const nextMultPct = Math.round(
                        getSkillRankMultiplier(Math.min(sk.maxRank, effRank + 1)) * 100
                      );
                      const curCd = getSkillRankCooldown(sk.cooldown, effRank);
                      const nextCd = getSkillRankCooldown(
                        sk.cooldown,
                        Math.min(sk.maxRank, effRank + 1)
                      );
                      const isBasic =
                        sk.slotIndex === 0 || (sk.manaCost === 0 && sk.cooldown <= 0.6);
                      const rankNote = getSkillRankBonusNote(sk, effRank);
                      const nextNote =
                        unlocked && !isMax ? getSkillRankBonusNote(sk, effRank + 1) : '';
                      const noteChanges = Boolean(nextNote && nextNote !== rankNote);
                      const upgradeCost = getSkillUpgradeCost(rank);
                      const justUp = recentUpId === sk.id;

                      return (
                        <div
                          key={sk.id}
                          className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition-all ${
                            justUp
                              ? 'bg-[#232948] border-amber-300'
                              : equippedIdx >= 0
                              ? 'bg-[#171a2f] border-amber-400/55'
                              : unlocked
                              ? 'bg-[#121626] border-[#333c59]'
                              : prereqMet
                              ? 'bg-[#0f1320] border-[#293148]'
                              : 'bg-[#0b0e18] border-[#22283d] opacity-75'
                          }`}
                        >
                          {/* Header + Desc */}
                          <div className="flex items-start gap-2.5">
                            <div
                              className="relative w-11 h-11 rounded-full bg-[#090c14] border-2 flex items-center justify-center shrink-0"
                              style={{ borderColor: unlocked ? sk.accent : '#334155' }}
                            >
                              <div className={unlocked ? '' : 'opacity-45'}>
                                <SkillIconSvg
                                  icon={sk.icon}
                                  color={unlocked ? sk.glow : '#94a3b8'}
                                />
                              </div>
                              {!unlocked && (
                                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#1e293b] border border-slate-500 flex items-center justify-center">
                                  <Lock size={9} className="text-slate-300" />
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-pixel text-[10px] text-white truncate">
                                  {sk.name}
                                </span>
                                {equippedIdx >= 0 && (
                                  <span className="text-[9px] font-medium text-amber-300 shrink-0">
                                    {SLOT_LABELS[equippedIdx]}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center flex-wrap gap-x-1.5 text-[10px] tabular-nums">
                                <span
                                  style={{ color: BRANCH_COLOR[sk.branch] }}
                                  className="font-medium"
                                >
                                  {sk.effectTag}
                                </span>
                                <span className="text-slate-600">·</span>
                                <span className="text-sky-300">
                                  {sk.manaCost > 0 ? `${sk.manaCost} MP` : '0 MP'}
                                </span>
                                <span className="text-slate-600">·</span>
                                <span className="text-slate-300">
                                  {isBasic ? `${sk.cooldown}s` : `${curCd}s`}
                                  {!isBasic && unlocked && !isMax && nextCd < curCd && (
                                    <span className="text-emerald-400"> → {nextCd}s</span>
                                  )}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 leading-snug pt-0.5">
                                {sk.desc}
                              </p>
                            </div>
                          </div>

                          {/* Clean hairline rank progression row (no nested card box) */}
                          <div className="pt-2 border-t border-[#262d45] space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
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
                                <span className="text-[10px] text-slate-400 tabular-nums">
                                  {rank > 0
                                    ? `R${rank}/${sk.maxRank}`
                                    : parentSkill && !prereqMet
                                    ? `Need ${parentSkill.shortName}`
                                    : 'Locked'}
                                </span>
                              </div>

                              <span className="text-[10px] tabular-nums font-medium">
                                {unlocked && !isMax ? (
                                  <>
                                    <span className="text-amber-200">{curMultPct}%</span>
                                    <span className="text-emerald-400"> → {nextMultPct}%</span>
                                  </>
                                ) : isMax ? (
                                  <span className="text-amber-300">MAX {curMultPct}%</span>
                                ) : (
                                  <span className="text-slate-400">{curMultPct}%</span>
                                )}
                              </span>
                            </div>

                            <div className="text-[10px] text-sky-200/90 leading-snug">
                              {noteChanges ? `${rankNote} → ${nextNote}` : rankNote}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          {activeAdv ? (
                            <button
                              onClick={() => handleUpgrade(sk)}
                              disabled={!upgradeable}
                              className={`w-full h-9 rounded-lg font-pixel text-[9px] flex items-center justify-center gap-1.5 border transition-colors ${
                                isMax
                                  ? 'bg-[#1a1829] border-amber-400/40 text-amber-300 cursor-default'
                                  : upgradeable
                                  ? 'bg-gradient-to-b from-sky-600 to-sky-800 border-sky-300 text-white active:scale-[0.98]'
                                  : 'bg-[#101420] border-[#2d334c] text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {isMax ? (
                                <>
                                  <Check size={12} /> Max Rank
                                </>
                              ) : (
                                <>
                                  <Sparkles size={11} /> Upgrade R{rank + 1} · {upgradeCost} SP
                                </>
                              )}
                            </button>
                          ) : (
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                onClick={() => handleUpgrade(sk)}
                                disabled={!upgradeable}
                                className={`h-9 rounded-lg font-pixel text-[8px] flex items-center justify-center gap-1 border transition-colors ${
                                  isMax
                                    ? 'bg-[#1a1829] border-amber-400/40 text-amber-300 cursor-default'
                                    : upgradeable
                                    ? unlocked
                                      ? 'bg-gradient-to-b from-sky-600 to-sky-800 border-sky-300 text-white active:scale-[0.98]'
                                      : 'bg-gradient-to-b from-emerald-600 to-emerald-800 border-emerald-300 text-white active:scale-[0.98]'
                                    : 'bg-[#101420] border-[#2d334c] text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <Sparkles size={10} />
                                {isMax
                                  ? 'MAX'
                                  : unlocked
                                  ? `R${rank + 1} · ${upgradeCost} SP`
                                  : `Unlock · ${upgradeCost} SP`}
                              </button>

                              <button
                                onClick={() => handleEquip(sk)}
                                disabled={!unlocked || equippedIdx === targetSlot}
                                className={`h-9 rounded-lg font-pixel text-[9px] flex items-center justify-center gap-1 border transition-colors ${
                                  !unlocked
                                    ? 'bg-[#101420] border-[#2d334c] text-slate-500 cursor-not-allowed'
                                    : equippedIdx === targetSlot
                                    ? 'bg-[#2a2210] border-amber-400/60 text-amber-300 cursor-default'
                                    : 'rpg-btn-stone border-amber-400/70 text-amber-100'
                                }`}
                              >
                                {equippedIdx === targetSlot ? (
                                  <>
                                    <Check size={11} /> Equipped
                                  </>
                                ) : (
                                  `Assign ${SLOT_LABELS[targetSlot]}`
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ====== BOOKS TAB ====== */}
      {tab === 'books' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#111525] border border-sky-500/35">
            <div className="space-y-0.5">
              <div className="font-pixel text-[10px] text-sky-200 flex items-center gap-1.5">
                <BookOpen size={13} className="text-sky-300" /> Skill Book Library
              </div>
              <div className="text-[11px] text-slate-400">
                Read books to earn SP for both Base and Awakened skills.
              </div>
            </div>
            {totalBooksOwned > 0 && (
              <button
                onClick={handleReadAllBooks}
                className="px-3 h-9 rounded-lg bg-gradient-to-b from-sky-500 to-sky-700 border border-sky-300 font-pixel text-[9px] text-white whitespace-nowrap active:scale-[0.98]"
              >
                Read All (+{totalBooksSp.toLocaleString()} SP)
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {RARITY_ORDER.map((r) => {
              const b = SKILL_BOOK_META[r];
              const rm = RARITY_META[r];
              const qty = Math.max(0, bookCounts[r] ?? 0);
              return (
                <div
                  key={r}
                  className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 ${
                    qty > 0 ? 'bg-[#151b30]' : 'bg-[#0e121e] opacity-65'
                  }`}
                  style={{ borderColor: qty > 0 ? rm.color : '#262d42' }}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-baseline justify-between gap-1">
                      <span
                        className="font-pixel text-[10px] truncate"
                        style={{ color: rm.color }}
                      >
                        {b.name}
                      </span>
                      <span className="text-[10px] text-slate-300 tabular-nums shrink-0">
                        x{qty}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-sky-300 tabular-nums">
                      +{b.sp} SP per book
                    </div>
                  </div>
                  <button
                    onClick={() => handleReadBook(r)}
                    disabled={qty <= 0}
                    className={`w-full h-8 rounded-lg font-pixel text-[9px] border transition-colors ${
                      qty > 0
                        ? 'bg-[#1c2846] border-sky-400/70 text-sky-100 hover:bg-sky-700/60 active:scale-[0.98]'
                        : 'bg-[#0b0e18] border-[#252c40] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {qty > 0 ? 'Read 1' : 'None'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl bg-[#0e121e] border border-[#28304a] p-3 space-y-2">
            <div className="text-[10px] font-medium text-slate-300">
              Upgrade Cost per Rank
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums">
              {UPGRADE_COSTS.map((c) => (
                <div
                  key={c.label}
                  className="px-2.5 py-2 rounded-lg bg-[#14192a] border border-[#28304a] flex items-center justify-between text-[10px]"
                >
                  <span className="text-slate-400">{c.label}</span>
                  <span className="font-pixel text-[9px] text-sky-300">{c.sp} SP</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 leading-snug">
              Find Skill Books from Mini-Bosses, Stage Bosses, or purchase them in the Town Shop.
            </p>
          </div>
        </div>
      )}

      {/* ====== FUSION TAB ====== */}
      {tab === 'fusion' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-[#121626] border border-[#2f3856] p-3.5 space-y-2">
            <div className="font-pixel text-[10px] text-cyan-200 flex items-center gap-1.5">
              <Sparkles size={13} className="text-cyan-300" /> Universal Skill Fusion
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Cast <strong className="text-white">any 2 different active skills</strong> back-to-back in battle to unleash a combined dual-effect Fusion strike.
            </p>
          </div>

          {fusionFirst && fusionSecond && (
            <div
              className="rounded-xl p-4 border bg-[#121626] space-y-3.5"
              style={{ borderColor: `${fusion.accent}aa` }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="text-[10px] text-amber-300 font-medium">
                    EX Signature Combo · +45% Power
                  </div>
                  <h3
                    className="font-pixel text-xs sm:text-sm"
                    style={{ color: fusion.glow }}
                  >
                    {fusion.name}
                  </h3>
                </div>
                <span
                  className={`text-[10px] font-medium shrink-0 ${
                    fusionReadyToUse ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {fusionReadyToUse ? 'Equipped & Ready' : 'Optional Pair'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 bg-[#0b0e18] rounded-xl px-3 py-3 border border-[#2a314d]">
                <div className="flex flex-col items-center gap-1.5 min-w-0 flex-1">
                  <div
                    className="w-11 h-11 rounded-full bg-[#151a2c] border-2 flex items-center justify-center"
                    style={{ borderColor: fusionFirst.accent }}
                  >
                    <SkillIconSvg icon={fusionFirst.icon} color={fusionFirst.glow} />
                  </div>
                  <span className="font-pixel text-[9px] text-slate-100 truncate max-w-full">
                    {fusionFirst.shortName}
                  </span>
                </div>

                <span className="font-pixel text-sm text-amber-300 shrink-0">+</span>

                <div className="flex flex-col items-center gap-1.5 min-w-0 flex-1">
                  <div
                    className="w-11 h-11 rounded-full bg-[#151a2c] border-2 flex items-center justify-center"
                    style={{ borderColor: fusionSecond.accent }}
                  >
                    <SkillIconSvg icon={fusionSecond.icon} color={fusionSecond.glow} />
                  </div>
                  <span className="font-pixel text-[9px] text-slate-100 truncate max-w-full">
                    {fusionSecond.shortName}
                  </span>
                </div>

                <span className="font-pixel text-sm text-slate-400 shrink-0">=</span>

                <div className="flex flex-col items-center gap-1.5 min-w-0 flex-1">
                  <div
                    className="w-12 h-12 rounded-full bg-[#151a2c] border-2 flex items-center justify-center"
                    style={{
                      borderColor: fusion.accent,
                      boxShadow: `0 0 12px ${fusion.accent}66`,
                    }}
                  >
                    <SkillIconSvg icon={fusion.icon} color={fusion.glow} />
                  </div>
                  <span
                    className="font-pixel text-[9px] truncate max-w-full"
                    style={{ color: fusion.glow }}
                  >
                    {fusion.shortName}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{fusion.desc}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
