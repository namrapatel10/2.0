'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeftRight, 
  ArrowRight, 
  Search, 
  ExternalLink, 
  Zap,
  PackageCheck,
  Factory,
  Building2,
  Flame,
  Truck,
  CheckCircle2,
  Calendar,
  Layers,
  LayoutGrid,
  List
} from 'lucide-react';
import { useCoilStore } from '@/lib/store';
import { Navbar } from '@/components/layout/navbar';
import { Sidebar } from '@/components/layout/sidebar';
import { MovementModal } from '@/components/purchases/movement-modal';
import { formatDate, formatWeight, shortUuid } from '@/lib/utils';

export default function MovementsPage() {
  const {
    companies,
    purchases,
    movements,
    addMovement,
  } = useCoilStore();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fromFilter, setFromFilter] = useState<string>('ALL');
  const [toFilter, setToFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'CARDS' | 'TABLE'>('CARDS');
  const [isMovementModalOpen, setIsMovementModalOpen] = useState<boolean>(false);

  // Compute summary stats for non-tech users
  const totalMovementsCount = movements.length;
  const totalWeightMoved = movements.reduce((sum, m) => sum + (m.weight || 0), 0);
  const factoryReceivedWeight = movements
    .filter((m) => m.to_location === 'Factory')
    .reduce((sum, m) => sum + (m.weight || 0), 0);

  const getLocationBadge = (loc: string) => {
    switch (loc) {
      case 'Supplier':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      case 'Annealing':
        return 'bg-orange-500/10 text-orange-300 border-orange-500/30';
      case 'Wire Draw':
        return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
      case 'Factory':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed':
      case 'Received':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'In Process':
      case 'In Processing':
        return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
      case 'Pending':
      case 'Dispatched':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const filteredMovements = movements.filter((m) => {
    const query = searchQuery.toLowerCase().trim();
    const invoice = m.purchase?.invoice_number.toLowerCase() || '';
    const grade = m.purchase?.grade.toLowerCase() || '';
    const companyName = m.company?.company_name.toLowerCase() || '';
    const pid = m.purchase_id.toLowerCase();

    const matchesSearch =
      !query ||
      pid.includes(query) ||
      invoice.includes(query) ||
      grade.includes(query) ||
      companyName.includes(query);

    const matchesFrom = fromFilter === 'ALL' || m.from_location === fromFilter;
    const matchesTo = toFilter === 'ALL' || m.to_location === toFilter;

    return matchesSearch && matchesFrom && matchesTo;
  });

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      <Navbar onOpenNewMovement={() => setIsMovementModalOpen(true)} />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight flex items-center gap-2">
                <ArrowLeftRight className="h-6 w-6 text-blue-400" />
                MATERIAL MOVEMENT LEDGER
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Easy-to-understand log of all raw coil dispatches, processing transfers, and factory receipts.
              </p>
            </div>

            <button
              onClick={() => setIsMovementModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500 transition-all font-mono"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span>Record New Movement</span>
            </button>
          </div>

          {/* Simple Top KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="erp-card rounded-2xl p-4 border border-blue-500/30 space-y-1">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-blue-400">
                <span>TOTAL MOVEMENTS LOGGED</span>
                <Truck className="h-4 w-4" />
              </div>
              <div className="text-2xl font-black text-white font-mono">
                {totalMovementsCount} Transfers
              </div>
              <p className="text-[11px] text-slate-400">Total recorded material movement vouchers</p>
            </div>

            <div className="erp-card rounded-2xl p-4 border border-amber-500/30 space-y-1">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-400">
                <span>TOTAL WEIGHT TRANSFERRED</span>
                <PackageCheck className="h-4 w-4" />
              </div>
              <div className="text-2xl font-black text-white font-mono">
                {formatWeight(totalWeightMoved)}
              </div>
              <p className="text-[11px] text-slate-400">Cumulative weight moved across all stages</p>
            </div>

            <div className="erp-card rounded-2xl p-4 border border-emerald-500/30 space-y-1">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-emerald-400">
                <span>ARRIVED AT FACTORY</span>
                <Factory className="h-4 w-4" />
              </div>
              <div className="text-2xl font-black text-white font-mono">
                {formatWeight(factoryReceivedWeight)}
              </div>
              <p className="text-[11px] text-slate-400">Final finished wire coil received into store</p>
            </div>

          </div>

          {/* Search & View Switcher Bar */}
          <div className="erp-card rounded-2xl p-4 border border-slate-800 space-y-3 bg-slate-900/90">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              
              {/* Search Bar */}
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search Invoice Number, Grade, Company, Purchase Ref..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>

              {/* Simple Quick Filters */}
              <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
                <select
                  value={fromFilter}
                  onChange={(e) => setFromFilter(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none font-mono"
                >
                  <option value="ALL">From Stage (All)</option>
                  <option value="Supplier">From Supplier</option>
                  <option value="Annealing">From Annealing</option>
                  <option value="Wire Draw">From Wire Draw</option>
                </select>

                <select
                  value={toFilter}
                  onChange={(e) => setToFilter(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none font-mono"
                >
                  <option value="ALL">To Stage (All)</option>
                  <option value="Annealing">To Annealing</option>
                  <option value="Wire Draw">To Wire Draw</option>
                  <option value="Factory">To Factory</option>
                </select>

                {/* View Mode Toggle */}
                <div className="flex items-center rounded-xl border border-slate-700 bg-slate-950 p-1">
                  <button
                    onClick={() => setViewMode('CARDS')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                      viewMode === 'CARDS'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Simple Card Vouchers View"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Cards</span>
                  </button>

                  <button
                    onClick={() => setViewMode('TABLE')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                      viewMode === 'TABLE'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Classic Table View"
                  >
                    <List className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Table</span>
                  </button>
                </div>

              </div>

            </div>
          </div>

          {/* VIEW MODE 1: VISUAL CARDS (NON-TECH FRIENDLY VOUCHER CARDS) */}
          {viewMode === 'CARDS' && (
            <div className="space-y-4">
              {filteredMovements.length === 0 ? (
                <div className="erp-card rounded-2xl p-12 text-center text-slate-500 font-mono text-xs border border-slate-800">
                  No movement transfer records found.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredMovements.map((m) => {
                    const inputDia = m.purchase?.input_diameter;
                    const outputDia = m.output_diameter || m.purchase?.output_diameter;
                    const supplierName = m.purchase?.supplier?.company_name;

                    return (
                      <div
                        key={m.movement_id}
                        className="erp-card rounded-2xl p-5 border border-slate-800 hover:border-blue-500/40 bg-slate-900/90 transition-all space-y-4 shadow-xl"
                      >
                        {/* Voucher Card Top Row */}
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0 font-mono font-bold text-xs">
                              <Truck className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white font-mono text-sm">
                                  {m.purchase?.invoice_number || 'INV-UNKNOWN'}
                                </span>
                                <span className="rounded bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300 font-mono">
                                  {m.purchase?.grade}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-400">
                                Date: <strong className="text-slate-300 font-mono">{formatDate(m.movement_date)}</strong>
                              </span>
                            </div>
                          </div>

                          <span className={`rounded-xl border px-3 py-1 text-xs font-mono font-bold ${getStatusBadge(m.status)}`}>
                            {m.status}
                          </span>
                        </div>

                        {/* Movement Route Flow */}
                        <div className="rounded-xl bg-slate-950 p-3.5 border border-slate-800/80 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono border ${getLocationBadge(m.from_location)}`}>
                              {m.from_location}
                            </span>
                            <ArrowRight className="h-4 w-4 text-blue-400 shrink-0" />
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono border ${getLocationBadge(m.to_location)}`}>
                              {m.to_location}
                            </span>
                          </div>

                          <div className="text-right font-mono">
                            <span className="text-[10px] text-slate-500 uppercase block">Transferred Weight</span>
                            <span className="text-base font-extrabold text-emerald-400">
                              {formatWeight(m.weight)}
                            </span>
                          </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono pt-1">
                          <div>
                            <span className="text-[10px] text-slate-500 uppercase block">Handling Vendor</span>
                            <span className="font-bold text-slate-200 truncate block">
                              {m.company?.company_name || 'N/A'}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-slate-500 uppercase block">Input Diameter</span>
                            <span className="font-bold text-amber-300">
                              {inputDia ? `${inputDia.toFixed(2)} mm` : '—'}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-slate-500 uppercase block">Wire Draw Output</span>
                            <span className="font-bold text-cyan-400">
                              {outputDia ? `${Number(outputDia).toFixed(2)} mm` : '—'}
                            </span>
                          </div>
                        </div>

                        {/* Card Bottom Links */}
                        <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs font-mono">
                          <span className="text-slate-400 text-[11px] truncate">
                            Ref: <strong className="text-slate-300">{shortUuid(m.purchase_id)}</strong>
                          </span>
                          <Link
                            href={`/purchases/${m.purchase_id}`}
                            className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-bold hover:underline"
                          >
                            <span>View Full Invoice</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VIEW MODE 2: CLASSIC HIGH-DENSITY TABLE */}
          {viewMode === 'TABLE' && (
            <div className="erp-card rounded-2xl p-6 border border-slate-800 overflow-hidden bg-slate-900/90">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase tracking-wider bg-slate-950">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Invoice & Grade</th>
                      <th className="py-3 px-3">Movement Path</th>
                      <th className="py-3 px-3">Handling Vendor</th>
                      <th className="py-3 px-3 text-center">Input Dia (mm)</th>
                      <th className="py-3 px-3 text-center">Output Dia (mm)</th>
                      <th className="py-3 px-3 text-right">Weight Moved (kg)</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-sans">
                    {filteredMovements.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-slate-500 font-mono">
                          No movement records found matching search filters.
                        </td>
                      </tr>
                    ) : (
                      filteredMovements.map((m) => {
                        const inputDia = m.purchase?.input_diameter;
                        const outputDia = m.output_diameter || m.purchase?.output_diameter;

                        return (
                          <tr key={m.movement_id} className="hover:bg-slate-800/50 transition-colors">
                            
                            {/* Date */}
                            <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap">
                              {formatDate(m.movement_date)}
                            </td>

                            {/* Invoice & Grade */}
                            <td className="py-3 px-3 font-mono">
                              <div className="font-bold text-white">
                                {m.purchase?.invoice_number || 'INV-N/A'}
                              </div>
                              <div className="text-[10px] text-indigo-400 font-semibold">
                                {m.purchase?.grade}
                              </div>
                            </td>

                            {/* Movement Path */}
                            <td className="py-3 px-3 font-mono">
                              <div className="flex items-center gap-1.5 text-[11px]">
                                <span className={`px-2 py-0.5 rounded font-bold border ${getLocationBadge(m.from_location)}`}>
                                  {m.from_location}
                                </span>
                                <ArrowRight className="h-3 w-3 text-slate-500" />
                                <span className={`px-2 py-0.5 rounded font-bold border ${getLocationBadge(m.to_location)}`}>
                                  {m.to_location}
                                </span>
                              </div>
                            </td>

                            {/* Handling Vendor */}
                            <td className="py-3 px-3 text-slate-200 max-w-[160px] truncate font-semibold">
                              {m.company?.company_name || 'N/A'}
                            </td>

                            {/* Input Diameter */}
                            <td className="py-3 px-3 text-center font-mono font-bold text-amber-300">
                              {inputDia ? `${inputDia.toFixed(2)}mm` : '—'}
                            </td>

                            {/* Output Diameter */}
                            <td className="py-3 px-3 text-center font-mono font-bold text-cyan-400">
                              {outputDia ? `${Number(outputDia).toFixed(2)}mm` : '—'}
                            </td>

                            {/* Weight Moved */}
                            <td className="py-3 px-3 text-right font-mono font-bold text-emerald-400 whitespace-nowrap text-sm">
                              {formatWeight(m.weight)}
                            </td>

                            {/* Status */}
                            <td className="py-3 px-3 text-center whitespace-nowrap font-mono">
                              <span className={`rounded border px-2.5 py-0.5 text-[10px] font-bold ${getStatusBadge(m.status)}`}>
                                {m.status}
                              </span>
                            </td>

                            {/* Action */}
                            <td className="py-3 px-3 text-right whitespace-nowrap font-mono">
                              <Link
                                href={`/purchases/${m.purchase_id}`}
                                className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all inline-flex items-center gap-1"
                              >
                                <span>Invoice</span>
                                <ExternalLink className="h-3 w-3" />
                              </Link>
                            </td>

                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </main>
      </div>

      <MovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        purchases={purchases}
        companies={companies}
        movements={movements}
        onSave={addMovement}
      />

    </div>
  );
}
