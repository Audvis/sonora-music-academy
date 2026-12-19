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
  'Módulo 1 (Escala de Do Mayor) completo con teoría, capítulos y examen',
  'Módulo 2 (Escala de Sol Mayor) completo con Fa#, corcheas y examen',
  'Reto Diario gratuito todos los días',
  'Estudio Libre con Piano Acústico y 3 escalas',
  'Modo Blitz Clásico (notas naturales)',
  '5 vidas por sesión con recarga',
];

const PRO_FEATURES = [
  'Todos los 4 módulos por escala (Do Mayor, Sol Mayor, La Menor y Re Mayor)',
  'Vidas ilimitadas sin interrupciones',
  'Oído puro sin pistas visuales, acordes con 7.ª y progresiones armónicas',
  'Estudio Libre completo: Synth Analógico, Rhodes Lo-Fi y Órgano Vintage',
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
    <div className="space-y-8">
      <ConfettiBurst active={justActivated} />

      {/* Header */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
          <Crown className="h-3.5 w-3.5" />
          Membresía Sonora
        </span>
        <h2 className="mt-2 font-display text-3xl font-medium text-[#F5F3EE] sm:text-4xl">
          Empieza gratis, evoluciona con{' '}
          <span className="whitespace-nowrap italic text-[#E5C98E]">Sonora Pro</span>
        </h2>

        {highlightReason && (
          <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-[#D6B370]/25 bg-[#141311] px-4 py-3 text-sm text-[#E5C98E]">
            {highlightReason}
          </div>
        )}

        {/* Billing Toggle */}
        <div className="mt-6 inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              billing === 'monthly'
                ? 'bg-[#F5F3EE] font-semibold text-[#0B0B0D]'
                : 'text-zinc-400 hover:text-[#F5F3EE]'
            }`}
          >
            Mensual
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition ${
              billing === 'annual'
                ? 'bg-[#D6B370] font-semibold text-[#0B0B0D]'
                : 'text-zinc-400 hover:text-[#F5F3EE]'
            }`}
          >
            Anual
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono-num text-[10px] font-semibold ${
                billing === 'annual'
                  ? 'bg-[#0B0B0D]/15 text-[#0B0B0D]'
                  : 'bg-emerald-500/15 text-emerald-300'
              }`}
            >
              -50%
            </span>
          </button>
        </div>
      </div>

      {/* Just activated celebration */}
      {justActivated && (
        <div className="animate-pop-in mx-auto max-w-lg rounded-2xl border border-emerald-400/30 bg-emerald-500/12 p-5 text-center">
          <div className="font-display text-2xl font-medium text-emerald-300">
            Bienvenido a Sonora Pro
          </div>
          <p className="mt-1 text-sm text-zinc-200">
            Todos los niveles, timbres de estudio y vidas ilimitadas ya están activos.
          </p>
        </div>
      )}

      {/* Demo Checkout Panel */}
      {showCheckout ? (
        <form
          onSubmit={handleConfirmDemoCheckout}
          className="glass-card animate-pop-in mx-auto max-w-lg rounded-3xl border-[#D6B370]/30 p-6 sm:p-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CreditCard className="h-5 w-5 text-[#D6B370]" />
              <h3 className="font-display text-xl font-medium text-[#F5F3EE]">
                Checkout Interactivo (Demo)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowCheckout(false)}
              className="btn-ghost rounded-full p-1.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs text-zinc-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D6B370]" />
            <span>
              <strong className="font-medium text-[#F5F3EE]">Simulación segura:</strong> No se
              realiza ningún cobro real. Al confirmar se desbloquea Sonora PRO al instante en tu navegador.
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0D0D10] px-4 py-3.5">
            <div>
              <div className="text-sm font-semibold text-[#F5F3EE]">
                Plan Sonora PRO ({billing === 'annual' ? 'Anual' : 'Mensual'})
              </div>
              <div className="text-xs text-zinc-500">
                Acceso inmediato a los 4 niveles + Estudio completo
              </div>
            </div>
            <div className="font-mono-num text-lg font-semibold text-[#E5C98E]">
              {billing === 'annual' ? '$59.99/año' : '$9.99/mes'}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Nombre del músico
              </label>
              <input
                type="text"
                required
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0D0D10] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D6B370]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Tarjeta de prueba (simulada)
              </label>
              <input
                type="text"
                readOnly
                value="4242 •••• •••• 4242"
                className="w-full rounded-xl border border-white/[0.07] bg-[#0D0D10]/70 px-3.5 py-2.5 font-mono-num text-sm text-zinc-400"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-champagne mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
          >
            <Sparkles className="h-4 w-4" />
            Activar Sonora PRO al instante
          </button>
        </form>
      ) : (
        /* Two-Column Pricing Cards */
        <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
          {/* Free Tier Card */}
          <div className="glass-card flex flex-col justify-between rounded-3xl p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Plan Gratuito
                </span>
                {!progress.isPro && (
                  <span className="text-xs font-medium text-emerald-400">Plan actual</span>
                )}
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-medium text-[#F5F3EE]">$0</span>
                <span className="text-sm text-zinc-500">/ siempre</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Ideal para dar tus primeros pasos en lectura musical, ritmo y acordes básicos.
              </p>

              <ul className="mt-6 space-y-3 border-t border-white/[0.06] pt-6">
                {FREE_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              {progress.isPro ? (
                <button
                  type="button"
                  onClick={onDowngradeToFree}
                  className="btn-ghost w-full rounded-full py-2.5 text-sm font-medium"
                >
                  Cambiar a Plan Gratuito
                </button>
              ) : (
                <div className="w-full rounded-full border border-white/[0.07] bg-white/[0.025] py-2.5 text-center text-sm font-medium text-zinc-500">
                  Tu plan activo actual
                </div>
              )}
            </div>
          </div>

          {/* Sonora PRO Card */}
          <div className="relative flex flex-col justify-between rounded-3xl border border-[#D6B370]/35 bg-gradient-to-b from-[#1B1814] to-[#121110] p-7 shadow-[0_24px_55px_-28px_rgba(214,179,112,0.3)]">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6B370]">
                  <Crown className="h-3.5 w-3.5" />
                  Sonora Pro
                </span>
                <span className="rounded-full border border-[#D6B370]/30 bg-[#D6B370]/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E5C98E]">
                  Recomendado
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-medium text-[#F5F3EE]">
                  {billing === 'annual' ? '$4.99' : '$9.99'}
                </span>
                <span className="text-sm text-zinc-400">/ mes</span>
              </div>
              <p className="mt-1 text-xs text-[#D6B370]">
                {billing === 'annual'
                  ? 'Facturado $59.99 anualmente · Ahorras $60 al año'
                  : 'Facturación mensual flexible · Cancela cuando quieras'}
              </p>

              <ul className="mt-6 space-y-3 border-t border-white/[0.07] pt-6">
                {PRO_FEATURES.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-[#F5F3EE]">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#D6B370]/18 text-[#E5C98E]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 space-y-3">
              {progress.isPro ? (
                <div className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/12 py-3 text-sm font-semibold text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  Sonora PRO está activo en tu cuenta
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCheckout(true)}
                  className="btn-champagne flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
                >
                  <Zap className="h-4 w-4" />
                  Desbloquear Sonora PRO
                </button>
              )}

              <div className="flex items-center justify-center gap-3 text-[11px] text-zinc-500">
                <span className="inline-flex items-center gap-1">
                  <InfinityIcon className="h-3.5 w-3.5 text-[#D6B370]" /> Vidas ilimitadas
                </span>
                <span>·</span>
                <span>Checkout demo instantáneo</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
