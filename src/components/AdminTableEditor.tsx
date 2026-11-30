import React, { useState, useRef } from 'react';
import { Employee } from '../types/salary';
import {
  RATE_TEAM_LEADER,
  RATE_TEAM_TRAINER,
  getEmployeeBalance,
  calculateAutoIncentive,
  getEmployeeIncentive,
  getEmployeeTotalAmount,
  formatBDT,
  parseNumber,
} from '../utils/calculations';
import { Plus, Trash2, RotateCcw, Search, Table2, Check } from 'lucide-react';

interface AdminTableEditorProps {
  role: 'leader' | 'trainer';
  employees: Employee[];
  onUpdateEmployees: (updated: Employee[]) => void;
  sectionTitle?: string;
  rate?: number;
  rateLabel?: string;
}

export const AdminTableEditor: React.FC<AdminTableEditorProps> = ({
  role,
  employees,
  onUpdateEmployees,
  sectionTitle,
  rate,
  rateLabel,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [bottomNewName, setBottomNewName] = useState('');
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [deletedHistory, setDeletedHistory] = useState<{ emp: Employee; index: number } | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);

  const isLeader = role === 'leader';
  const effectiveSectionTitle = sectionTitle || (isLeader ? 'Team Leaders' : 'Team Trainers');
  const effectiveRate = rate ?? (isLeader ? RATE_TEAM_LEADER : RATE_TEAM_TRAINER);
  const effectiveRateLabel = rateLabel || (isLeader ? '60 BDT / convert' : '50 BDT / convert');

  const handleFieldChange = (
    index: number,
    field: keyof Employee,
    value: string | number
  ) => {
    const updated = [...employees];
    const currentEmp = { ...updated[index] };

    if (field === 'name') {
      currentEmp.name = String(value);
    } else if (field === 'convert') {
      currentEmp.convert = value === '' ? '' : Math.max(0, Number(value));
      if (!currentEmp.isBalanceOverridden) {
        const conv = parseNumber(currentEmp.convert);
        currentEmp.balance = conv === 0 ? '' : conv * effectiveRate;
      }
      if (!currentEmp.isIncentiveOverridden) {
        currentEmp.incentive = calculateAutoIncentive(currentEmp.convert, currentEmp.target, role);
      }
    } else if (field === 'balance') {
      if (value === '') {
        currentEmp.balance = '';
        currentEmp.isBalanceOverridden = false;
      } else {
        currentEmp.balance = Math.max(0, Number(value));
        currentEmp.isBalanceOverridden = true;
      }
    } else if (field === 'target') {
      currentEmp.target = value === '' ? '' : Math.max(0, Number(value));
      if (!currentEmp.isIncentiveOverridden) {
        currentEmp.incentive = calculateAutoIncentive(currentEmp.convert, currentEmp.target, role);
      }
    } else if (field === 'bonus') {
      currentEmp.bonus = value === '' ? '' : Math.max(0, Number(value));
    } else if (field === 'incentive') {
      if (value === '') {
        currentEmp.incentive = '';
        currentEmp.isIncentiveOverridden = false;
        currentEmp.incentive = calculateAutoIncentive(currentEmp.convert, currentEmp.target, role);
      } else {
        currentEmp.incentive = Math.max(0, Number(value));
        currentEmp.isIncentiveOverridden = true;
      }
    } else if (field === 'fine') {
      currentEmp.fine = value === '' ? '' : Math.max(0, Number(value));
    } else if (field === 'customTotalAmount') {
      if (value === '') {
        currentEmp.customTotalAmount = '';
        currentEmp.isTotalOverridden = false;
      } else {
        currentEmp.customTotalAmount = Math.max(0, Number(value));
        currentEmp.isTotalOverridden = true;
      }
    }

    updated[index] = currentEmp;
    onUpdateEmployees(updated);
  };

  const handleResetBalanceToAuto = (index: number) => {
    const updated = [...employees];
    const currentEmp = { ...updated[index] };
    const conv = parseNumber(currentEmp.convert);
    currentEmp.balance = conv === 0 ? '' : conv * effectiveRate;
    currentEmp.isBalanceOverridden = false;
    updated[index] = currentEmp;
    onUpdateEmployees(updated);
  };

  const handleResetIncentiveToAuto = (index: number) => {
    const updated = [...employees];
    const currentEmp = { ...updated[index] };
    currentEmp.incentive = calculateAutoIncentive(currentEmp.convert, currentEmp.target, role);
    currentEmp.isIncentiveOverridden = false;
    updated[index] = currentEmp;
    onUpdateEmployees(updated);
  };

  const handleResetTotalToAuto = (index: number) => {
    const updated = [...employees];
    const currentEmp = { ...updated[index] };
    currentEmp.customTotalAmount = '';
    currentEmp.isTotalOverridden = false;
    updated[index] = currentEmp;
    onUpdateEmployees(updated);
  };

  const handleAddEmployee = (nameToAdd?: string) => {
    setSearchTerm('');

    const rawName =
      typeof nameToAdd === 'string' && nameToAdd.trim().length > 0
        ? nameToAdd.trim().toUpperCase()
        : bottomNewName.trim().length > 0
        ? bottomNewName.trim().toUpperCase()
        : '';

    const newId = `${role}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const newEmp: Employee = {
      id: newId,
      name: rawName,
      convert: '',
      balance: '',
      isBalanceOverridden: false,
      target: '',
      bonus: '',
      incentive: '',
      isIncentiveOverridden: false,
      fine: '',
    };

    onUpdateEmployees([...employees, newEmp]);
    setBottomNewName('');

    const toastLabel = rawName ? `"${rawName}" added` : 'New row added';
    setAddedToast(toastLabel);
    setTimeout(() => setAddedToast(null), 3000);

    setTimeout(() => {
      const tableEl = tableRef.current;
      if (tableEl) {
        const lastRow = tableEl.querySelector('tbody tr:last-child');
        if (lastRow) {
          lastRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          const nameInput = lastRow.querySelector('input') as HTMLInputElement;
          if (nameInput && !rawName) {
            nameInput.focus();
          }
        }
      }
    }, 120);
  };

  const handleDeleteEmployee = (empToDelete: Employee, targetIndex: number) => {
    const updated = employees.filter((emp, i) => {
      if (empToDelete.id && emp.id) {
        return emp.id !== empToDelete.id;
      }
      return i !== targetIndex;
    });

    onUpdateEmployees(updated);
    setDeletedHistory({ emp: empToDelete, index: targetIndex });

    const confirmName = empToDelete.name ? `"${empToDelete.name}"` : `Row #${targetIndex + 1}`;
    setAddedToast(`${confirmName} removed`);
    setTimeout(() => setAddedToast(null), 4000);
  };

  const handleUndoDelete = () => {
    if (!deletedHistory) return;
    const { emp, index } = deletedHistory;
    const restored = [...employees];
    restored.splice(Math.min(index, restored.length), 0, emp);
    onUpdateEmployees(restored);
    setDeletedHistory(null);
    setAddedToast(`Restored ${emp.name || 'Row'}`);
    setTimeout(() => setAddedToast(null), 3000);
  };

  const filteredIndices = employees
    .map((emp, index) => ({ emp, index }))
    .filter(({ emp }) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
    );

  const sortedRows = [...filteredIndices].sort((a, b) => {
    const convA = parseNumber(a.emp.convert);
    const convB = parseNumber(b.emp.convert);
    const balA = getEmployeeBalance(a.emp, effectiveRate);
    const balB = getEmployeeBalance(b.emp, effectiveRate);
    return convB + balB - (convA + balA);
  });

  return (
    <section className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
      {/* Formal Header Bar */}
      <div
        className={`px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-white ${
          isLeader ? 'bg-[#0F2942]' : 'bg-[#14532D]'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white shrink-0">
            <Table2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold tracking-wide uppercase">
                {effectiveSectionTitle}
              </h3>
              <span className="text-xs font-mono text-white/80 tabular-nums">
                {employees.length} rows · {effectiveRateLabel}
              </span>
              {addedToast && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-200">
                  <Check className="w-3.5 h-3.5" />
                  {addedToast}
                </span>
              )}
            </div>
            <p className="text-[11px] text-white/70 mt-0.5 hidden sm:block">
              Formula: Total = Balance + Bonus + Incentive − Fine
            </p>
          </div>
        </div>

        {/* Search & Add Controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-52">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <input
              type="text"
              placeholder="Search name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-h-[40px] pl-8 pr-7 py-1.5 text-xs rounded-lg bg-white/15 text-white placeholder-white/60 border border-white/25 focus:outline-none focus:bg-white/20 focus:border-white"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 text-white/75 hover:text-white text-xs font-bold px-1"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleAddEmployee(searchTerm)}
            className="cursor-pointer min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-semibold text-xs bg-white text-slate-900 hover:bg-slate-100 active:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Row</span>
          </button>
        </div>
      </div>

      {/* Search Notification Bar */}
      {searchTerm && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-950 flex items-center justify-between gap-2">
          <span>
            Showing matches for <strong>&ldquo;{searchTerm}&rdquo;</strong> ({filteredIndices.length})
          </span>
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            className="cursor-pointer text-[#0F2942] underline font-semibold"
          >
            Show All
          </button>
        </div>
      )}

      {/* Undo Delete Bar */}
      {deletedHistory && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-2 text-xs text-rose-950 flex items-center justify-between gap-2">
          <span>
            Removed <strong>{deletedHistory.emp.name || 'Row'}</strong> from {effectiveSectionTitle}.
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="cursor-pointer min-h-[34px] font-semibold text-rose-800 hover:bg-rose-100 bg-white border border-rose-300 px-3 py-1 rounded-md transition-colors inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
        </div>
      )}

      {/* ================================================================
          MOBILE VIEW: Ergonomic Touch Cards (< md)
         ================================================================ */}
      <div className="md:hidden divide-y divide-slate-200">
        {sortedRows.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs space-y-3">
            <p className="font-semibold text-slate-700">
              {searchTerm ? `No employee matches "${searchTerm}".` : 'No staff rows yet.'}
            </p>
            <button
              type="button"
              onClick={() => handleAddEmployee(searchTerm)}
              className="cursor-pointer min-h-[44px] px-4 py-2 bg-[#0F2942] text-white rounded-lg text-xs font-semibold"
            >
              + Add {searchTerm ? `"${searchTerm}"` : 'First Row'}
            </button>
          </div>
        ) : (
          sortedRows.map(({ emp, index }, displayIdx) => {
            const autoBalance = parseNumber(emp.convert) * effectiveRate;
            const autoIncentive = calculateAutoIncentive(emp.convert, emp.target, role);
            const convVal = parseNumber(emp.convert);
            const targetVal = parseNumber(emp.target);
            const isTargetMet = targetVal > 0 && convVal >= targetVal;
            const totalAmount = getEmployeeTotalAmount(emp, effectiveRate, role);
            const autoCalculatedTotal = getEmployeeBalance(emp, effectiveRate) + parseNumber(emp.bonus) + getEmployeeIncentive(emp, role) - parseNumber(emp.fine);

            return (
              <div key={emp.id || `m-emp-${index}`} className="p-3.5 space-y-3 bg-white">
                {/* Card Top: Rank + Name + Delete */}
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold font-mono flex items-center justify-center shrink-0 tabular-nums">
                    {displayIdx + 1}
                  </span>
                  <input
                    type="text"
                    value={emp.name}
                    onChange={(e) => handleFieldChange(index, 'name', e.target.value)}
                    placeholder="Employee Name"
                    className="flex-1 min-h-[44px] px-3 py-2 text-sm font-bold uppercase rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteEmployee(emp, index)}
                    className="cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-colors shrink-0"
                    aria-label={`Delete ${emp.name || 'row'}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* 2-Column Numeric Touch Grid */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Convert
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={emp.convert === 0 || emp.convert === '' ? '' : emp.convert}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleFieldChange(index, 'convert', e.target.value)}
                      placeholder="0"
                      className="w-full min-h-[42px] px-3 py-1.5 text-sm font-bold tabular-nums rounded-lg border border-slate-300 bg-[#F8FAFC] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-600">
                        Balance ({emp.isBalanceOverridden ? 'Manual' : 'Auto'})
                      </label>
                      {emp.isBalanceOverridden && (
                        <button
                          type="button"
                          onClick={() => handleResetBalanceToAuto(index)}
                          className="cursor-pointer text-[10px] font-semibold text-[#0F2942] underline"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      min="0"
                      value={emp.balance === 0 || emp.balance === '' ? '' : emp.balance}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleFieldChange(index, 'balance', e.target.value)}
                      placeholder={autoBalance > 0 ? String(autoBalance) : '0'}
                      className="w-full min-h-[42px] px-3 py-1.5 text-sm font-bold tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-600">Target</label>
                      {targetVal > 0 && (
                        <span className={`text-[10px] font-bold ${isTargetMet ? 'text-[#14532D]' : 'text-slate-500'}`}>
                          {isTargetMet ? '✓ Met' : `Need ${Math.max(0, targetVal - convVal)}`}
                        </span>
                      )}
                    </div>
                    <input
                      type="number"
                      min="0"
                      value={emp.target === 0 || emp.target === '' ? '' : emp.target}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleFieldChange(index, 'target', e.target.value)}
                      placeholder="Target"
                      className={`w-full min-h-[42px] px-3 py-1.5 text-sm font-bold tabular-nums rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#0F2942] ${
                        isTargetMet
                          ? 'border-emerald-400 bg-emerald-50 text-[#14532D]'
                          : 'border-slate-300 bg-white text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Bonus
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={emp.bonus === 0 || emp.bonus === '' ? '' : emp.bonus}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleFieldChange(index, 'bonus', e.target.value)}
                      placeholder="0"
                      className="w-full min-h-[42px] px-3 py-1.5 text-sm font-bold tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-600">
                        Incentive {emp.isIncentiveOverridden ? '(Manual)' : isTargetMet ? '(Met)' : '(×10)'}
                      </label>
                      {emp.isIncentiveOverridden && (
                        <button
                          type="button"
                          onClick={() => handleResetIncentiveToAuto(index)}
                          className="cursor-pointer text-[10px] font-semibold text-[#0F2942] underline"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <input
                      type="number"
                      min="0"
                      value={emp.incentive === 0 || emp.incentive === '' ? '' : emp.incentive}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleFieldChange(index, 'incentive', e.target.value)}
                      placeholder={autoIncentive !== '' ? String(autoIncentive) : '0'}
                      className="w-full min-h-[42px] px-3 py-1.5 text-sm font-bold tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-rose-700 mb-1">
                      Fine (−)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={emp.fine === 0 || emp.fine === '' ? '' : emp.fine}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleFieldChange(index, 'fine', e.target.value)}
                      placeholder="0"
                      className="w-full min-h-[42px] px-3 py-1.5 text-sm font-bold tabular-nums rounded-lg border border-rose-300 bg-rose-50/40 text-rose-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>

                {/* Card Footer: Net Total Editable */}
                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      Total Amount {emp.isTotalOverridden ? '(Manual)' : '(Auto)'}
                    </span>
                    {emp.isTotalOverridden && (
                      <button
                        type="button"
                        onClick={() => handleResetTotalToAuto(index)}
                        className="cursor-pointer text-[10px] font-semibold text-[#0F2942] underline"
                      >
                        Reset to Auto
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#0E7490]">৳</span>
                    <input
                      type="number"
                      min="0"
                      value={emp.customTotalAmount === 0 || emp.customTotalAmount === '' ? '' : emp.customTotalAmount}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleFieldChange(index, 'customTotalAmount', e.target.value)}
                      placeholder={String(autoCalculatedTotal)}
                      className={`w-full min-h-[44px] pl-7 pr-3 py-1.5 text-sm font-extrabold tabular-nums rounded-lg border ${
                        emp.isTotalOverridden
                          ? 'border-amber-400 bg-amber-50 text-amber-950'
                          : 'border-cyan-300 bg-cyan-50/70 text-cyan-950 focus:outline-none focus:ring-2 focus:ring-[#0E7490]'
                      }`}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ================================================================
          DESKTOP VIEW: Full Spreadsheet Table Grid (>= md)
         ================================================================ */}
      <div className="hidden md:block overflow-x-auto no-scrollbar">
        <table ref={tableRef} className="w-full text-left border-collapse border border-slate-300 min-w-[980px]">
          <thead>
            <tr className="text-[10px] font-mono font-semibold text-center border-b border-slate-300 bg-slate-100 text-slate-500">
              <th className="py-1 px-1 border-r border-slate-300 w-12">A</th>
              <th className="py-1 px-2 border-r border-slate-300 text-left">B</th>
              <th className="py-1 px-2 border-r border-slate-300 w-24">C</th>
              <th className="py-1 px-2 border-r border-slate-300 w-32">D</th>
              <th className="py-1 px-2 border-r border-slate-300 w-24">E</th>
              <th className="py-1 px-2 border-r border-slate-300 w-24">F</th>
              <th className="py-1 px-2 border-r border-slate-300 w-28">G</th>
              <th className="py-1 px-2 border-r border-slate-300 w-24 text-rose-700">H</th>
              <th className="py-1 px-3 border-r border-slate-300 w-32 text-[#0E7490]">I</th>
              <th className="py-1 px-1 w-12"></th>
            </tr>

            <tr className="text-[11px] font-bold uppercase tracking-wider text-center border-b border-slate-400">
              <th className="py-2.5 px-2 text-center w-12 border border-slate-400 bg-[#334155] text-white">
                NO
              </th>
              <th className="py-2.5 px-3 min-w-[180px] border border-slate-400 text-left bg-[#1E293B] text-white">
                EMPLOYEE NAME
              </th>
              <th className="py-2.5 px-2 w-24 text-center border border-slate-400 bg-[#1E40AF] text-white">
                CONVERT <span className="block text-[9.5px] font-normal text-blue-200">(Input)</span>
              </th>
              <th className="py-2.5 px-3 w-32 text-center border border-slate-400 bg-[#0369A1] text-white">
                BALANCE <span className="block text-[9.5px] font-normal text-sky-200">(Auto/Edit)</span>
              </th>
              <th className="py-2.5 px-2 w-24 text-center border border-slate-400 bg-[#475569] text-white">
                TARGET <span className="block text-[9.5px] font-normal text-slate-200">(Goal)</span>
              </th>
              <th className="py-2.5 px-2 w-24 text-center border border-slate-400 bg-[#B45309] text-white">
                BONUS <span className="block text-[9.5px] font-normal text-amber-200">(Input)</span>
              </th>
              <th className="py-2.5 px-3 w-32 text-center border border-slate-400 bg-[#5B21B6] text-white">
                INCENTIVE <span className="block text-[9px] font-normal text-purple-200">{isLeader ? '(≥Tgt: ৳1000 | ×10)' : '(≥Tgt: ৳500 | ×10)'}</span>
              </th>
              <th className="py-2.5 px-2 w-24 text-center border border-slate-400 bg-[#991B1B] text-white">
                FINE <span className="block text-[9.5px] font-normal text-rose-200">(− Penalty)</span>
              </th>
              <th className="py-2.5 px-3 w-32 text-right border border-slate-400 bg-[#0E7490] text-white">
                TOTAL
              </th>
              <th className="py-2.5 px-1 w-12 text-center border border-slate-400 bg-[#0F172A] text-white">
                DEL
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-10 text-center text-slate-500 bg-slate-50">
                  {searchTerm ? (
                    <div className="space-y-3">
                      <p className="text-slate-700 font-semibold text-xs">No employee matches &ldquo;{searchTerm}&rdquo;.</p>
                      <div className="flex justify-center items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddEmployee(searchTerm)}
                          className="cursor-pointer px-4 py-1.5 bg-[#0F2942] hover:bg-[#173A5C] text-white rounded text-xs font-semibold"
                        >
                          + Add &ldquo;{searchTerm}&rdquo;
                        </button>
                        <button
                          type="button"
                          onClick={() => setSearchTerm('')}
                          className="cursor-pointer px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded text-xs font-semibold"
                        >
                          Clear Filter
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold text-slate-700 text-xs">No staff rows in this section.</p>
                      <button
                        type="button"
                        onClick={() => handleAddEmployee()}
                        className="cursor-pointer mt-2 px-4 py-2 bg-[#0F2942] hover:bg-[#173A5C] text-white rounded text-xs font-semibold"
                      >
                        + Add First Staff Row
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              sortedRows.map(({ emp, index }, displayIdx) => {
                const autoBalance = parseNumber(emp.convert) * effectiveRate;
                const autoIncentive = calculateAutoIncentive(emp.convert, emp.target, role);
                const convVal = parseNumber(emp.convert);
                const targetVal = parseNumber(emp.target);
                const isTargetMet = targetVal > 0 && convVal >= targetVal;
                const totalAmount = getEmployeeTotalAmount(emp, effectiveRate, role);
                const autoCalculatedTotal = getEmployeeBalance(emp, effectiveRate) + parseNumber(emp.bonus) + getEmployeeIncentive(emp, role) - parseNumber(emp.fine);

                return (
                  <tr key={emp.id || `emp-${index}`} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2 px-2 text-center border border-slate-300 font-bold text-slate-700 bg-[#F1F5F9] tabular-nums text-xs">
                      {displayIdx + 1}
                    </td>

                    <td className={`p-1.5 border border-slate-300 ${isLeader ? 'bg-[#FFFDF9]' : 'bg-[#F4FBF7]'}`}>
                      <input
                        type="text"
                        value={emp.name}
                        onChange={(e) => handleFieldChange(index, 'name', e.target.value)}
                        placeholder="Full Employee Name"
                        className="w-full px-2.5 py-1.5 text-xs font-bold rounded border border-slate-300 bg-white text-slate-950 uppercase focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
                      />
                    </td>

                    <td className="p-1.5 border border-slate-300 bg-[#EFF6FF]">
                      <input
                        type="number"
                        min="0"
                        value={emp.convert === 0 || emp.convert === '' ? '' : emp.convert}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => handleFieldChange(index, 'convert', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs font-bold text-center tabular-nums rounded border border-blue-200 bg-white text-blue-950 focus:outline-none focus:border-[#1E40AF] focus:ring-1 focus:ring-[#1E40AF]"
                      />
                    </td>

                    <td className="p-1.5 border border-slate-300 bg-[#F0F9FF]">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          value={emp.balance === 0 || emp.balance === '' ? '' : emp.balance}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => handleFieldChange(index, 'balance', e.target.value)}
                          placeholder={autoBalance > 0 ? String(autoBalance) : ''}
                          className={`w-full px-2 py-1.5 text-xs font-bold text-right tabular-nums rounded border ${
                            emp.isBalanceOverridden
                              ? 'border-amber-400 bg-amber-50 text-amber-950'
                              : 'border-sky-200 bg-white text-sky-950 focus:outline-none focus:border-[#0369A1]'
                          }`}
                        />
                        {emp.isBalanceOverridden && (
                          <button
                            type="button"
                            title="Reset to automatic calculation"
                            onClick={() => handleResetBalanceToAuto(index)}
                            className="cursor-pointer p-1 text-amber-700 hover:text-amber-900 rounded"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="text-[10px] text-sky-800 mt-0.5 px-1 font-medium tabular-nums">
                        {emp.isBalanceOverridden ? 'Manual' : autoBalance > 0 ? `Auto: ৳${autoBalance}` : 'Auto'}
                      </div>
                    </td>

                    <td className="p-1.5 border border-slate-300 bg-[#F8FAFC]">
                      <input
                        type="number"
                        min="0"
                        value={emp.target === 0 || emp.target === '' ? '' : emp.target}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => handleFieldChange(index, 'target', e.target.value)}
                        placeholder="Target"
                        className={`w-full px-2 py-1.5 text-xs text-center tabular-nums rounded border ${
                          isTargetMet
                            ? 'border-emerald-400 bg-emerald-50 text-[#14532D] font-bold'
                            : 'border-slate-300 bg-white text-slate-800 font-semibold focus:outline-none focus:border-slate-500'
                        }`}
                      />
                      {targetVal > 0 && (
                        <div className="text-[9.5px] text-center font-semibold mt-0.5 tabular-nums">
                          {isTargetMet ? (
                            <span className="text-[#14532D]">✓ Met</span>
                          ) : (
                            <span className="text-slate-500">Need {Math.max(0, targetVal - convVal)}</span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="p-1.5 border border-slate-300 bg-[#FFFBEB]">
                      <input
                        type="number"
                        min="0"
                        value={emp.bonus === 0 || emp.bonus === '' ? '' : emp.bonus}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => handleFieldChange(index, 'bonus', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs text-center font-semibold tabular-nums rounded border border-amber-200 bg-white text-amber-950 focus:outline-none focus:border-[#B45309]"
                      />
                    </td>

                    <td className="p-1.5 border border-slate-300 bg-[#F5F3FF]">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          value={emp.incentive === 0 || emp.incentive === '' ? '' : emp.incentive}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => handleFieldChange(index, 'incentive', e.target.value)}
                          placeholder={autoIncentive !== '' ? String(autoIncentive) : ''}
                          className={`w-full px-2 py-1.5 text-xs font-bold text-right tabular-nums rounded border ${
                            emp.isIncentiveOverridden
                              ? 'border-amber-400 bg-amber-50 text-amber-950'
                              : 'border-purple-200 bg-white text-purple-950 focus:outline-none focus:border-[#5B21B6]'
                          }`}
                        />
                        {emp.isIncentiveOverridden && (
                          <button
                            type="button"
                            title="Reset to auto incentive"
                            onClick={() => handleResetIncentiveToAuto(index)}
                            className="cursor-pointer p-1 text-purple-700 hover:text-purple-900 rounded"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="text-[10px] text-purple-900 mt-0.5 px-1 font-medium tabular-nums">
                        {emp.isIncentiveOverridden
                          ? 'Manual'
                          : isTargetMet
                          ? `✓ Met: ${isLeader ? '৳1000' : '৳500'}`
                          : convVal > 0
                          ? `Auto: ৳${convVal * 10}`
                          : 'Auto'}
                      </div>
                    </td>

                    <td className="p-1.5 border border-slate-300 bg-[#FEF2F2]">
                      <input
                        type="number"
                        min="0"
                        value={emp.fine === 0 || emp.fine === '' ? '' : emp.fine}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => handleFieldChange(index, 'fine', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs text-center font-bold tabular-nums rounded border border-rose-300 bg-white text-rose-800 focus:outline-none focus:border-[#991B1B]"
                      />
                    </td>

                    <td className="p-1.5 border border-slate-300 bg-[#ECFEFF]">
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          value={emp.customTotalAmount === 0 || emp.customTotalAmount === '' ? '' : emp.customTotalAmount}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => handleFieldChange(index, 'customTotalAmount', e.target.value)}
                          placeholder={String(autoCalculatedTotal)}
                          className={`w-full px-2 py-1.5 text-xs font-extrabold text-right tabular-nums rounded border ${
                            emp.isTotalOverridden
                              ? 'border-amber-500 bg-amber-50 text-amber-950'
                              : 'border-cyan-300 bg-white text-cyan-950 focus:outline-none focus:border-[#0E7490]'
                          }`}
                        />
                        {emp.isTotalOverridden && (
                          <button
                            type="button"
                            title="Reset to formula auto calculation"
                            onClick={() => handleResetTotalToAuto(index)}
                            className="cursor-pointer p-1 text-amber-700 hover:text-amber-900 rounded"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="text-[10px] text-[#0E7490] mt-0.5 px-1 font-semibold tabular-nums">
                        {emp.isTotalOverridden ? 'Manual Total' : `Auto: ৳${autoCalculatedTotal}`}
                      </div>
                    </td>

                    <td className="py-2 px-1 text-center border border-slate-300 bg-slate-50">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteEmployee(emp, index);
                        }}
                        className="cursor-pointer p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-100 rounded transition-colors"
                        title={`Delete ${emp.name || 'this row'}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Quick-Add Bar */}
      <div className="p-3.5 bg-[#F8FAFC] border-t border-slate-200 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        <div className="text-xs text-slate-600 tabular-nums">
          Rate: <strong className="text-slate-900">{effectiveRate} BDT</strong>/conv ·{' '}
          <strong className="text-slate-900">{employees.length}</strong> rows
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            value={bottomNewName}
            onChange={(e) => setBottomNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddEmployee(bottomNewName);
              }
            }}
            placeholder={`Type ${isLeader ? 'Leader' : 'Trainer'} name...`}
            className="flex-1 sm:w-64 min-h-[42px] px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2942] uppercase"
          />

          <button
            type="button"
            onClick={() => handleAddEmployee(bottomNewName)}
            className={`cursor-pointer min-h-[42px] shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs text-white transition-colors ${
              isLeader ? 'bg-[#0F2942] hover:bg-[#173A5C]' : 'bg-[#14532D] hover:bg-[#166534]'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Add {isLeader ? 'Leader' : 'Trainer'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
