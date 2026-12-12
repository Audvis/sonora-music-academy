import React, { useState } from 'react';
import {
  Check,
  CreditCard,
  Crown,
  Infinity as InfinityIcon,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { UserProgress } from '../types/music';
import { ConfettiBurst } from './ConfettiBurst';

interface PricingViewProps {
  progress: UserProgress;
  onActivatePro: (plan: 'monthly' | 'annual') => void;
  onDowngradeToFree: () => void;
  highlightReason?: string;
  onCloseModal?: () => void;
}

const FREE_FEATURES = [
  'Nivel 1 (Principiante) 100% desbloqueado',
  '3 módulos interactivos de Nivel 2 (Intermedio)',
  'Reto Diario gratuito todos los días',
  'Estudio Libre con Piano Acústico y 3 escalas',
  'Modo Blitz Clásico (notas naturales)',
  '5 vidas por sesión con recarga',
];

const PRO_FEATURES = [
  'Todos los 4 niveles desbloqueados (Principiante → Maestro)',
  'Vidas ilimitadas sin interrupciones',
  'Acordes 7ma, Progresiones Armónicas y Oído Puro',
  'Estudio Libre completo: Synth Neón, Rhodes Lo-Fi y Órgano Vintage',
  'Escalas avanzadas (Blues, Pentatónica Menor, Dórica)',
  'Modo Blitz Turbo Maestro (sostenidos y combos x5)',
  'Diagnóstico Inteligente de habilidades musicales',
];

export const PricingView: React.FC<PricingViewProps> = ({
  progress,
  onActivatePro,
  onDowngradeToFree,
  highlightReason,
  onCloseModal,
}) => {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const [showCheckout, setShowCheckout] = useState(false);
  const [holderName, setHolderName] = useState('Alex Rivera');
  const [justActivated, setJustActivated] = useState(false);

  const handleConfirmDemoCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    onActivatePro(billing);
    setShowCheckout(false);
    setJustActivated(true);
    window.setTimeout(() => {
      setJustActivated(false);
      onCloseModal?.();
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <ConfettiBurst active={justActivated} />

      {/* Header */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-amber-300">
          <Crown className="h-3.5 w-3.5" />
          Elige tu ritmo de aprendizaje
        </span>
        <h2 className="mt-3 font-display text-3xl font-black text-white sm:text-4xl">
          Empieza gratis, evoluciona con{' '}
          <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-fuchsia-400 bg-clip-text text-transparent">
            Sonora PRO
          </span>
        </h2>

        {highlightReason && (
          <div className="mx-auto mt-3 max-w-xl rounded-2xl border border-amber-400/30 bg-amber-500/12 px-4 py-2.5 text-sm font-medium text-amber-200">
            ✨ {highlightReason}
          </div>
        )}

        {/* Billing Toggle */}
        <div className="mt-6 inline-flex items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              billing === 'monthly'
                ? 'bg-white/15 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Mensual
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              billing === 'annual'
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Anual
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                billing === 'annual'
                  ? 'bg-slate-950/20 text-slate-950'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              -50%
            </span>
          </button>
        </div>
      </div>

      {/* Just activated celebration */}
      {justActivated && (
        <div className="animate-pop-in mx-auto max-w-lg rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-5 text-center">
          <div className="font-display text-2xl font-black text-emerald-300">
            🎉 ¡Bienvenido a Sonora PRO!
          </div>
          <p className="mt-1 text-sm text-white">
            Todos los niveles, timbres de estudio y vidas ilimitadas ya están activos.
          </p>
        </div>
      )}

      {/* Demo Checkout Panel */}
      {showCheckout ? (
        <form
          onSubmit={handleConfirmDemoCheckout}
          className="glass-card animate-pop-in mx-auto max-w-lg rounded-3xl border border-amber-400/35 p-6 sm:p-7"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-amber-400" />
              <h3 className="font-display text-lg font-black text-white">
                Checkout Interactivo (Modo Demo)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowCheckout(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-2 text-xs text-cyan-200">
            🔒 <strong>Simulación segura:</strong> No se realiza ningún cobro real. Al
            confirmar se desbloquea Sonora PRO al instante en tu navegador.
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-3">
            <div>
              <div className="text-sm font-bold text-white">
                Plan Sonora PRO ({billing === 'annual' ? 'Anual' : 'Mensual'})
              </div>
              <div className="text-xs text-slate-400">
                Acceso inmediato a los 4 niveles + Estudio completo
              </div>
            </div>
            <div className="font-display text-xl font-black text-amber-300">
              {billing === 'annual' ? '$59.99/año' : '$9.99/mes'}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Nombre del músico
              </label>
              <input
                type="text"
                required
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#0a0a18] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Tarjeta de prueba (simulada)
              </label>
              <input
                type="text"
                readOnly
                value="4242 •••• •••• 4242"
                className="w-full rounded-xl border border-white/10 bg-[#0a0a18]/70 px-3.5 py-2.5 text-sm text-slate-300"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-fuchsia-500 py-3.5 font-display text-base font-black text-slate-950 shadow-xl shadow-orange-500/30 transition hover:brightness-110 active:scale-[0.98]"
          >
            <Sparkles className="h-5 w-5" />
            Activar Sonora PRO al instante
          </button>
        </form>
      ) : (
        /* Two-Column Pricing Cards */
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
          {/* Free Tier Card */}
          <div className="glass-card flex flex-col justify-between rounded-3xl p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-200">
                  Plan Gratuito
                </span>
                {!progress.isPro && (
                  <span className="text-xs font-bold text-emerald-400">● Plan actual</span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-4xl font-black text-white">$0</span>
                <span className="text-sm text-slate-400">/ siempre</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Perfecto para dar tus primeros pasos en lectura musical, ritmo y acordes básicos.
              </p>

              <ul className="mt-6 space-y-3">
                {FREE_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7">
              {progress.isPro ? (
                <button
                  type="button"
                  onClick={onDowngradeToFree}
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/10"
                >
                  Cambiar a Plan Gratuito (Demo)
                </button>
              ) : (
                <div className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 text-center text-sm font-bold text-slate-400">
                  Tu plan activo actual
                </div>
              )}
            </div>
          </div>

          {/* Sonora PRO Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-amber-400/60 bg-gradient-to-b from-[#1e1533] via-[#131129] to-[#0c0c1c] p-6 shadow-[0_20px_60px_-15px_rgba(245,158,11,0.3)] sm:p-7">
            <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-amber-400/25 blur-3xl" />

            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 to-orange-400 px-3 py-1 text-xs font-black text-slate-950">
                  <Crown className="h-3.5 w-3.5" />
                  SONORA PRO
                </span>
                <span className="rounded-full bg-fuchsia-500/20 px-2.5 py-0.5 text-[11px] font-bold text-fuchsia-300">
                  Más popular
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-black text-white">
                  {billing === 'annual' ? '$4.99' : '$9.99'}
                </span>
                <span className="text-sm text-slate-300">/ mes</span>
              </div>
              <p className="mt-1 text-xs text-amber-300/90">
                {billing === 'annual'
                  ? 'Facturado $59.99 anualmente • Ahorras $60 al año'
                  : 'Facturación mensual flexible • Cancela cuando quieras'}
              </p>

              <ul className="mt-6 space-y-3">
                {PRO_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-white">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-amber-300">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 space-y-2.5">
              {progress.isPro ? (
                <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/20 py-3.5 text-sm font-black text-emerald-300">
                  <ShieldCheck className="h-5 w-5" />
                  Sonora PRO está activo en tu cuenta
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCheckout(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-fuchsia-500 py-3.5 font-display text-base font-black text-slate-950 shadow-xl shadow-orange-500/30 transition hover:brightness-110 active:scale-[0.98]"
                >
                  <Zap className="h-4 w-4 fill-current" />
                  Desbloquear Sonora PRO
                </button>
              )}

              <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <InfinityIcon className="h-3.5 w-3.5 text-amber-400" /> Vidas ilimitadas
                </span>
                <span>•</span>
                <span>Checkout demo instantáneo</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
