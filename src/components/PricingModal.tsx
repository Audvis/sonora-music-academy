import React from 'react';
import { X } from 'lucide-react';
import { UserProgress } from '../types/music';
import { PricingView } from './PricingView';

interface PricingModalProps {
  open: boolean;
  reason?: string;
  progress: UserProgress;
  onClose: () => void;
  onActivatePro: (plan: 'monthly' | 'annual') => void;
  onDowngradeToFree: () => void;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  open,
  reason,
  progress,
  onClose,
  onActivatePro,
  onDowngradeToFree,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Planes Sonora PRO"
        className="animate-pop-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0a0a1a] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
          aria-label="Cerrar ventana"
        >
          <X className="h-5 w-5" />
        </button>

        <PricingView
          progress={progress}
          onActivatePro={onActivatePro}
          onDowngradeToFree={onDowngradeToFree}
          highlightReason={reason}
          onCloseModal={onClose}
        />
      </div>
    </div>
  );
};
