'use client';

import { useState, useEffect } from 'react';
import { Company, Purchase, Movement, DashboardMetrics, MovementFormData, AuditLog, SteelGrade } from './types';
import { calculatePurchaseStock } from './utils';
import { isSupabaseConfigured, supabase } from './supabase/client';

export const INITIAL_GRADES: SteelGrade[] = [
  { grade_id: '50000000-0000-0000-0000-000000000001', grade_name: 'SAE 1008', description: 'Low Carbon Commercial Quality Wire Rod' },
  { grade_id: '50000000-0000-0000-0000-000000000002', grade_name: 'HC 80B', description: 'High Carbon Steel Wire Rod' },
  { grade_id: '50000000-0000-0000-0000-000000000003', grade_name: 'CHQ 10B21', description: 'Cold Heading Quality Boron Steel' },
  { grade_id: '50000000-0000-0000-0000-000000000004', grade_name: 'EN 8', description: 'Medium Carbon Steel' },
  { grade_id: '50000000-0000-0000-0000-000000000005', grade_name: 'SAE 1018', description: 'Mild Steel Wire Rod' },
];

export const INITIAL_COMPANIES: Company[] = [
  {
    company_id: '10000000-0000-0000-0000-000000000001',
    company_name: 'Tata Steel Long Products',
    company_type: 'Supplier',
    contact_person: 'Anil Kumar',
    phone: '+91 98765 43210',
    created_at: '2026-07-01T10:00:00Z',
  },
  {
    company_id: '10000000-0000-0000-0000-000000000002',
    company_name: 'JSW Steel Coils Division',
    company_type: 'Supplier',
    contact_person: 'Suresh Patel',
    phone: '+91 98234 56789',
    created_at: '2026-07-02T10:00:00Z',
  },
  {
    company_id: '10000000-0000-0000-0000-000000000003',
    company_name: 'Apex Thermal Annealers Pvt Ltd',
    company_type: 'Annealing',
    contact_person: 'Rajesh Mehta',
    phone: '+91 97123 45678',
    created_at: '2026-07-03T10:00:00Z',
  },
  {
    company_id: '10000000-0000-0000-0000-000000000004',
    company_name: 'Precision Heat Treatment Works',
    company_type: 'Annealing',
    contact_person: 'Vikram Singh',
    phone: '+91 96012 34567',
    created_at: '2026-07-04T10:00:00Z',
  },
  {
    company_id: '10000000-0000-0000-0000-000000000005',
    company_name: 'Metro Wire Drawing Industries',
    company_type: 'Wire Draw',
    contact_person: 'Dharmesh Desai',
    phone: '+91 95890 12345',
    created_at: '2026-07-05T10:00:00Z',
  },
  {
    company_id: '10000000-0000-0000-0000-000000000006',
    company_name: 'National Fastener Wire Processing',
    company_type: 'Wire Draw',
    contact_person: 'Ramesh Shah',
    phone: '+91 91234 56789',
    created_at: '2026-07-06T10:00:00Z',
  },
];

export const INITIAL_PURCHASES: Purchase[] = [];
export const INITIAL_MOVEMENTS: Movement[] = [];
export const INITIAL_AUDIT_LOGS: AuditLog[] = [];

export function useCoilStore() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [grades, setGrades] = useState<SteelGrade[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const isConfigured = isSupabaseConfigured();

  // Load data strictly from Supabase
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      if (isConfigured) {
        try {
          const { data: dbCompanies } = await supabase.from('companies').select('*');
          const { data: dbGrades } = await supabase.from('steel_grades').select('*');
          const { data: dbPurchases } = await supabase.from('purchases').select('*');
          const { data: dbMovements } = await supabase.from('movements').select('*');
          const { data: dbLogs } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false });

          if (dbCompanies) setCompanies(dbCompanies);
          if (dbGrades) setGrades(dbGrades);
          if (dbPurchases) setPurchases(dbPurchases);
          if (dbMovements) setMovements(dbMovements);
          if (dbLogs) setAuditLogs(dbLogs);
        } catch (e) {
          console.error('Supabase load error:', e);
        }
      }
      setLoading(false);
    }

    loadData();
  }, [isConfigured]);

  // Helper to append audit logs to Supabase
  const logAudit = async (action: string, table_name: string, record_id: string, new_value: any, old_value?: any) => {
    const log_id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `40000000-${Date.now().toString(16).padStart(12, '0')}`;
    const log: AuditLog = {
      log_id,
      actor: 'Factory Operator / Manager',
      action,
      table_name,
      record_id,
      old_value: old_value || null,
      new_value: new_value || null,
      created_at: new Date().toISOString(),
    };

    if (isConfigured) {
      await supabase.from('audit_logs').insert([log]);
    }

    setAuditLogs((prev) => [log, ...prev]);
    return log;
  };

  // 1. Add Purchase
  const addPurchase = async (newP: Omit<Purchase, 'purchase_id' | 'created_at' | 'status'>) => {
    const purchase_id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `20000000-${Date.now().toString(16).padStart(12, '0')}`;
    const created: Purchase = {
      ...newP,
      purchase_id,
      status: 'Open',
      created_at: new Date().toISOString(),
    };

    if (isConfigured) {
      const { error } = await supabase.from('purchases').insert([created]);
      if (error) console.error('Supabase insert purchase error:', error);
    }

    setPurchases((prev) => [created, ...prev]);

    await logAudit('CREATE_PURCHASE', 'purchases', purchase_id, {
      invoice_number: created.invoice_number,
      purchased_weight: created.purchased_weight,
      grade: created.grade,
      input_diameter: created.input_diameter,
    });

    return created;
  };

  // 2. Add Movement
  const addMovement = async (formData: MovementFormData) => {
    const movement_id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `30000000-${Date.now().toString(16).padStart(12, '0')}`;

    // Lock check: prevent adding movement if purchase is already Completed
    const targetPurchase = purchases.find((p) => p.purchase_id === formData.purchase_id);
    if (targetPurchase && targetPurchase.status === 'Completed') {
      throw new Error(`Invoice ${targetPurchase.invoice_number} is marked Completed and locked for new movements.`);
    }

    // Business rule check: prevent movements FROM Factory
    if (formData.from_location === 'Factory') {
      throw new Error('Factory is the final storage destination. Material received at factory cannot be moved further.');
    }

    const sentWeight = Number(formData.weight);

    const newM: Movement = {
      movement_id,
      purchase_id: formData.purchase_id,
      from_location: formData.from_location,
      to_location: formData.to_location,
      company_id: formData.company_id,
      movement_type: 'Dispatch',
      weight: sentWeight,
      received_weight: sentWeight,
      output_diameter: formData.output_diameter ? Number(formData.output_diameter) : undefined,
      loss_weight: 0,
      loss_percent: 0,
      movement_date: formData.movement_date,
      status: formData.status || 'Completed',
      remarks: formData.remarks || '',
      created_at: new Date().toISOString(),
    };

    if (isConfigured) {
      const dbStatus =
        newM.status === 'Completed'
          ? 'Received'
          : newM.status === 'In Process'
          ? 'In Processing'
          : newM.status === 'Pending'
          ? 'Dispatched'
          : newM.status;

      const dbRecord: Record<string, any> = {
        movement_id: newM.movement_id,
        purchase_id: newM.purchase_id,
        from_location: newM.from_location,
        to_location: newM.to_location,
        company_id: newM.company_id,
        movement_type: newM.movement_type,
        weight: newM.weight,
        received_weight: newM.received_weight,
        output_diameter: newM.output_diameter || null,
        loss_weight: newM.loss_weight,
        loss_percent: newM.loss_percent,
        movement_date: newM.movement_date,
        status: dbStatus,
        remarks: newM.remarks,
      };

      const { error } = await supabase.from('movements').insert([dbRecord]);
      if (error && error.code === '23514') {
        dbRecord.status = 'Received';
        await supabase.from('movements').insert([dbRecord]);
      }
    }

    const updatedM = [newM, ...movements];

    if (targetPurchase) {
      const stock = calculatePurchaseStock(targetPurchase, updatedM);
      let newStatus: 'Open' | 'In Transit' | 'Completed' = targetPurchase.status;

      if (
        stock.factory >= targetPurchase.purchased_weight &&
        stock.supplier === 0 &&
        stock.annealing === 0 &&
        stock.wire_draw === 0
      ) {
        newStatus = 'Completed';
      } else if (stock.supplier < targetPurchase.purchased_weight) {
        newStatus = 'In Transit';
      }

      if (newStatus !== targetPurchase.status) {
        setPurchases((prev) =>
          prev.map((p) => (p.purchase_id === targetPurchase.purchase_id ? { ...p, status: newStatus } : p))
        );
        if (isConfigured) {
          await supabase.from('purchases').update({ status: newStatus }).eq('purchase_id', targetPurchase.purchase_id);
        }
      }
    }

    setMovements(updatedM);

    const actionName = formData.to_location === 'Factory' ? 'FACTORY_RECEIPT' : 'MOVEMENT_DISPATCH';
    await logAudit(actionName, 'movements', movement_id, {
      from: formData.from_location,
      to: formData.to_location,
      weight: sentWeight,
    });

    return newM;
  };

  // 3. Add Company
  const addCompany = async (newC: Omit<Company, 'company_id' | 'created_at'>) => {
    const company_id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `10000000-${Date.now().toString(16).padStart(12, '0')}`;
    const created: Company = {
      ...newC,
      company_id,
      created_at: new Date().toISOString(),
    };

    if (isConfigured) {
      const { error } = await supabase.from('companies').insert([created]);
      if (error) console.error('Supabase insert company error:', error);
    }

    setCompanies((prev) => [...prev, created]);

    await logAudit('CREATE_COMPANY', 'companies', company_id, {
      company_name: created.company_name,
      company_type: created.company_type,
    });

    return created;
  };

  // 3b. Update Company
  const updateCompany = async (updated: Company) => {
    if (isConfigured) {
      await supabase.from('companies').update(updated).eq('company_id', updated.company_id);
    }
    setCompanies((prev) => prev.map((c) => (c.company_id === updated.company_id ? updated : c)));
    await logAudit('UPDATE_COMPANY', 'companies', updated.company_id, updated);
    return updated;
  };

  // 3c. Delete Company
  const deleteCompany = async (company_id: string) => {
    if (isConfigured) {
      await supabase.from('companies').delete().eq('company_id', company_id);
    }
    setCompanies((prev) => prev.filter((c) => c.company_id !== company_id));
    await logAudit('DELETE_COMPANY', 'companies', company_id, { company_id });
  };

  // 3d. Add Steel Grade
  const addGrade = async (newG: Omit<SteelGrade, 'grade_id' | 'created_at'>) => {
    const created: SteelGrade = {
      grade_id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `50000000-${Date.now()}`,
      grade_name: newG.grade_name.trim(),
      description: (newG.description || '').trim(),
      created_at: new Date().toISOString(),
    };

    if (isConfigured) {
      try {
        const { data, error } = await supabase.from('steel_grades').insert([{
          grade_id: created.grade_id,
          grade_name: created.grade_name,
          description: created.description,
        }]).select();

        if (error) {
          console.error('Supabase insert steel_grade error:', error.message || error);
        } else if (data && data.length > 0) {
          created.grade_id = data[0].grade_id;
          if (data[0].created_at) created.created_at = data[0].created_at;
        }
      } catch (e) {
        console.error('Supabase insert steel_grade exception:', e);
      }
    }

    setGrades((prev) => [created, ...prev]);
    await logAudit('CREATE_GRADE', 'steel_grades', created.grade_id, created);
    return created;
  };

  // 3e. Update Steel Grade
  const updateGrade = async (updated: SteelGrade) => {
    if (isConfigured) {
      try {
        const { error } = await supabase.from('steel_grades').update({
          grade_name: updated.grade_name.trim(),
          description: (updated.description || '').trim(),
        }).eq('grade_id', updated.grade_id);

        if (error) {
          console.error('Supabase update steel_grade error:', error.message || error);
        }
      } catch (e) {
        console.error('Supabase update steel_grade exception:', e);
      }
    }
    setGrades((prev) => prev.map((g) => (g.grade_id === updated.grade_id ? updated : g)));
    await logAudit('UPDATE_GRADE', 'steel_grades', updated.grade_id, updated);
    return updated;
  };

  // 3f. Delete Steel Grade
  const deleteGrade = async (grade_id: string) => {
    if (isConfigured) {
      try {
        const { error } = await supabase.from('steel_grades').delete().eq('grade_id', grade_id);
        if (error) {
          console.error('Supabase delete steel_grade error:', error.message || error);
        }
      } catch (e) {
        console.error('Supabase delete steel_grade exception:', e);
      }
    }
    setGrades((prev) => prev.filter((g) => g.grade_id !== grade_id));
    await logAudit('DELETE_GRADE', 'steel_grades', grade_id, { grade_id });
  };

  // 4. Reset Everything to Zero
  const resetEverythingToZero = async () => {
    setPurchases([]);
    setMovements([]);

    if (isConfigured) {
      try {
        await supabase.from('movements').delete().neq('movement_id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('purchases').delete().neq('purchase_id', '00000000-0000-0000-0000-000000000000');
      } catch (e) {
        console.error('Supabase reset error:', e);
      }
    }

    await logAudit('RESET_DATABASE', 'all_tables', 'SYSTEM', { action: 'Wipe all inventory data to 0 kg' });
  };

  // 5. Mark Purchase Invoice as Completed
  const markPurchaseCompleted = async (purchase_id: string) => {
    const target = purchases.find((p) => p.purchase_id === purchase_id);
    if (!target) return null;

    const factoryReceived = movements
      .filter((m) => m.purchase_id === purchase_id && m.to_location === 'Factory')
      .reduce((sum, m) => sum + (m.weight || 0), 0);

    const lossKg = Math.max(0, target.purchased_weight - factoryReceived);
    const lossPct = target.purchased_weight > 0 ? (lossKg / target.purchased_weight) * 100 : 0;

    const updatedP = purchases.map((p) =>
      p.purchase_id === purchase_id
        ? {
            ...p,
            status: 'Completed' as const,
            final_loss_kg: Math.round(lossKg * 100) / 100,
            final_loss_percent: Math.round(lossPct * 100) / 100,
          }
        : p
    );

    if (isConfigured) {
      try {
        await supabase
          .from('purchases')
          .update({
            status: 'Completed',
          })
          .eq('purchase_id', purchase_id);
      } catch (e) {
        console.error('Supabase update purchase completed error:', e);
      }
    }

    setPurchases(updatedP);

    await logAudit('MARK_INVOICE_COMPLETED', 'purchases', purchase_id, {
      invoice_number: target.invoice_number,
      purchased_weight: target.purchased_weight,
      factory_received: factoryReceived,
      loss_kg: Math.round(lossKg * 100) / 100,
      loss_percent: Math.round(lossPct * 100) / 100,
    });

    return updatedP.find((p) => p.purchase_id === purchase_id);
  };

  // 6. Delete Purchase Order (Stock added by mistake)
  const deletePurchase = async (purchase_id: string) => {
    const targetP = purchases.find((p) => p.purchase_id === purchase_id);
    if (!targetP) return;

    if (isConfigured) {
      try {
        await supabase.from('movements').delete().eq('purchase_id', purchase_id);
        await supabase.from('purchases').delete().eq('purchase_id', purchase_id);
      } catch (e) {
        console.error('Supabase delete purchase error:', e);
      }
    }

    setPurchases((prev) => prev.filter((p) => p.purchase_id !== purchase_id));
    setMovements((prev) => prev.filter((m) => m.purchase_id !== purchase_id));
    await logAudit('DELETE_PURCHASE', 'purchases', purchase_id, { invoice_number: targetP.invoice_number });
  };

  // 7. Update Annealing Requirement
  const updatePurchaseAnnealing = async (purchase_id: string, annealing_required: boolean) => {
    const targetP = purchases.find((p) => p.purchase_id === purchase_id);
    if (!targetP) return;

    if (isConfigured) {
      try {
        await supabase
          .from('purchases')
          .update({ annealing_required })
          .eq('purchase_id', purchase_id);
      } catch (e) {
        console.error('Supabase update annealing requirement error:', e);
      }
    }

    setPurchases((prev) =>
      prev.map((p) => (p.purchase_id === purchase_id ? { ...p, annealing_required } : p))
    );

    await logAudit('UPDATE_ANNEALING_REQUIREMENT', 'purchases', purchase_id, {
      invoice_number: targetP.invoice_number,
      old_annealing: targetP.annealing_required,
      new_annealing: annealing_required,
    });
  };

  // Compute Overall Dashboard Metrics
  const getDashboardMetrics = (): DashboardMetrics => {
    let totalPurchased = 0;
    let supplierStock = 0;
    let annealingStock = 0;
    let wireDrawStock = 0;
    let factoryStock = 0;
    let pendingStock = 0;
    let availableStock = 0;
    let totalLossWeight = 0;

    let openCount = 0;
    let completedCount = 0;
    let inTransitCount = 0;

    purchases.forEach((p) => {
      totalPurchased += p.purchased_weight;
      const stock = calculatePurchaseStock(p, movements);

      supplierStock += stock.supplier;
      annealingStock += stock.annealing;
      wireDrawStock += stock.wire_draw;
      factoryStock += stock.factory;
      pendingStock += stock.pending_stock;
      availableStock += stock.available_stock;
      totalLossWeight += stock.total_loss;

      if (p.status === 'Open') openCount++;
      else if (p.status === 'Completed') completedCount++;
      else if (p.status === 'In Transit') inTransitCount++;
    });

    const averageLossPercent = totalPurchased > 0 ? (totalLossWeight / totalPurchased) * 100 : 0;

    return {
      totalPurchased,
      supplierStock,
      annealingStock,
      wireDrawStock,
      factoryStock,
      pendingStock,
      availableStock,
      totalLossWeight,
      averageLossPercent: Math.round(averageLossPercent * 100) / 100,
      openPurchasesCount: openCount,
      completedPurchasesCount: completedCount,
      inTransitPurchasesCount: inTransitCount,
    };
  };

  // Enrich Purchases with supplier relation
  const enrichedPurchases = purchases.map((p) => ({
    ...p,
    supplier: companies.find((c) => c.company_id === p.supplier_id),
  }));

  // Enrich Movements with company and purchase relations
  const enrichedMovements = movements.map((m) => ({
    ...m,
    company: companies.find((c) => c.company_id === m.company_id),
    purchase: purchases.find((p) => p.purchase_id === m.purchase_id),
  }));

  return {
    companies,
    grades,
    purchases: enrichedPurchases,
    movements: enrichedMovements,
    auditLogs,
    loading,
    useSupabase: isConfigured,
    addPurchase,
    addMovement,
    addCompany,
    updateCompany,
    deleteCompany,
    addGrade,
    updateGrade,
    deleteGrade,
    markPurchaseCompleted,
    deletePurchase,
    updatePurchaseAnnealing,
    resetEverythingToZero,
    getDashboardMetrics,
  };
}
