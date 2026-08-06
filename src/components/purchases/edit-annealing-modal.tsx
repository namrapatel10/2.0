'use client';

import React, { useState, useEffect } from 'react';
import { X, Flame, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';
import { Purchase } from '@/lib/types';

interface EditAnnealingModalProps {
  isOpen: boolean;
  purchase: Purchase | null;
  onClose: () => void;
  onSave: (purchaseId: string, annealingRequired: boolean) => Promise<void>;
}

export const EditAnnealingModal: React.FC<EditAnnealingModalProps> = ({
  isOpen,
  purchase,
  onClose,
  onSave,
}) => {
  const [annealingRequired, setAnnealingRequired] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (purchase) {
      setAnnealingRequired(purchase.annealing_required);
    }
  }, [purchase, isOpen]);

  if (!isOpen || !purchase) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await onSave(purchase.purchase_id, annealingRequired);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update annealing requirement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="erp-card w-full max-w-lg rounded-2xl p-6 shadow-2xl border border-slate-700 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-mono uppercase">EDIT ANNEALING REQUIREMENT</h3>
              <p className="text-xs text-slate-400">Invoice: {purchase.invoice_number}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs font-semibold text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          <p className="text-xs text-slate-300">
            Select whether material under Invoice <strong className="text-white font-mono">{purchase.invoice_number}</strong> ({purchase.purchased_weight} kg, {purchase.grade}) requires thermal annealing treatment:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* YES CARD */}
            <button
              type="button"
              onClick={() => setAnnealingRequired(true)}
              className={`relative rounded-2xl border p-4 text-left transition-all ${
                annealingRequired === true
                  ? 'border-orange-500 bg-orange-500/15 ring-2 ring-orange-500/50 shadow-lg shadow-orange-500/10'
                  : 'border-slate-800 bg-slate-900/80 hover:border-slate-700 hover:bg-slate-800/60'
              }`}
            >
              {annealingRequired === true && (
                <div className="absolute top-3 right-3 text-orange-400">
                  <CheckCircle2 className="h-4 w-4 fill-orange-500 text-slate-950" />
                </div>
              )}
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/20 text-orange-400 mb-2 border border-orange-500/30">
                <Flame className="h-4 w-4" />
              </div>
              <h4 className="text-xs font-bold text-white font-mono uppercase">YES — ANNEALING REQUIRED</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Route batch via Annealing processor before wire draw.
              </p>
            </button>

            {/* NO CARD */}
            <button
              type="button"
              onClick={() => setAnnealingRequired(false)}
              className={`relative rounded-2xl border p-4 text-left transition-all ${
                annealingRequired === false
                  ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/50 shadow-lg shadow-emerald-500/10'
                  : 'border-slate-800 bg-slate-900/80 hover:border-slate-700 hover:bg-slate-800/60'
              }`}
            >
              {annealingRequired === false && (
                <div className="absolute top-3 right-3 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 fill-emerald-500 text-slate-950" />
                </div>
              )}
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 mb-2 border border-emerald-500/30">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <h4 className="text-xs font-bold text-white font-mono uppercase">NO — NO ANNEALING</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Dispatch directly to Wire Draw or Factory storage.
              </p>
            </button>

          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 hover:from-orange-500 hover:to-amber-500 disabled:opacity-50 transition-all font-mono"
            >
              {isSubmitting ? 'Updating...' : 'Save Annealing Option'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
