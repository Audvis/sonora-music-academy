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
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#070712]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        {/* Logo */}
        <button
          type="button"
          onClick={() => onSelectTab('learn')}
          className="group flex shrink-0 items-center gap-2 focus:outline-none sm:gap-2.5"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-purple-600 to-cyan-400 shadow-lg shadow-fuchsia-500/30 transition group-hover:scale-105 sm:h-10 sm:w-10">
            <Music2 className="h-5 w-5 text-white" />
            <span className="absolute -right-1 -top-1 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-cyan-400" />
            </span>
          </div>
          <div className="text-left">
            <div className="flex items-center gap-1 font-display text-lg font-black tracking-tight text-white sm:gap-1.5 sm:text-xl">
              SONORA
              {progress.isPro && (
                <span className="rounded-md bg-gradient-to-r from-amber-300 to-orange-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                  PRO
                </span>
              )}
            </div>
            <div className="hidden text-[10px] font-semibold uppercase tracking-widest text-slate-400 sm:block">
              Academia Interactiva
            </div>
          </div>
        </button>

        {/* Center Nav Tabs (Desktop) */}
        <nav className="hidden items-center gap-1 rounded-2xl border border-white/8 bg-white/[0.03] p-1 lg:flex">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                  active
                    ? item.id === 'pricing'
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'bg-white/12 text-white shadow-inner'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Gamification & Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Streak */}
          <div
            className="hidden items-center gap-1 rounded-xl border border-orange-500/25 bg-orange-500/10 px-2.5 py-1.5 text-xs font-extrabold text-orange-300 sm:flex"
            title="Racha de días"
          >
            <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
            {progress.streak}
          </div>

          {/* XP */}
          <div
            className="flex items-center gap-1 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-2 py-1.5 text-[11px] font-extrabold text-cyan-300 sm:px-2.5 sm:text-xs"
            title="Experiencia total"
          >
            <Zap className="h-3.5 w-3.5 fill-cyan-400 text-cyan-400" />
            <span>{progress.xp}</span>
            <span className="hidden xs:inline sm:inline">XP</span>
          </div>

          {/* Hearts / Pro */}
          <div
            className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-extrabold sm:flex"
            title={progress.isPro ? 'Vidas ilimitadas PRO' : 'Vidas disponibles'}
          >
            {progress.isPro ? (
              <>
                <InfinityIcon className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-amber-300">PRO</span>
              </>
            ) : (
              <>
                <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                <span className="text-rose-200">{progress.hearts}</span>
              </>
            )}
          </div>

          {/* Notation Switcher */}
          <button
            type="button"
            onClick={onToggleNotation}
            title="Cambiar notación musical (Do-Re-Mi / C-D-E)"
            className="rounded-xl border border-white/10 bg-white/5 px-2 py-1.5 text-[11px] font-bold text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/10 sm:px-2.5 sm:text-xs"
          >
            {progress.notation === 'solfege' ? 'Do·Re' : 'C·D·E'}
          </button>

          {/* Audio Mute */}
          <button
            type="button"
            onClick={onToggleMute}
            title={progress.muted ? 'Activar sonido' : 'Silenciar'}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${
              progress.muted
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            {progress.muted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          {/* Upgrade CTA */}
          {!progress.isPro && (
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-fuchsia-500 px-3.5 py-1.5 text-xs font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 md:inline-flex"
            >
              <Crown className="h-3.5 w-3.5" />
              Hazte PRO
            </button>
          )}
        </div>
      </div>

      {/* Mobile Horizontal Nav Strip */}
      <div className="grid grid-cols-5 border-t border-white/6 bg-[#0a0a18]/90 px-1 py-1.5 lg:hidden">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold transition ${
                active ? 'bg-white/10 text-cyan-300' : 'text-slate-400'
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
