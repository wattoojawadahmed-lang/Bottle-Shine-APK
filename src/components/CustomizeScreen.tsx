import { useState } from 'react';
import { ArrowLeft, Check, Coins, Lock } from 'lucide-react';
import {
  BACKGROUND_THEMES,
  BOTTLE_SKINS,
  PLAYER_AVATARS,
  VISUAL_EFFECTS,
  WATER_PALETTES,
} from '../data/customization';
import type {
  AvatarId,
  BackgroundId,
  BottleSkinId,
  EffectId,
  PaletteId,
  PlayerSaveData,
} from '../types/game';
import { Bottle3D } from './Bottle3D';
import { PlayerAvatar } from './PlayerAvatar';

interface CustomizeScreenProps {
  save: PlayerSaveData;
  onBack: () => void;
  onUnlockAndEquip: (payload: {
    category: 'skin' | 'palette' | 'background' | 'effect' | 'avatar';
    id: string;
    cost: number;
    label: string;
  }) => { ok: boolean; reason?: string };
}

type CustomTab = 'skin' | 'palette' | 'background' | 'effect' | 'avatar';

export function CustomizeScreen({
  save,
  onBack,
  onUnlockAndEquip,
}: CustomizeScreenProps) {
  const [tab, setTab] = useState<CustomTab>('skin');
  const [notice, setNotice] = useState<string | null>(null);

  const previewSwatches =
    WATER_PALETTES[save.equippedPalette]?.swatches || WATER_PALETTES.prism.swatches;

  const triggerAction = (
    category: CustomTab,
    id: string,
    cost: number,
    label: string
  ) => {
    const res = onUnlockAndEquip({ category, id, cost, label });
    if (!res.ok && res.reason) {
      setNotice(res.reason);
      window.setTimeout(() => setNotice(null), 2200);
    } else {
      setNotice(null);
    }
  };

  const tabs: { id: CustomTab; label: string }[] = [
    { id: 'skin', label: 'Bottles' },
    { id: 'palette', label: 'Colors' },
    { id: 'background', label: 'Themes' },
    { id: 'effect', label: 'Effects' },
    { id: 'avatar', label: 'Avatars' },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-8 gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-white/[0.08] border border-white/15 hover:bg-white/[0.14] text-white"
        >
          <ArrowLeft size={19} />
        </button>

        <h1 className="font-display text-xl font-bold text-white">Customize</h1>

        <div className="flex items-center gap-1.5 min-h-[44px] px-3 rounded-2xl bg-white/[0.08] border border-white/15">
          <Coins size={16} className="text-amber-300" />
          <span className="font-mono-nums text-sm font-bold text-white">{save.coins}</span>
        </div>
      </header>

      {/* Live Preview Stage */}
      <div className="p-4 rounded-3xl bg-white/[0.06] border border-white/12 flex items-center justify-center gap-6">
        <Bottle3D
          layers={[0, 1, 2, 5]}
          swatches={previewSwatches}
          skin={save.equippedSkin}
          effect={save.equippedEffect}
          colorblindSymbols={save.settings.colorblindSymbols}
          compact
        />
        <Bottle3D
          layers={[0, 0, 0, 0]}
          swatches={previewSwatches}
          skin={save.equippedSkin}
          effect={save.equippedEffect}
          isComplete
          colorblindSymbols={save.settings.colorblindSymbols}
          compact
        />
        <div className="hidden sm:flex flex-col gap-1 text-left">
          <span className="text-xs text-violet-200/75">Active Loadout</span>
          <span className="text-sm font-semibold text-white">
            {BOTTLE_SKINS.find((s) => s.id === save.equippedSkin)?.name}
          </span>
          <span className="text-xs text-sky-200/85">
            {WATER_PALETTES[save.equippedPalette]?.name} ·{' '}
            {VISUAL_EFFECTS.find((e) => e.id === save.equippedEffect)?.name}
          </span>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-400/35 text-center text-xs font-semibold text-rose-200">
          {notice}
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex gap-1.5 overflow-x-auto p-1 rounded-2xl bg-black/30 border border-white/10">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 min-w-[72px] min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              tab === t.id
                ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow'
                : 'text-violet-200/75 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {tab === 'skin' &&
          BOTTLE_SKINS.map((item) => {
            const unlocked = save.unlockedSkins.includes(item.id as BottleSkinId);
            const equipped = save.equippedSkin === item.id;
            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  equipped
                    ? 'bg-violet-600/25 border-violet-300/60'
                    : 'bg-white/[0.06] border-white/12'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-20 flex items-center justify-center shrink-0">
                    <Bottle3D
                      layers={[0, 1, 5]}
                      swatches={previewSwatches}
                      skin={item.id}
                      effect={save.equippedEffect}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">{item.name}</h3>
                    <p className="text-xs text-violet-200/75 mt-0.5">{item.description}</p>
                  </div>
                </div>
                <ItemActionButton
                  unlocked={unlocked}
                  equipped={equipped}
                  cost={item.cost}
                  onClick={() => triggerAction('skin', item.id, item.cost, item.name)}
                />
              </div>
            );
          })}

        {tab === 'palette' &&
          Object.values(WATER_PALETTES).map((pal) => {
            const unlocked = save.unlockedPalettes.includes(pal.id as PaletteId);
            const equipped = save.equippedPalette === pal.id;
            return (
              <div
                key={pal.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  equipped
                    ? 'bg-violet-600/25 border-violet-300/60'
                    : 'bg-white/[0.06] border-white/12'
                }`}
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white">{pal.name}</h3>
                  <p className="text-xs text-violet-200/75 mt-0.5">{pal.description}</p>
                  <div className="flex items-center gap-1.5 mt-2.5">
                    {pal.swatches.slice(0, 6).map((sw) => (
                      <span
                        key={sw.id}
                        className="w-5 h-5 rounded-full border border-white/30"
                        style={{ background: `linear-gradient(135deg, ${sw.top}, ${sw.base})` }}
                      />
                    ))}
                  </div>
                </div>
                <ItemActionButton
                  unlocked={unlocked}
                  equipped={equipped}
                  cost={pal.cost}
                  onClick={() => triggerAction('palette', pal.id, pal.cost, pal.name)}
                />
              </div>
            );
          })}

        {tab === 'background' &&
          BACKGROUND_THEMES.map((theme) => {
            const unlocked = save.unlockedBackgrounds.includes(theme.id as BackgroundId);
            const equipped = save.equippedBackground === theme.id;
            return (
              <div
                key={theme.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  equipped
                    ? 'bg-violet-600/25 border-violet-300/60'
                    : 'bg-white/[0.06] border-white/12'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-12 h-12 rounded-2xl border border-white/25 shrink-0"
                    style={{
                      background: `linear-gradient(160deg, ${theme.previewColors[0]}, ${theme.previewColors[1]}, ${theme.previewColors[2]})`,
                    }}
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">{theme.name}</h3>
                    <p className="text-xs text-violet-200/75 mt-0.5">{theme.description}</p>
                  </div>
                </div>
                <ItemActionButton
                  unlocked={unlocked}
                  equipped={equipped}
                  cost={theme.cost}
                  onClick={() => triggerAction('background', theme.id, theme.cost, theme.name)}
                />
              </div>
            );
          })}

        {tab === 'effect' &&
          VISUAL_EFFECTS.map((ef) => {
            const unlocked = save.unlockedEffects.includes(ef.id as EffectId);
            const equipped = save.equippedEffect === ef.id;
            return (
              <div
                key={ef.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  equipped
                    ? 'bg-violet-600/25 border-violet-300/60'
                    : 'bg-white/[0.06] border-white/12'
                }`}
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white">{ef.name}</h3>
                  <p className="text-xs text-violet-200/75 mt-0.5">{ef.description}</p>
                </div>
                <ItemActionButton
                  unlocked={unlocked}
                  equipped={equipped}
                  cost={ef.cost}
                  onClick={() => triggerAction('effect', ef.id, ef.cost, ef.name)}
                />
              </div>
            );
          })}

        {tab === 'avatar' &&
          PLAYER_AVATARS.map((av) => {
            const unlocked = save.unlockedAvatars.includes(av.id as AvatarId);
            const equipped = save.avatarId === av.id;
            return (
              <div
                key={av.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  equipped
                    ? 'bg-violet-600/25 border-violet-300/60'
                    : 'bg-white/[0.06] border-white/12'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar avatarId={av.id} size="md" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">{av.name}</h3>
                    <p className="text-xs text-violet-200/75">Profile emblem</p>
                  </div>
                </div>
                <ItemActionButton
                  unlocked={unlocked}
                  equipped={equipped}
                  cost={av.cost}
                  onClick={() => triggerAction('avatar', av.id, av.cost, av.name)}
                />
              </div>
            );
          })}
      </div>
    </div>
  );
}

function ItemActionButton({
  unlocked,
  equipped,
  cost,
  onClick,
}: {
  unlocked: boolean;
  equipped: boolean;
  cost: number;
  onClick: () => void;
}) {
  if (equipped) {
    return (
      <span className="shrink-0 min-h-[44px] px-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold flex items-center gap-1">
        <Check size={14} />
        <span>Equipped</span>
      </span>
    );
  }
  if (unlocked) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="shrink-0 min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors"
      >
        Equip
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 min-h-[44px] px-3.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
    >
      <Lock size={12} />
      <span className="font-mono-nums">{cost}</span>
    </button>
  );
}
