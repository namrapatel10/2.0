'use client';

import React, { useState } from 'react';
import { X, PlusCircle, AlertCircle, ShoppingCart, ArrowRight, ArrowLeft, Flame, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Company, Purchase, SteelGrade } from '@/lib/types';

interface PurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  companies: Company[];
  grades?: SteelGrade[];
  onSave: (data: Omit<Purchase, 'purchase_id' | 'created_at' | 'status'>) => Promise<any>;
}

export const PurchaseModal: React.FC<PurchaseModalProps> = ({
  isOpen,
  onClose,
  companies,
  grades = [],
  onSave,
}) => {
  const suppliers = companies.filter((c) => c.company_type === 'Supplier');

  const [step, setStep] = useState<1 | 2>(1);
  const [supplierId, setSupplierId] = useState<string>(suppliers.length > 0 ? suppliers[0].company_id : '');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [grade, setGrade] = useState<string>(grades.length > 0 ? grades[0].grade_name : 'SAE 1008');
  const [inputDiameter, setInputDiameter] = useState<string>('5.50');
  const [purchasedWeight, setPurchasedWeight] = useState<string>('5000');
  const [cost, setCost] = useState<string>('325000');
  const [annealingRequired, setAnnealingRequired] = useState<boolean | null>(null);
  const [purchaseDate, setPurchaseDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  React.useEffect(() => {
    if (suppliers.length > 0 && (!supplierId || !suppliers.some((s) => s.company_id === supplierId))) {
      setSupplierId(suppliers[0].company_id);
    }
  }, [companies, suppliers]);

  React.useEffect(() => {
    if (grades.length > 0 && (!grade || !grades.some((g) => g.grade_name === grade))) {
      setGrade(grades[0].grade_name);
    }
  }, [grades]);

  if (!isOpen) return null;

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const targetSupplierId = supplierId || (suppliers.length > 0 ? suppliers[0].company_id : '');

    if (!targetSupplierId) {
      setErrorMsg('Please select a supplier company.');
      return;
    }
    if (!supplierId) {
      setSupplierId(targetSupplierId);
    }
    if (!invoiceNumber.trim()) {
      setErrorMsg('Invoice number is required.');
      return;
    }

    const weightNum = parseFloat(purchasedWeight);
    if (isNaN(weightNum) || weightNum <= 0) {
      setErrorMsg('Purchased weight must be greater than 0 kg.');
      return;
    }

    setStep(2);
  };

  const handleSubmit = async () => {
    setErrorMsg('');

    if (annealingRequired === null) {
      setErrorMsg('Compulsory Selection: Please select whether Annealing is Required (YES or NO).');
      return;
    }

    const weightNum = parseFloat(purchasedWeight);

    setIsSubmitting(true);
    try {
      await onSave({
        supplier_id: supplierId,
        invoice_number: invoiceNumber.trim(),
        grade: grade.trim(),
        input_diameter: parseFloat(inputDiameter) || 5.5,
        purchased_weight: weightNum,
        cost: parseFloat(cost) || 0,
        annealing_required: annealingRequired,
        purchase_date: purchaseDate,
      });

      // Reset form
      setInvoiceNumber('');
      setStep(1);
      setAnnealingRequired(null);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create purchase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="erp-card w-full max-w-xl rounded-2xl p-6 shadow-2xl border border-slate-700 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header with Step Indicator */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-mono uppercase">CREATE WIRE COIL PURCHASE</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
                  STEP {step} OF 2
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {step === 1 ? '1. Enter Purchase Invoice & Coil Specifications' : '2. Compulsory Annealing Treatment Requirement'}
              </p>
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

        {/* STEP 1: FORM DETAILS */}
        {step === 1 && (
          <form onSubmit={handleNextStep} className="space-y-4">
            
            {/* Supplier & Purchase Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                  Supplier Company *
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                  required
                >
                  {suppliers.map((s) => (
                    <option key={s.company_id} value={s.company_id}>
                      {s.company_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                  Purchase Date *
                </label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                  required
                />
              </div>
            </div>

            {/* Invoice Number & Grade */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                  Invoice Number *
                </label>
                <input
                  type="text"
                  placeholder="e.g. INV-2026-9901"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                  Steel Grade *
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none font-mono"
                  required
                >
                  {grades && grades.length > 0 ? (
                    grades.map((g) => (
                      <option key={g.grade_id} value={g.grade_name}>
                        {g.grade_name} {g.description ? `(${g.description})` : ''}
                      </option>
                    ))
                  ) : (
                    <option value="SAE 1008">SAE 1008</option>
                  )}
                </select>
              </div>
            </div>

            {/* Input Diameter & Purchased Weight & Cost */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                  Input Dia (mm) *
                </label>
                <input
                  type="number"
                  step="0.05"
                  placeholder="e.g. 5.50"
                  value={inputDiameter}
                  onChange={(e) => setInputDiameter(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                  Purchased Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 5000"
                  value={purchasedWeight}
                  onChange={(e) => setPurchasedWeight(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 font-mono uppercase">
                  Total Cost (INR ₹)
                </label>
                <input
                  type="number"
                  step="1"
                  placeholder="e.g. 325000"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Step 1 Actions */}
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
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-500 hover:to-blue-500 transition-all font-mono"
              >
                <span>Next: Annealing Selection</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </form>
        )}

        {/* STEP 2: COMPULSORY ANNEALING SELECTION */}
        {step === 2 && (
          <div className="space-y-5">
            
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
              <Flame className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold uppercase font-mono block">COMPULSORY ANNEALING REQUIREMENT</span>
                <span>Select whether this incoming raw wire coil requires thermal annealing heat treatment before wire drawing.</span>
              </div>
            </div>

            {/* 2 Big Selection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* YES CARD */}
              <button
                type="button"
                onClick={() => setAnnealingRequired(true)}
                className={`relative rounded-2xl border p-5 text-left transition-all ${
                  annealingRequired === true
                    ? 'border-orange-500 bg-orange-500/15 ring-2 ring-orange-500/50 shadow-lg shadow-orange-500/10'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-700 hover:bg-slate-800/60'
                }`}
              >
                {annealingRequired === true && (
                  <div className="absolute top-3 right-3 text-orange-400">
                    <CheckCircle2 className="h-5 w-5 fill-orange-500 text-slate-950" />
                  </div>
                )}
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400 mb-3 border border-orange-500/30">
                  <Flame className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white font-mono uppercase">YES — ANNEALING REQUIRED</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Material will be dispatched to an Annealing Vendor for heat treatment before wire drawing.
                </p>
              </button>

              {/* NO CARD */}
              <button
                type="button"
                onClick={() => setAnnealingRequired(false)}
                className={`relative rounded-2xl border p-5 text-left transition-all ${
                  annealingRequired === false
                    ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/50 shadow-lg shadow-emerald-500/10'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-700 hover:bg-slate-800/60'
                }`}
              >
                {annealingRequired === false && (
                  <div className="absolute top-3 right-3 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5 fill-emerald-500 text-slate-950" />
                  </div>
                )}
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 mb-3 border border-emerald-500/30">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white font-mono uppercase">NO — NO ANNEALING</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Material moves directly to Wire Draw vendor or Factory without annealing.
                </p>
              </button>

            </div>

            {/* Summary Box */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-1 font-mono text-slate-300">
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">PURCHASE SUMMARY</div>
              <div className="flex justify-between">
                <span>Invoice: <strong className="text-white">{invoiceNumber || '—'}</strong></span>
                <span>Weight: <strong className="text-emerald-400">{purchasedWeight} kg</strong></span>
              </div>
              <div className="flex justify-between">
                <span>Grade: <strong className="text-amber-300">{grade}</strong></span>
                <span>Dia: <strong className="text-indigo-300">{inputDiameter} mm</strong></span>
              </div>
            </div>

            {/* Step 2 Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition-all font-mono"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Details</span>
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || annealingRequired === null}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-mono"
              >
                <span>{isSubmitting ? 'Registering...' : 'Submit & Register Purchase'}</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
