import { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  HelpCircle,
  Music,
  Smartphone,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SettingsState } from '../types/game';

interface SettingsScreenProps {
  settings: SettingsState;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<SettingsState>) => void;
  onOpenTutorial: () => void;
  onResetProgress: () => void;
}

export function SettingsScreen({
  settings,
  onBack,
  onUpdateSettings,
  onOpenTutorial,
  onResetProgress,
}: SettingsScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex flex-col min-h-[100dvh] w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-8 gap-5">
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
        <h1 className="font-display text-xl font-bold text-white">Settings</h1>
        <div className="min-w-[44px]" />
      </header>

      {/* Audio & Haptics */}
      <section className="rounded-3xl bg-white/[0.06] border border-white/12 divide-y divide-white/10 overflow-hidden">
        <SettingToggleRow
          icon={settings.soundEnabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
          title="Sound Effects"
          description="Glass taps, pouring water, and completion chimes"
          checked={settings.soundEnabled}
          onToggle={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
        />
        <SettingToggleRow
          icon={<Music size={19} />}
          title="Ambient Music"
          description="Calm crystal synth tones during play"
          checked={settings.musicEnabled}
          onToggle={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
        />
        <SettingToggleRow
          icon={<Smartphone size={19} />}
          title="Vibration"
          description="Subtle haptic feedback on pours and seals"
          checked={settings.vibrationEnabled}
          onToggle={() => onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
        />
      </section>

      {/* Graphics & Accessibility */}
      <section className="rounded-3xl bg-white/[0.06] border border-white/12 divide-y divide-white/10 overflow-hidden">
        <SettingToggleRow
          icon={<Sparkles size={19} />}
          title="High Graphics"
          description="Rising bubbles, bottle glow halos, and sparkles"
          checked={settings.highGraphics}
          onToggle={() => onUpdateSettings({ highGraphics: !settings.highGraphics })}
        />
        <SettingToggleRow
          icon={<Eye size={19} />}
          title="Colorblind Symbols"
          description="Show distinct geometric symbols on every liquid layer"
          checked={settings.colorblindSymbols}
          onToggle={() =>
            onUpdateSettings({ colorblindSymbols: !settings.colorblindSymbols })
          }
        />
        <SettingToggleRow
          icon={<HelpCircle size={19} />}
          title="Launch Tip Screen"
          description="Show animated bottle loading tips on startup"
          checked={settings.showTipsOnLaunch}
          onToggle={() =>
            onUpdateSettings({ showTipsOnLaunch: !settings.showTipsOnLaunch })
          }
        />
      </section>

      {/* Actions */}
      <section className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onOpenTutorial}
          className="w-full min-h-[52px] px-4 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 flex items-center justify-between text-left transition-colors"
        >
          <span className="text-sm font-semibold text-white">How to Play Tutorial</span>
          <HelpCircle size={18} className="text-violet-200" />
        </button>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="w-full min-h-[52px] px-4 rounded-2xl bg-rose-500/12 hover:bg-rose-500/20 border border-rose-400/25 flex items-center justify-between text-left transition-colors"
        >
          <span className="text-sm font-semibold text-rose-200">Reset Local Save Data</span>
          <Trash2 size={18} className="text-rose-300" />
        </button>
      </section>

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Reset progress confirmation"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#1A103D] border border-white/15 p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl font-bold text-white">
              Reset All Progress?
            </h2>
            <p className="mt-2 text-sm text-violet-200/80">
              This will erase unlocked levels, coins, customization items, and stats on this device.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[46px] rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetProgress();
                }}
                className="min-h-[46px] rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingToggleRow({
  icon,
  title,
  description,
  checked,
  onToggle,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="w-full px-4 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-white/[0.08] flex items-center justify-center text-violet-200 shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">{title}</p>
          <p className="text-xs text-violet-200/70">{description}</p>
        </div>
      </div>

      <div
        className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
          checked ? 'bg-violet-500' : 'bg-white/20'
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
    </button>
  );
}
