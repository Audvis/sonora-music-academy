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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Planes Sonora PRO"
        className="animate-pop-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/[0.09] bg-[#0E0E11] p-6 shadow-2xl sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="btn-ghost absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full"
          aria-label="Cerrar ventana"
        >
          <X className="h-4 w-4" />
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
