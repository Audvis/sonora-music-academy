import React, { useState } from 'react';
import { ExerciseRunner } from './components/exercises/ExerciseRunner';
import { LearningPath } from './components/LearningPath';
import { Navbar } from './components/Navbar';
import { PricingModal } from './components/PricingModal';
import { PricingView } from './components/PricingView';
import { ProgressView } from './components/ProgressView';
import { SpeedBlitzView } from './components/SpeedBlitzView';
import { StudioLab } from './components/StudioLab';
import { useProgress } from './hooks/useProgress';
import { AppTab, ExerciseModule } from './types/music';

export function App() {
  const {
    progress,
    toggleMute,
    toggleNotation,
    loseHeart,
    refillHearts,
    completeModule,
    recordBlitzScore,
    activatePro,
    downgradeToFree,
    resetProgress,
  } = useProgress();

  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [activeModule, setActiveModule] = useState<ExerciseModule | null>(null);
  const [upgradeModal, setUpgradeModal] = useState<{ open: boolean; reason?: string }>({
    open: false,
  });

  const openUpgrade = (reason?: string) => {
    setUpgradeModal({ open: true, reason });
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveModule(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartModule = (mod: ExerciseModule) => {
    setActiveModule(mod);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-studio-mesh flex min-h-screen flex-col text-white">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        progress={progress}
        onToggleMute={toggleMute}
        onToggleNotation={toggleNotation}
        onOpenUpgrade={() => openUpgrade()}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeModule ? (
          <ExerciseRunner
            module={activeModule}
            progress={progress}
            onExit={() => setActiveModule(null)}
            onLoseHeart={loseHeart}
            onComplete={completeModule}
            onOpenUpgrade={openUpgrade}
            onRefillHearts={refillHearts}
          />
        ) : (
          <>
            {activeTab === 'learn' && (
              <LearningPath
                progress={progress}
                onStartModule={handleStartModule}
                onOpenUpgrade={openUpgrade}
                onGoStudio={() => handleSelectTab('studio')}
                onGoBlitz={() => handleSelectTab('blitz')}
              />
            )}

            {activeTab === 'studio' && (
              <StudioLab progress={progress} onOpenUpgrade={openUpgrade} />
            )}

            {activeTab === 'blitz' && (
              <SpeedBlitzView
                progress={progress}
                onRecordScore={recordBlitzScore}
                onOpenUpgrade={openUpgrade}
              />
            )}

            {activeTab === 'progress' && (
              <ProgressView
                progress={progress}
                onOpenUpgrade={openUpgrade}
                onDowngradeToFree={downgradeToFree}
                onResetProgress={resetProgress}
              />
            )}

            {activeTab === 'pricing' && (
              <div className="py-2">
                <PricingView
                  progress={progress}
                  onActivatePro={activatePro}
                  onDowngradeToFree={downgradeToFree}
                />
              </div>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-white/6 bg-[#06060f]/70 py-5 text-center text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <span>
            <strong className="font-display text-slate-300">SONORA</strong> — Academia
            Interactiva de Música • Audio sintetizado en vivo con Web Audio API
          </span>
          <span>Notación actual: {progress.notation === 'solfege' ? 'Do-Re-Mi' : 'C-D-E'}</span>
        </div>
      </footer>

      <PricingModal
        open={upgradeModal.open}
        reason={upgradeModal.reason}
        progress={progress}
        onClose={() => setUpgradeModal({ open: false })}
        onActivatePro={activatePro}
        onDowngradeToFree={downgradeToFree}
      />
    </div>
  );
}

export default App;
