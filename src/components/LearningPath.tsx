import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Crown,
  Drum,
  Flame,
  GraduationCap,
  Headphones,
  Layers,
  Lock,
  Music,
  Piano,
  Play,
  Sparkles,
  Star,
  Volume2,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DAILY_CHALLENGE_MODULE, SCALE_MODULES } from '../data/curriculum';
import { getNoteLabel, getRankForXp } from '../data/musicTheory';
import {
  ExerciseKind,
  ExerciseModule,
  UserProgress,
} from '../types/music';

interface LearningPathProps {
  progress: UserProgress;
  onStartModule: (module: ExerciseModule) => void;
  onOpenUpgrade: (reason?: string) => void;
  onGoStudio: () => void;
  onGoBlitz: () => void;
}

const KIND_ICON: Record<ExerciseKind, React.ReactNode> = {
  staff: <Music className="h-3.5 w-3.5" />,
  rhythm: <Drum className="h-3.5 w-3.5" />,
  'melody-memory': <Sparkles className="h-3.5 w-3.5" />,
  'chord-builder': <Layers className="h-3.5 w-3.5" />,
  'ear-training': <Headphones className="h-3.5 w-3.5" />,
};

export const LearningPath: React.FC<LearningPathProps> = ({
  progress,
  onStartModule,
  onOpenUpgrade,
  onGoStudio,
  onGoBlitz,
}) => {
  const [selectedModuleId, setSelectedModuleId] = useState<string>(SCALE_MODULES[0].id);
  const [activeScaleNoteIdx, setActiveScaleNoteIdx] = useState<number>(-1);
  const [isPlayingScale, setIsPlayingScale] = useState(false);

  const selectedModule = useMemo(
    () => SCALE_MODULES.find((m) => m.id === selectedModuleId) ?? SCALE_MODULES[0],
    [selectedModuleId]
  );

  const chapters = useMemo(
    () => selectedModule.lessons.filter((l) => !l.isExam),
    [selectedModule]
  );
  const moduleExam = useMemo(
    () => selectedModule.lessons.find((l) => l.isExam) ?? null,
    [selectedModule]
  );

  const rank = getRankForXp(progress.xp);
  const rankProgress = Math.min(
    100,
    Math.round(((progress.xp - rank.minXp) / Math.max(1, rank.maxXp - rank.minXp)) * 100)
  );

  const today = new Date().toISOString().slice(0, 10);
  const dailyDone = progress.dailyCompletedDate === today;

  const completedInSelected = selectedModule.lessons.filter(
    (l) => progress.completedModules[l.id]?.completed
  ).length;
  const completedChaptersCount = chapters.filter(
    (l) => progress.completedModules[l.id]?.completed
  ).length;
  const modulePercent = Math.round(
    (completedInSelected / Math.max(1, selectedModule.lessons.length)) * 100
  );

  const handleLessonClick = (lesson: ExerciseModule) => {
    if (lesson.isPro && !progress.isPro) {
      onOpenUpgrade(
        `"${lesson.title}" forma parte de Sonora PRO. Desbloquea los módulos de La Menor y Re Mayor, oído puro y vidas ilimitadas.`
      );
      return;
    }
    soundEngine.clearScheduled();
    onStartModule(lesson);
  };

  const playModuleScale = () => {
    soundEngine.clearScheduled();
    setIsPlayingScale(true);
    setActiveScaleNoteIdx(-1);
    soundEngine.playSequence(
      selectedModule.scaleNotes,
      260,
      (_noteId, idx) => setActiveScaleNoteIdx(idx),
      () => {
        setIsPlayingScale(false);
        setActiveScaleNoteIdx(-1);
      }
    );
  };

  const playSingleScaleNote = (noteId: string, idx: number) => {
    soundEngine.clearScheduled();
    setIsPlayingScale(false);
    setActiveScaleNoteIdx(idx);
    soundEngine.playNote(noteId, { duration: 0.85 });
    window.setTimeout(() => setActiveScaleNoteIdx(-1), 500);
  };

  const highlightSet = new Set(selectedModule.highlightNotes ?? []);

  return (
    <div className="space-y-12">
      {/* Editorial Hero Section */}
      <section className="glass-card rounded-3xl p-7 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-col gap-1 text-[11px] font-semibold uppercase tracking-[0.18em] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
              <span className="text-[#D6B370]">{rank.name}</span>
              <span className="hidden text-zinc-600 sm:inline">•</span>
              <span className="text-zinc-400">
                {progress.isPro
                  ? 'Membresía Sonora Pro'
                  : 'Plan Gratuito · Módulos de Do y Sol abiertos'}
              </span>
            </div>

            <h1 className="font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#F5F3EE] sm:text-5xl">
              Aprende música{' '}
              <span className="italic text-[#E5C98E]">lección a lección</span>
            </h1>

            <p className="max-w-lg text-[15px] leading-relaxed text-zinc-400">
              Avanza por módulos organizados por escala: primero comprende la teoría en
              el pentagrama y el ritmo, luego practícalo al instante y aprueba cada examen final.
            </p>

            {/* Refined XP Progress */}
            <div className="max-w-sm space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-400">Progreso de rango</span>
                <span className="font-mono-num text-zinc-300">
                  {progress.xp} / {rank.maxXp === 99999 ? '∞' : rank.maxXp} XP
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-[#D6B370] transition-all duration-700"
                  style={{ width: `${Math.max(6, rankProgress)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoStudio}
                className="btn-ivory inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                <Piano className="h-4 w-4" />
                Estudio Libre
              </button>
              <button
                type="button"
                onClick={onGoBlitz}
                className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
              >
                <Zap className="h-4 w-4 text-[#D6B370]" />
                Modo Blitz
              </button>
            </div>
          </div>

          {/* Daily Challenge Editorial Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#D6B370]/20 bg-[#141311] p-6 shadow-inner">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6B370]">
                  <Flame className="h-3.5 w-3.5" />
                  Reto Diario
                </span>
                <span className="font-mono-num text-xs font-medium text-zinc-400">
                  +120 XP
                </span>
              </div>

              <h2 className="mt-3 font-display text-2xl font-medium text-[#F5F3EE]">
                {DAILY_CHALLENGE_MODULE.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {DAILY_CHALLENGE_MODULE.description}
              </p>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  {dailyDone ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-300">Completado hoy</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5 text-zinc-500" />
                      <span>4 retos · 3 min</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onStartModule(DAILY_CHALLENGE_MODULE)}
                  className="btn-champagne inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {dailyDone ? 'Volver a jugar' : 'Comenzar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum by Scale Modules */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
              Plan de Estudios por Escala
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium text-[#F5F3EE]">
              Módulos y Capítulos
            </h2>
          </div>

          {!progress.isPro && (
            <button
              type="button"
              onClick={() => onOpenUpgrade()}
              className="btn-ghost inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-medium text-[#E5C98E] sm:self-auto"
            >
              <Crown className="h-3.5 w-3.5 text-[#D6B370]" />
              Desbloquear Módulos 3 y 4 con PRO
            </button>
          )}
        </div>

        {/* 4 Scale Module Tabs */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SCALE_MODULES.map((mod) => {
            const isSelected = selectedModule.id === mod.id;
            const doneCount = mod.lessons.filter(
              (l) => progress.completedModules[l.id]?.completed
            ).length;
            const examPassed = mod.lessons.some(
              (l) => l.isExam && progress.completedModules[l.id]?.completed
            );

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  soundEngine.clearScheduled();
                  setIsPlayingScale(false);
                  setActiveScaleNoteIdx(-1);
                  setSelectedModuleId(mod.id);
                }}
                className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-[#D6B370]/45 bg-[#181715]'
                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14] hover:bg-white/[0.04]'
                }`}
              >
                {isSelected && (
                  <div
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{ backgroundColor: mod.accentColor }}
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    {mod.badge}
                  </span>
                  {mod.isPro && !progress.isPro ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#D6B370]">
                      <Crown className="h-3 w-3" /> Pro
                    </span>
                  ) : examPassed ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> Aprobado
                    </span>
                  ) : (
                    <span className="font-mono-num text-[11px] text-zinc-400">
                      {doneCount}/{mod.lessons.length}
                    </span>
                  )}
                </div>

                <div
                  className={`mt-2 font-display text-lg font-medium leading-snug sm:text-xl ${
                    isSelected ? 'text-[#F5F3EE]' : 'text-zinc-300 group-hover:text-[#F5F3EE]'
                  }`}
                >
                  {mod.title.replace('Escala de ', '')}
                </div>
                <div className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                  {mod.keySignature}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Scale Module Overview Card (with interactive playable scale!) */}
        <div className="glass-card rounded-3xl p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
                <span className="text-[#D6B370]">{selectedModule.badge}</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-400">{selectedModule.keySignature}</span>
                <span className="text-zinc-600">·</span>
                <span className="font-mono-num text-zinc-400">
                  {completedInSelected}/{selectedModule.lessons.length} completados
                </span>
              </div>

              <h3 className="font-display text-2xl font-medium text-[#F5F3EE] sm:text-3xl">
                {selectedModule.title}
              </h3>
              <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
                {selectedModule.description}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-2.5 lg:items-end">
              <button
                type="button"
                disabled={isPlayingScale}
                onClick={playModuleScale}
                className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium disabled:opacity-50"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#D6B370]" />
                {isPlayingScale ? 'Escuchando escala...' : 'Escuchar escala completa'}
              </button>
              <div className="w-full max-w-[200px]">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full bg-[#D6B370] transition-all duration-500"
                    style={{ width: `${Math.max(4, modulePercent)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Notes of the Scale */}
          <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-4">
            <span className="mr-1.5 text-[11px] font-medium text-zinc-500">
              Notas de la escala:
            </span>
            {selectedModule.scaleNotes.map((noteId, idx) => {
              const isHighlighted = highlightSet.has(noteId);
              const isActive = activeScaleNoteIdx === idx;
              return (
                <button
                  key={`${selectedModule.id}-${noteId}-${idx}`}
                  type="button"
                  onClick={() => playSingleScaleNote(noteId, idx)}
                  title={`Escuchar ${getNoteLabel(noteId, progress.notation, true)}`}
                  className={`rounded-full border px-2.5 py-1 font-mono-num text-[11px] font-medium transition ${
                    isActive
                      ? 'scale-105 border-[#F5F3EE] bg-[#D6B370] text-[#0B0B0D]'
                      : isHighlighted
                      ? 'border-[#D6B370]/45 bg-[#D6B370]/12 text-[#E5C98E] hover:bg-[#D6B370]/20'
                      : 'border-white/[0.08] bg-white/[0.025] text-zinc-300 hover:border-white/[0.18] hover:text-[#F5F3EE]'
                  }`}
                >
                  {getNoteLabel(noteId, progress.notation)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chapters Grid (Theory + Practice) */}
        <div className="grid gap-4 md:grid-cols-2">
          {chapters.map((lesson, idx) => {
            const lessonProg = progress.completedModules[lesson.id];
            const locked = lesson.isPro && !progress.isPro;
            const theoryCount = lesson.theory?.length ?? 0;

            return (
              <div
                key={lesson.id}
                onClick={() => handleLessonClick(lesson)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleLessonClick(lesson);
                  }
                }}
                className="glass-card glass-card-hover group relative flex cursor-pointer flex-col justify-between rounded-2xl p-6 text-left"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border font-mono-num text-xs font-semibold ${
                          lessonProg?.completed
                            ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300'
                            : 'border-[#D6B370]/30 bg-[#151412] text-[#E5C98E]'
                        }`}
                      >
                        {lessonProg?.completed ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          String(lesson.chapterNumber ?? idx + 1).padStart(2, '0')
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                        <span className="text-[#D6B370]">{KIND_ICON[lesson.kind]}</span>
                        {lesson.focusLabel ?? lesson.chapterBadge}
                      </span>
                    </div>

                    {lesson.isPro ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#D6B370]/30 bg-[#D6B370]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E5C98E]">
                        {locked ? <Lock className="h-2.5 w-2.5" /> : <Crown className="h-2.5 w-2.5" />}
                        Pro
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-zinc-500">
                        {lesson.chapterBadge}
                      </span>
                    )}
                  </div>

                  <h4 className="mt-4 font-display text-2xl font-medium text-[#F5F3EE] transition group-hover:text-[#E5C98E]">
                    {lesson.title}
                  </h4>
                  <p className="mt-0.5 text-xs font-medium text-[#D6B370]/90">
                    {lesson.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {lesson.description}
                  </p>

                  {/* Lesson structure pills (Theory -> Exercises) */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                    {theoryCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-0.5">
                        <BookOpen className="h-3 w-3 text-[#D6B370]" />
                        {theoryCount} {theoryCount === 1 ? 'tema teórico' : 'temas teóricos'}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-0.5">
                      <Play className="h-2.5 w-2.5 text-[#D6B370]" />
                      {lesson.questions.length} ejercicios
                    </span>
                  </div>
                </div>

                {/* Footer stats + Action */}
                <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            lessonProg && s <= lessonProg.stars
                              ? 'fill-[#D6B370] text-[#D6B370]'
                              : 'text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono-num text-xs text-zinc-400">
                      +{lesson.xpReward} XP
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      locked
                        ? 'border border-[#D6B370]/30 text-[#E5C98E] group-hover:bg-[#D6B370] group-hover:text-[#0B0B0D]'
                        : 'bg-white/[0.06] text-[#F5F3EE] group-hover:bg-[#F5F3EE] group-hover:text-[#0B0B0D]'
                    }`}
                  >
                    {locked ? (
                      <>
                        <Lock className="h-3 w-3" /> Desbloquear
                      </>
                    ) : lessonProg?.completed ? (
                      <>
                        Repasar <ArrowRight className="h-3 w-3" />
                      </>
                    ) : (
                      <>
                        Empezar <ArrowRight className="h-3 w-3" />
                      </>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* End-of-Module Combined Exam Card */}
        {moduleExam && (() => {
          const examProg = progress.completedModules[moduleExam.id];
          const locked = moduleExam.isPro && !progress.isPro;
          return (
            <div
              onClick={() => handleLessonClick(moduleExam)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleLessonClick(moduleExam);
                }
              }}
              className="group relative flex cursor-pointer flex-col justify-between gap-6 rounded-3xl border border-[#D6B370]/30 bg-gradient-to-r from-[#191612] via-[#151412] to-[#121215] p-6 transition-all hover:border-[#D6B370]/55 sm:flex-row sm:items-center sm:p-7"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#D6B370]/35 bg-[#D6B370]/12 text-[#E5C98E]">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
                    <span className="text-[#D6B370]">
                      {moduleExam.chapterBadge ?? 'Examen Final'}
                    </span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-400">{moduleExam.focusLabel}</span>
                    {examProg?.completed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Aprobado ({examProg.bestAccuracy}%)
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1.5 font-display text-2xl font-medium text-[#F5F3EE] transition group-hover:text-[#E5C98E]">
                    {moduleExam.title}
                  </h4>
                  <p className="mt-1 max-w-xl text-sm text-zinc-400">
                    {moduleExam.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                    <span className="font-mono-num text-zinc-300">
                      {moduleExam.questions.length} retos combinados
                    </span>
                    <span>·</span>
                    <span>Aprobación ≥ {moduleExam.passThreshold ?? 75}%</span>
                    <span>·</span>
                    <span className="font-mono-num text-[#E5C98E]">
                      +{moduleExam.xpReward} XP
                    </span>
                    <span>·</span>
                    <span>
                      Capítulos listos: {completedChaptersCount}/{chapters.length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    locked
                      ? 'border border-[#D6B370]/35 text-[#E5C98E] group-hover:bg-[#D6B370] group-hover:text-[#0B0B0D]'
                      : 'btn-champagne'
                  }`}
                >
                  {locked ? (
                    <>
                      <Lock className="h-4 w-4" /> Desbloquear PRO
                    </>
                  ) : examProg?.completed ? (
                    <>
                      Repetir examen <ArrowRight className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Presentar examen <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </span>
              </div>
            </div>
          );
        })()}
      </section>
    </div>
  );
};
