import React from 'react';
import {
  Award,
  Crown,
  Flame,
  GraduationCap,
  Heart,
  Infinity as InfinityIcon,
  Music2,
  Piano,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { AppTab, UserProgress } from '../types/music';

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  progress: UserProgress;
  onToggleMute: () => void;
  onToggleNotation: () => void;
  onOpenUpgrade: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  progress,
  onToggleMute,
  onToggleNotation,
  onOpenUpgrade,
}) => {
  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'learn', label: 'Aprender', icon: <GraduationCap className="h-4 w-4" /> },
    { id: 'studio', label: 'Estudio', icon: <Piano className="h-4 w-4" /> },
    { id: 'blitz', label: 'Blitz', icon: <Zap className="h-4 w-4" /> },
    { id: 'progress', label: 'Progreso', icon: <Award className="h-4 w-4" /> },
    { id: 'pricing', label: 'Planes', icon: <Crown className="h-4 w-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0B0B0D]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('learn')}
          className="group flex shrink-0 items-center gap-3 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D6B370]/30 bg-[#151412] text-[#D6B370] transition duration-200 group-hover:border-[#D6B370]/55 group-hover:bg-[#1B1915]">
            <Music2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2 font-display text-xl font-medium tracking-tight text-[#F5F3EE]">
              Sonora
              {progress.isPro && (
                <span className="rounded-full border border-[#D6B370]/35 bg-[#D6B370]/12 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E5C98E]">
                  Pro
                </span>
              )}
            </div>
            <div className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-500 sm:block">
              Academia Musical
            </div>
          </div>
        </button>

        {/* Center Nav Tabs (Desktop) */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all ${
                  active
                    ? item.id === 'pricing'
                      ? 'bg-[#D6B370] font-semibold text-[#0B0B0D]'
                      : 'bg-[#F5F3EE] font-semibold text-[#0B0B0D]'
                    : 'text-zinc-400 hover:text-[#F5F3EE]'
                }`}
              >
                <span className={active ? 'opacity-90' : 'opacity-70'}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls & Stats */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Compact Stat Cluster */}
          <div className="hidden items-center divide-x divide-white/[0.07] rounded-full border border-white/[0.07] bg-white/[0.025] px-1 py-1 text-xs sm:flex">
            <div
              className="flex items-center gap-1.5 px-2.5 text-zinc-300"
              title="Racha de días"
            >
              <Flame className="h-3.5 w-3.5 text-[#D6B370]" />
              <span className="font-mono-num font-medium">{progress.streak}</span>
            </div>
            <div
              className="flex items-center gap-1.5 px-2.5 text-zinc-200"
              title="Experiencia total"
            >
              <Zap className="h-3.5 w-3.5 text-[#D6B370]" />
              <span className="font-mono-num font-medium">{progress.xp}</span>
              <span className="text-[10px] text-zinc-500">XP</span>
            </div>
            <div
              className="flex items-center gap-1.5 px-2.5 text-zinc-300"
              title={progress.isPro ? 'Vidas ilimitadas PRO' : 'Vidas disponibles'}
            >
              {progress.isPro ? (
                <InfinityIcon className="h-3.5 w-3.5 text-[#D6B370]" />
              ) : (
                <>
                  <Heart className="h-3.5 w-3.5 fill-rose-400/80 text-rose-400" />
                  <span className="font-mono-num font-medium">{progress.hearts}</span>
                </>
              )}
            </div>
          </div>

          {/* Mobile XP pill */}
          <div
            className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 sm:hidden"
            title="Experiencia total"
          >
            <Zap className="h-3 w-3 text-[#D6B370]" />
            <span className="font-mono-num">{progress.xp}</span>
          </div>

          {/* Notation Switcher */}
          <button
            type="button"
            onClick={onToggleNotation}
            title="Cambiar notación musical (Do-Re-Mi / C-D-E)"
            className="btn-ghost rounded-full px-3 py-1.5 font-mono-num text-[11px] font-medium"
          >
            {progress.notation === 'solfege' ? 'Do·Re' : 'C·D·E'}
          </button>

          {/* Audio Mute */}
          <button
            type="button"
            onClick={onToggleMute}
            title={progress.muted ? 'Activar sonido' : 'Silenciar'}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
              progress.muted
                ? 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                : 'border-white/[0.09] bg-white/[0.04] text-zinc-300 hover:border-white/[0.16] hover:text-[#F5F3EE]'
            }`}
          >
            {progress.muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>

          {/* Upgrade CTA */}
          {!progress.isPro && (
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="btn-champagne hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold md:inline-flex"
            >
              <Crown className="h-3.5 w-3.5" />
              Hazte PRO
            </button>
          )}
        </div>
      </div>

      {/* Mobile Horizontal Nav Strip */}
      <div className="grid grid-cols-5 border-t border-white/[0.06] bg-[#0B0B0D]/95 px-2 py-1.5 lg:hidden">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-medium transition ${
                active ? 'bg-white/[0.08] text-[#E5C98E]' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
