import React from 'react';
import { Employee } from '../types/salary';
import {
  RATE_TEAM_LEADER,
  RATE_TEAM_TRAINER,
  getEmployeeBalance,
  getEmployeeIncentive,
  getEmployeeTotalAmount,
  calculateAutoIncentive,
  formatBDT,
  parseNumber,
} from '../utils/calculations';
import { AdminVerification } from './AdminVerification';
import { Plus, Trash2, RotateCcw } from 'lucide-react';

interface OfficialSalaryDocumentProps {
  id?: string;
  teamLeaders: Employee[];
  teamTrainers: Employee[];
  companyName?: string;
  documentTitle?: string;
  periodMonth?: string;
  adminName?: string;
  adminRole?: string;
  generatedDate?: string;
  generatedTime?: string;
  sectionFilter?: 'all' | 'leaders' | 'trainers';
  variant?: 'official' | 'compact';
  companyLogoUrl?: string;
  isEditable?: boolean;
  onUpdateTeamLeaders?: (leaders: Employee[]) => void;
  onUpdateTeamTrainers?: (trainers: Employee[]) => void;
}

const EXCEL_COL_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

export const OfficialSalaryDocument: React.FC<OfficialSalaryDocumentProps> = ({
  id = 'salary-sheet-document',
  teamLeaders,
  teamTrainers,
  companyName = 'UNITY EARNING E-LEARNING PLATFORM',
  documentTitle = 'SALARY SHEET',
  periodMonth = 'September 2026',
  adminName = 'JIHADUL ISLAM',
  adminRole = 'Admin',
  generatedDate,
  generatedTime,
  sectionFilter = 'all',
  variant = 'official',
  companyLogoUrl,
  isEditable = false,
  onUpdateTeamLeaders,
  onUpdateTeamTrainers,
}) => {
  const handleEmployeeFieldChange = (
    role: 'leader' | 'trainer',
    index: number,
    field: keyof Employee | 'totalAmount',
    value: string | number
  ) => {
    const list = role === 'leader' ? [...teamLeaders] : [...teamTrainers];
    const emp = { ...list[index] };
    const effectiveRate = role === 'leader' ? RATE_TEAM_LEADER : RATE_TEAM_TRAINER;

    if (field === 'name') {
      emp.name = String(value);
    } else if (field === 'convert') {
      emp.convert = value === '' ? '' : Math.max(0, Number(value));
      if (!emp.isBalanceOverridden) {
        const conv = parseNumber(emp.convert);
        emp.balance = conv === 0 ? '' : conv * effectiveRate;
      }
      if (!emp.isIncentiveOverridden) {
        emp.incentive = calculateAutoIncentive(emp.convert, emp.target, role);
      }
    } else if (field === 'balance') {
      if (value === '') {
        emp.balance = '';
        emp.isBalanceOverridden = false;
      } else {
        emp.balance = Math.max(0, Number(value));
        emp.isBalanceOverridden = true;
      }
    } else if (field === 'target') {
      emp.target = value === '' ? '' : Math.max(0, Number(value));
      if (!emp.isIncentiveOverridden) {
        emp.incentive = calculateAutoIncentive(emp.convert, emp.target, role);
      }
    } else if (field === 'bonus') {
      emp.bonus = value === '' ? '' : Math.max(0, Number(value));
    } else if (field === 'incentive') {
      if (value === '') {
        emp.incentive = '';
        emp.isIncentiveOverridden = false;
        emp.incentive = calculateAutoIncentive(emp.convert, emp.target, role);
      } else {
        emp.incentive = Math.max(0, Number(value));
        emp.isIncentiveOverridden = true;
      }
    } else if (field === 'fine') {
      emp.fine = value === '' ? '' : Math.max(0, Number(value));
    } else if (field === 'totalAmount' || field === 'customTotalAmount') {
      if (value === '') {
        emp.customTotalAmount = '';
        emp.isTotalOverridden = false;
      } else {
        emp.customTotalAmount = Math.max(0, Number(value));
        emp.isTotalOverridden = true;
      }
    }

    list[index] = emp;
    if (role === 'leader' && onUpdateTeamLeaders) {
      onUpdateTeamLeaders(list);
    } else if (role === 'trainer' && onUpdateTeamTrainers) {
      onUpdateTeamTrainers(list);
    }
  };

  const handleResetTotal = (role: 'leader' | 'trainer', index: number) => {
    const list = role === 'leader' ? [...teamLeaders] : [...teamTrainers];
    const emp: Employee = { ...list[index], customTotalAmount: '', isTotalOverridden: false };
    list[index] = emp;
    if (role === 'leader' && onUpdateTeamLeaders) {
      onUpdateTeamLeaders(list);
    } else if (role === 'trainer' && onUpdateTeamTrainers) {
      onUpdateTeamTrainers(list);
    }
  };

  const handleAddRow = (role: 'leader' | 'trainer') => {
    const list = role === 'leader' ? [...teamLeaders] : [...teamTrainers];
    const newEmp: Employee = {
      id: `${role}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: '',
      convert: '',
      balance: '',
      target: '',
      bonus: '',
      incentive: '',
      fine: '',
      isBalanceOverridden: false,
    };
    list.push(newEmp);
    if (role === 'leader' && onUpdateTeamLeaders) {
      onUpdateTeamLeaders(list);
    } else if (role === 'trainer' && onUpdateTeamTrainers) {
      onUpdateTeamTrainers(list);
    }
  };

  const handleDeleteRow = (role: 'leader' | 'trainer', index: number) => {
    const list = role === 'leader' ? [...teamLeaders] : [...teamTrainers];
    list.splice(index, 1);
    if (role === 'leader' && onUpdateTeamLeaders) {
      onUpdateTeamLeaders(list);
    } else if (role === 'trainer' && onUpdateTeamTrainers) {
      onUpdateTeamTrainers(list);
    }
  };

  // 1. Filter and Sort Team Leaders (Strict serial by Convert + Balance Descending)
  const processedLeaders = React.useMemo(() => {
    return teamLeaders
      .map((emp, originalIndex) => ({ emp, originalIndex }))
      .filter(({ emp }) => {
        if (isEditable) return true;
        const bal = getEmployeeBalance(emp, RATE_TEAM_LEADER);
        return bal > 0 && emp.name && emp.name.trim() !== '';
      })
      .sort((a, b) => {
        const convA = parseNumber(a.emp.convert);
        const convB = parseNumber(b.emp.convert);
        const balA = getEmployeeBalance(a.emp, RATE_TEAM_LEADER);
        const balB = getEmployeeBalance(b.emp, RATE_TEAM_LEADER);
        return convB + balB - (convA + balA);
      });
  }, [teamLeaders, isEditable]);

  // 2. Filter and Sort Team Trainers (Strict serial by Convert + Balance Descending)
  const processedTrainers = React.useMemo(() => {
    return teamTrainers
      .map((emp, originalIndex) => ({ emp, originalIndex }))
      .filter(({ emp }) => {
        if (isEditable) return true;
        const bal = getEmployeeBalance(emp, RATE_TEAM_TRAINER);
        return bal > 0 && emp.name && emp.name.trim() !== '';
      })
      .sort((a, b) => {
        const convA = parseNumber(a.emp.convert);
        const convB = parseNumber(b.emp.convert);
        const balA = getEmployeeBalance(a.emp, RATE_TEAM_TRAINER);
        const balB = getEmployeeBalance(b.emp, RATE_TEAM_TRAINER);
        return convB + balB - (convA + balA);
      });
  }, [teamTrainers, isEditable]);

  const resolvedDocTitle =
    sectionFilter === 'leaders'
      ? 'SALARY SHEET — TEAM LEADERS'
      : sectionFilter === 'trainers'
      ? 'SALARY SHEET — TEAM TRAINERS'
      : documentTitle || 'SALARY SHEET';

  const isCompact = variant === 'compact';

  if (isCompact) {
    return (
      <div
        id={id}
        className="bg-white text-slate-900 mx-auto p-6 print-container"
        style={{
          width: '1080px',
          minWidth: '1080px',
          maxWidth: '1080px',
          minHeight: 'auto',
          fontFamily: 'Arial, "Helvetica Neue", Helvetica, "Segoe UI", system-ui, sans-serif',
          border: '1px solid #CBD5E1',
          backgroundColor: '#FFFFFF',
          boxSizing: 'border-box',
        }}
      >
        {/* Centered Minimal Header (Screenshot Style) */}
        <div className="text-center pb-3 mb-3.5 flex flex-col items-center justify-center" style={{ borderBottom: '1px solid #E2E8F0' }}>
          {companyLogoUrl ? (
            <div className="w-12 h-12 rounded-full border border-slate-300 overflow-hidden mb-2 bg-slate-50 flex items-center justify-center shadow-xs">
              <img src={companyLogoUrl} alt="Company Logo" className="w-full h-full object-cover rounded-full" />
            </div>
          ) : null}
          <h1
            className="text-[15px] font-bold uppercase whitespace-nowrap"
            style={{ color: '#1E293B', lineHeight: 1.35, letterSpacing: '0.02em' }}
          >
            {companyName}
          </h1>
          <div
            className="text-[11.5px] font-semibold mt-0.5 whitespace-nowrap"
            style={{ color: '#475569', lineHeight: 1.35 }}
          >
            {resolvedDocTitle} · {periodMonth}
          </div>
        </div>

        {/* 1. TEAM LEADERS COMPACT TABLE (No Subtotal Row at Bottom) */}
        {(sectionFilter === 'all' || sectionFilter === 'leaders') && (
          <div className="mb-4">
            <div
              className="flex flex-row items-center justify-between px-1 pb-1"
              style={{ lineHeight: 1.35 }}
            >
              <span className="text-[11px] font-bold uppercase whitespace-nowrap" style={{ color: '#33475B' }}>
                Team Leaders Salary Sheet
              </span>
              <span className="text-[10.5px] font-medium tabular-nums whitespace-nowrap" style={{ color: '#64748B' }}>
                Rate: 60 BDT / Convert · Active Staff: {processedLeaders.length}
              </span>
            </div>

            <table
              className="w-full text-[11.5px] text-left border-collapse"
              style={{ border: '1px solid #CBD5E1', borderCollapse: 'collapse' }}
            >
              <thead>
                <tr
                  className="text-[11px] font-bold text-center"
                  style={{ backgroundColor: '#33475B', color: '#FFFFFF', lineHeight: 1.35 }}
                >
                  <th className="py-1.5 px-2 w-11 whitespace-nowrap" style={{ border: '1px solid #475569' }}>SL</th>
                  <th className="py-1.5 px-2.5 text-left min-w-[220px] whitespace-nowrap" style={{ border: '1px solid #475569' }}>Employee Name</th>
                  <th className="py-1.5 px-2 w-22 whitespace-nowrap" style={{ border: '1px solid #475569' }}>Convert</th>
                  <th className="py-1.5 px-2.5 w-26 text-right whitespace-nowrap" style={{ border: '1px solid #475569' }}>Balance</th>
                  <th className="py-1.5 px-2 w-20 whitespace-nowrap" style={{ border: '1px solid #475569' }}>Target</th>
                  <th className="py-1.5 px-2 w-20 whitespace-nowrap" style={{ border: '1px solid #475569' }}>Bonus</th>
                  <th className="py-1.5 px-2.5 w-24 text-right whitespace-nowrap" style={{ border: '1px solid #475569' }}>Incentive</th>
                  <th className="py-1.5 px-2 w-20 whitespace-nowrap" style={{ border: '1px solid #475569' }}>Fine</th>
                  <th className="py-1.5 px-3 w-32 text-right whitespace-nowrap" style={{ border: '1px solid #475569' }}>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {processedLeaders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-5 text-center text-xs"
                      style={{ color: '#64748B', border: '1px solid #E2E8F0' }}
                    >
                      No active Team Leaders with balance &gt; 0.
                    </td>
                  </tr>
                ) : (
                  processedLeaders.map(({ emp, originalIndex }, index) => {
                    const balance = getEmployeeBalance(emp, RATE_TEAM_LEADER);
                    const incentiveVal = getEmployeeIncentive(emp, 'leader');
                    const totalAmount = getEmployeeTotalAmount(emp, RATE_TEAM_LEADER, 'leader');
                    const bonusVal = parseNumber(emp.bonus);
                    const fineVal = parseNumber(emp.fine);

                    return (
                      <tr key={emp.id || index} className="text-[11.5px]" style={{ backgroundColor: '#FFFFFF', lineHeight: 1.3 }}>
                        <td className="py-1.5 px-2 text-center tabular-nums font-medium" style={{ color: '#475569', border: '1px solid #E2E8F0' }}>
                          {index + 1}
                        </td>
                        <td className="py-1.5 px-2.5 font-semibold uppercase whitespace-nowrap" style={{ color: '#111827', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                value={emp.name}
                                onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'name', e.target.value)}
                                placeholder="NAME"
                                className="w-full px-1.5 py-0.5 text-xs border border-slate-400 rounded uppercase font-bold bg-white text-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteRow('leader', originalIndex)}
                                className="text-rose-600 hover:text-rose-800 p-0.5 shrink-0"
                                title="Delete row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            emp.name
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums font-semibold" style={{ color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.convert === 0 || emp.convert === '' ? '' : emp.convert}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'convert', e.target.value)}
                              className="w-16 px-1 py-0.5 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            emp.convert === '' ? 0 : emp.convert
                          )}
                        </td>
                        <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.balance === 0 || emp.balance === '' ? '' : emp.balance}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'balance', e.target.value)}
                              className="w-20 px-1 py-0.5 text-xs text-right border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            formatBDT(balance)
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: '#64748B', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.target === 0 || emp.target === '' ? '' : emp.target}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'target', e.target.value)}
                              className="w-14 px-1 py-0.5 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            emp.target === '' ? '—' : emp.target
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: bonusVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.bonus === 0 || emp.bonus === '' ? '' : emp.bonus}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'bonus', e.target.value)}
                              className="w-14 px-1 py-0.5 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            bonusVal > 0 ? formatBDT(bonusVal) : 'NO'
                          )}
                        </td>
                        <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: incentiveVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.incentive === 0 || emp.incentive === '' ? '' : emp.incentive}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'incentive', e.target.value)}
                              className="w-18 px-1 py-0.5 text-xs text-right border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            incentiveVal === 0 ? '—' : formatBDT(incentiveVal)
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: fineVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.fine === 0 || emp.fine === '' ? '' : emp.fine}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'fine', e.target.value)}
                              className="w-14 px-1 py-0.5 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            fineVal > 0 ? `-${formatBDT(fineVal)}` : '0'
                          )}
                        </td>
                        <td className="py-1.5 px-3 text-right font-bold tabular-nums whitespace-nowrap" style={{ color: '#111827', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                          {isEditable ? (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <input
                                type="number"
                                min="0"
                                value={emp.isTotalOverridden ? (emp.customTotalAmount ?? '') : totalAmount === 0 ? '' : totalAmount}
                                onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'customTotalAmount', e.target.value)}
                                placeholder={String(totalAmount)}
                                className={`w-22 px-1 py-0.5 text-xs text-right border rounded font-extrabold ${
                                  emp.isTotalOverridden
                                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                                    : 'border-slate-400 bg-white text-[#0F2942]'
                                }`}
                              />
                              {emp.isTotalOverridden && (
                                <button
                                  type="button"
                                  onClick={() => handleResetTotal('leader', originalIndex)}
                                  title="Reset to Auto"
                                  className="cursor-pointer text-amber-700 hover:text-amber-950 p-0.5"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          ) : (
                            `৳ ${formatBDT(totalAmount)}`
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            {isEditable && (
              <div className="p-2 bg-slate-100 border border-slate-300 mt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAddRow('leader')}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0F2942] text-white text-xs font-semibold rounded shadow-xs hover:bg-[#173A5C]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Leader Row</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. TEAM TRAINERS COMPACT TABLE */}
        {(sectionFilter === 'all' || sectionFilter === 'trainers') && (
          <div className="mb-4">
            <div
              className="flex flex-row items-center justify-between px-1 pb-1"
              style={{ lineHeight: 1.35 }}
            >
              <span className="text-[11px] font-bold uppercase whitespace-nowrap" style={{ color: '#33475B' }}>
                Team Trainers Salary Sheet
              </span>
              <span className="text-[10.5px] font-medium tabular-nums whitespace-nowrap" style={{ color: '#64748B' }}>
                Rate: 50 BDT / Convert · Active Staff: {processedTrainers.length}
              </span>
            </div>

            <table
              className="w-full text-[11.5px] text-left border-collapse"
              style={{ border: '1px solid #CBD5E1', borderCollapse: 'collapse' }}
            >
              <thead>
                <tr
                  className="text-[11px] font-bold text-center"
                  style={{ backgroundColor: '#33475B', color: '#FFFFFF', lineHeight: 1.35 }}
                >
                  <th className="py-1.5 px-2 w-11 whitespace-nowrap" style={{ border: '1px solid #475569' }}>SL</th>
                  <th className="py-1.5 px-2.5 text-left min-w-[220px] whitespace-nowrap" style={{ border: '1px solid #475569' }}>Employee Name</th>
                  <th className="py-1.5 px-2 w-22 whitespace-nowrap" style={{ border: '1px solid #475569' }}>Convert</th>
                  <th className="py-1.5 px-2.5 w-26 text-right whitespace-nowrap" style={{ border: '1px solid #475569' }}>Balance</th>
                  <th className="py-1.5 px-2 w-20 whitespace-nowrap" style={{ border: '1px solid #475569' }}>Target</th>
                  <th className="py-1.5 px-2 w-20 whitespace-nowrap" style={{ border: '1px solid #475569' }}>Bonus</th>
                  <th className="py-1.5 px-2.5 w-24 text-right whitespace-nowrap" style={{ border: '1px solid #475569' }}>Incentive</th>
                  <th className="py-1.5 px-2 w-20 whitespace-nowrap" style={{ border: '1px solid #475569' }}>Fine</th>
                  <th className="py-1.5 px-3 w-32 text-right whitespace-nowrap" style={{ border: '1px solid #475569' }}>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {processedTrainers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-5 text-center text-xs"
                      style={{ color: '#64748B', border: '1px solid #E2E8F0' }}
                    >
                      No active Team Trainers with balance &gt; 0.
                    </td>
                  </tr>
                ) : (
                  processedTrainers.map(({ emp, originalIndex }, index) => {
                    const balance = getEmployeeBalance(emp, RATE_TEAM_TRAINER);
                    const incentiveVal = getEmployeeIncentive(emp, 'trainer');
                    const totalAmount = getEmployeeTotalAmount(emp, RATE_TEAM_TRAINER, 'trainer');
                    const bonusVal = parseNumber(emp.bonus);
                    const fineVal = parseNumber(emp.fine);

                    return (
                      <tr key={emp.id || index} className="text-[11.5px]" style={{ backgroundColor: '#FFFFFF', lineHeight: 1.3 }}>
                        <td className="py-1.5 px-2 text-center tabular-nums font-medium" style={{ color: '#475569', border: '1px solid #E2E8F0' }}>
                          {index + 1}
                        </td>
                        <td className="py-1.5 px-2.5 font-semibold uppercase whitespace-nowrap" style={{ color: '#111827', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                value={emp.name}
                                onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'name', e.target.value)}
                                placeholder="NAME"
                                className="w-full px-1.5 py-0.5 text-xs border border-slate-400 rounded uppercase font-bold bg-white text-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteRow('trainer', originalIndex)}
                                className="text-rose-600 hover:text-rose-800 p-0.5 shrink-0"
                                title="Delete row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            emp.name
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums font-semibold" style={{ color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.convert === 0 || emp.convert === '' ? '' : emp.convert}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'convert', e.target.value)}
                              className="w-16 px-1 py-0.5 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            emp.convert === '' ? 0 : emp.convert
                          )}
                        </td>
                        <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.balance === 0 || emp.balance === '' ? '' : emp.balance}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'balance', e.target.value)}
                              className="w-20 px-1 py-0.5 text-xs text-right border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            formatBDT(balance)
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: '#64748B', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.target === 0 || emp.target === '' ? '' : emp.target}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'target', e.target.value)}
                              className="w-14 px-1 py-0.5 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            emp.target === '' ? '—' : emp.target
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: bonusVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.bonus === 0 || emp.bonus === '' ? '' : emp.bonus}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'bonus', e.target.value)}
                              className="w-14 px-1 py-0.5 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            bonusVal > 0 ? formatBDT(bonusVal) : 'NO'
                          )}
                        </td>
                        <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: incentiveVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.incentive === 0 || emp.incentive === '' ? '' : emp.incentive}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'incentive', e.target.value)}
                              className="w-18 px-1 py-0.5 text-xs text-right border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            incentiveVal === 0 ? '—' : formatBDT(incentiveVal)
                          )}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: fineVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.fine === 0 || emp.fine === '' ? '' : emp.fine}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'fine', e.target.value)}
                              className="w-14 px-1 py-0.5 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            fineVal > 0 ? `-${formatBDT(fineVal)}` : '0'
                          )}
                        </td>
                        <td className="py-1.5 px-3 text-right font-bold tabular-nums whitespace-nowrap" style={{ color: '#111827', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                          {isEditable ? (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <input
                                type="number"
                                min="0"
                                value={emp.isTotalOverridden ? (emp.customTotalAmount ?? '') : totalAmount === 0 ? '' : totalAmount}
                                onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'customTotalAmount', e.target.value)}
                                placeholder={String(totalAmount)}
                                className={`w-22 px-1 py-0.5 text-xs text-right border rounded font-extrabold ${
                                  emp.isTotalOverridden
                                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                                    : 'border-slate-400 bg-white text-[#0F2942]'
                                }`}
                              />
                              {emp.isTotalOverridden && (
                                <button
                                  type="button"
                                  onClick={() => handleResetTotal('trainer', originalIndex)}
                                  title="Reset to Auto"
                                  className="cursor-pointer text-amber-700 hover:text-amber-950 p-0.5"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          ) : (
                            `৳ ${formatBDT(totalAmount)}`
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            {isEditable && (
              <div className="p-2 bg-slate-100 border border-slate-300 mt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAddRow('trainer')}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded shadow-xs hover:bg-[#166534]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Trainer Row</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Compact Signature Footer */}
        <AdminVerification
          generatedDate={generatedDate}
          generatedTime={generatedTime}
          adminName={adminName}
          adminRole={adminRole}
          compact={true}
        />
      </div>
    );
  }

  return (
    <div
      id={id}
      className="bg-white text-slate-900 mx-auto p-8 md:p-10 print-container"
      style={{
        width: '1080px',
        minWidth: '1080px',
        maxWidth: '1080px',
        minHeight: 'auto',
        fontFamily: 'Arial, "Helvetica Neue", Helvetica, "Segoe UI", system-ui, sans-serif',
        border: '1px solid #CBD5E1',
        backgroundColor: '#FFFFFF',
        boxSizing: 'border-box',
      }}
    >
      {/* Solid Oxford Navy Formal Top Rule */}
      <div
        className="w-full mb-6"
        style={{
          height: '4px',
          backgroundColor: '#0F2942',
        }}
      />

      {/* Executive Corporate Letterhead */}
      <div className="pb-5 mb-6" style={{ borderBottom: '1.5px solid #CBD5E1' }}>
        <div className="flex flex-row items-center justify-between gap-6">
          {/* Left: Monogram/Logo & Organization Name */}
          <div className="flex items-center gap-3.5 min-w-0">
            {companyLogoUrl ? (
              <div className="w-11 h-11 rounded-full border border-slate-300 overflow-hidden shrink-0 bg-slate-50 flex items-center justify-center shadow-xs">
                <img src={companyLogoUrl} alt="Company Logo" className="w-full h-full object-cover rounded-full" />
              </div>
            ) : (
              <div
                className="w-11 h-11 rounded-md flex items-center justify-center font-bold text-base shrink-0"
                style={{
                  backgroundColor: '#0F2942',
                  color: '#FFFFFF',
                  border: '1px solid #1E3A5F',
                }}
              >
                UE
              </div>
            )}
            <h1
              className="text-[20px] font-bold uppercase whitespace-nowrap"
              style={{ color: '#0F172A', lineHeight: 1.35, letterSpacing: '0.01em' }}
            >
              {companyName}
            </h1>
          </div>

          {/* Right: Formal Title Box (Guaranteed fit, single line, no overflow) */}
          <div
            className="px-5 py-2.5 rounded-md text-right shrink-0"
            style={{
              backgroundColor: '#0F2942',
              color: '#FFFFFF',
            }}
          >
            <div
              className="text-[9.5px] font-semibold uppercase whitespace-nowrap"
              style={{ color: '#CBD5E1', letterSpacing: '0.08em', lineHeight: 1.4 }}
            >
              Official Payroll Workbook
            </div>
            <div
              className="text-[13px] font-bold uppercase whitespace-nowrap mt-0.5"
              style={{ letterSpacing: '0.03em', lineHeight: 1.4 }}
            >
              {resolvedDocTitle}
            </div>
          </div>
        </div>

        {/* Excel-Style 4-Column Hairline Metadata Strip */}
        <div
          className="mt-5 grid grid-cols-4 overflow-hidden"
          style={{
            border: '1px solid #94A3B8',
            backgroundColor: '#F8FAFC',
          }}
        >
          <div className="px-3.5 py-2.5" style={{ borderRight: '1px solid #CBD5E1', lineHeight: 1.4 }}>
            <span className="block text-[10px] font-bold uppercase whitespace-nowrap" style={{ color: '#64748B', letterSpacing: '0.04em' }}>
              Disbursement Period
            </span>
            <strong className="block text-xs font-bold mt-0.5 tabular-nums whitespace-nowrap" style={{ color: '#0F172A' }}>
              {periodMonth}
            </strong>
          </div>

          <div className="px-3.5 py-2.5" style={{ borderRight: '1px solid #CBD5E1', lineHeight: 1.4 }}>
            <span className="block text-[10px] font-bold uppercase whitespace-nowrap" style={{ color: '#64748B', letterSpacing: '0.04em' }}>
              Worksheet Reference
            </span>
            <strong className="block text-xs font-bold mt-0.5 tabular-nums whitespace-nowrap" style={{ color: '#0F172A' }}>
              UEP-XLS-2026
            </strong>
          </div>

          <div className="px-3.5 py-2.5" style={{ borderRight: '1px solid #CBD5E1', lineHeight: 1.4 }}>
            <span className="block text-[10px] font-bold uppercase whitespace-nowrap" style={{ color: '#64748B', letterSpacing: '0.04em' }}>
              Currency Unit
            </span>
            <strong className="block text-xs font-bold mt-0.5 whitespace-nowrap" style={{ color: '#0F172A' }}>
              BDT (Taka - ৳)
            </strong>
          </div>

          <div className="px-3.5 py-2.5" style={{ backgroundColor: '#F0FDF4', lineHeight: 1.4 }}>
            <span className="block text-[10px] font-bold uppercase whitespace-nowrap" style={{ color: '#166534', letterSpacing: '0.04em' }}>
              Approval Status
            </span>
            <strong className="block text-xs font-bold mt-0.5 whitespace-nowrap" style={{ color: '#14532D' }}>
              Verified &amp; Approved
            </strong>
          </div>
        </div>
      </div>

      {/* ========================================================
          1. TEAM LEADERS EXCEL SCHEDULE (OXFORD NAVY LEDGER)
         ======================================================== */}
      {(sectionFilter === 'all' || sectionFilter === 'leaders') && (
        <div className="mb-8">
          {/* Worksheet Section Header */}
          <div
            className="py-2.5 px-4 text-white flex flex-row items-center justify-between gap-4"
            style={{
              backgroundColor: '#0F2942',
              border: '1.5px solid #0F2942',
              borderBottom: 'none',
              lineHeight: 1.4,
            }}
          >
            <span className="text-xs font-bold uppercase whitespace-nowrap shrink-0" style={{ letterSpacing: '0.03em' }}>
              Sheet 01 · Team Leaders Payroll Schedule
            </span>
            <span className="text-[11px] font-semibold tabular-nums whitespace-nowrap shrink-0" style={{ color: '#E2E8F0' }}>
              Rate: 60 BDT / Convert · Active Staff: {processedLeaders.length}
            </span>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <table
              className="w-full text-xs text-left border-collapse"
              style={{
                border: '1.5px solid #334155',
                borderCollapse: 'collapse',
              }}
            >
              <thead>
                {/* Authentic Excel Column Letters Row (A - I) */}
                <tr className="text-[10px] font-bold text-center">
                  {EXCEL_COL_LETTERS.map((letter) => (
                    <th
                      key={`tl-col-${letter}`}
                      className="py-1 px-2"
                      style={{
                        backgroundColor: '#E2E8F0',
                        color: '#475569',
                        border: '1px solid #94A3B8',
                        lineHeight: 1.3,
                      }}
                    >
                      {letter}
                    </th>
                  ))}
                </tr>

                {/* Formal Uniform Corporate Column Headers */}
                <tr className="text-[10.5px] font-bold uppercase text-center" style={{ letterSpacing: '0.03em' }}>
                  <th
                    className="py-2.5 px-2 w-12 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    SL
                  </th>
                  <th
                    className="py-2.5 px-3 text-left min-w-[215px] whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Employee Name
                  </th>
                  <th
                    className="py-2.5 px-2.5 w-24 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Convert
                  </th>
                  <th
                    className="py-2.5 px-3 w-28 text-right whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Balance
                  </th>
                  <th
                    className="py-2.5 px-2 w-20 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Target
                  </th>
                  <th
                    className="py-2.5 px-2.5 w-22 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Bonus
                  </th>
                  <th
                    className="py-2.5 px-3 w-26 text-right whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Incentive
                  </th>
                  <th
                    className="py-2.5 px-2.5 w-22 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Fine
                  </th>
                  <th
                    className="py-2.5 px-4 w-34 text-right whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Total Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {processedLeaders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-8 text-center text-xs font-medium"
                      style={{ color: '#64748B', backgroundColor: '#F8FAFC', border: '1px solid #CBD5E1' }}
                    >
                      No active Team Leaders with balance &gt; 0.
                    </td>
                  </tr>
                ) : (
                  processedLeaders.map(({ emp, originalIndex }, index) => {
                    const balance = getEmployeeBalance(emp, RATE_TEAM_LEADER);
                    const incentiveVal = getEmployeeIncentive(emp, 'leader');
                    const totalAmount = getEmployeeTotalAmount(emp, RATE_TEAM_LEADER, 'leader');
                    const bonusVal = parseNumber(emp.bonus);
                    const fineVal = parseNumber(emp.fine);
                    const rowBg = index % 2 === 0 ? '#FFFFFF' : '#F8FAFC';

                    return (
                      <tr key={emp.id || index} className="text-[12px]" style={{ lineHeight: 1.4 }}>
                        <td
                          className="py-2 px-2 text-center font-bold tabular-nums"
                          style={{ backgroundColor: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1' }}
                        >
                          {index + 1}
                        </td>
                        <td
                          className="py-2 px-3 font-bold uppercase whitespace-nowrap"
                          style={{ backgroundColor: rowBg, color: '#0F172A', border: '1px solid #CBD5E1' }}
                        >
                          {isEditable ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                value={emp.name}
                                onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'name', e.target.value)}
                                placeholder="NAME"
                                className="w-full px-1.5 py-1 text-xs border border-slate-400 rounded uppercase font-bold bg-white text-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteRow('leader', originalIndex)}
                                className="text-rose-600 hover:text-rose-800 p-0.5 shrink-0"
                                title="Delete row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            emp.name
                          )}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center font-bold tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#0F2942', border: '1px solid #CBD5E1' }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.convert === 0 || emp.convert === '' ? '' : emp.convert}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'convert', e.target.value)}
                              className="w-16 px-1 py-1 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            emp.convert === '' ? 0 : emp.convert
                          )}
                        </td>
                        <td
                          className="py-2 px-3 text-right font-semibold tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#1E293B', border: '1px solid #CBD5E1' }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.balance === 0 || emp.balance === '' ? '' : emp.balance}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'balance', e.target.value)}
                              className="w-20 px-1 py-1 text-xs text-right border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            formatBDT(balance)
                          )}
                        </td>
                        <td
                          className="py-2 px-2 text-center tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#64748B', border: '1px solid #CBD5E1' }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.target === 0 || emp.target === '' ? '' : emp.target}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'target', e.target.value)}
                              className="w-14 px-1 py-1 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            emp.target === '' ? '—' : emp.target
                          )}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center tabular-nums font-semibold"
                          style={{
                            backgroundColor: rowBg,
                            color: bonusVal > 0 ? '#0F172A' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.bonus === 0 || emp.bonus === '' ? '' : emp.bonus}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'bonus', e.target.value)}
                              className="w-14 px-1 py-1 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            bonusVal > 0 ? formatBDT(bonusVal) : 'NO'
                          )}
                        </td>
                        <td
                          className="py-2 px-3 text-right tabular-nums font-semibold"
                          style={{
                            backgroundColor: rowBg,
                            color: incentiveVal > 0 ? '#0F2942' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.incentive === 0 || emp.incentive === '' ? '' : emp.incentive}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'incentive', e.target.value)}
                              className="w-18 px-1 py-1 text-xs text-right border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            incentiveVal === 0 ? '—' : formatBDT(incentiveVal)
                          )}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center tabular-nums font-bold"
                          style={{
                            backgroundColor: fineVal > 0 ? '#FEF2F2' : rowBg,
                            color: fineVal > 0 ? '#B91C1C' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.fine === 0 || emp.fine === '' ? '' : emp.fine}
                              onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'fine', e.target.value)}
                              className="w-14 px-1 py-1 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            fineVal > 0 ? `-${formatBDT(fineVal)}` : '0'
                          )}
                        </td>
                        <td
                          className="py-2 px-4 text-right font-bold tabular-nums text-[12.5px] whitespace-nowrap"
                          style={{
                            backgroundColor: rowBg,
                            color: '#0F172A',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {isEditable ? (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <input
                                type="number"
                                min="0"
                                value={emp.isTotalOverridden ? (emp.customTotalAmount ?? '') : totalAmount === 0 ? '' : totalAmount}
                                onChange={(e) => handleEmployeeFieldChange('leader', originalIndex, 'customTotalAmount', e.target.value)}
                                placeholder={String(totalAmount)}
                                className={`w-24 px-1.5 py-1 text-xs text-right border rounded font-extrabold ${
                                  emp.isTotalOverridden
                                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                                    : 'border-slate-400 bg-white text-[#0F2942]'
                                }`}
                              />
                              {emp.isTotalOverridden && (
                                <button
                                  type="button"
                                  onClick={() => handleResetTotal('leader', originalIndex)}
                                  title="Reset to Auto"
                                  className="cursor-pointer text-amber-700 hover:text-amber-950 p-0.5"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ) : (
                            `৳ ${formatBDT(totalAmount)}`
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            {isEditable && (
              <div className="p-2.5 bg-slate-100 border border-slate-300 mt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAddRow('leader')}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0F2942] text-white text-xs font-semibold rounded shadow-xs hover:bg-[#173A5C]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Leader Row</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================
          2. TEAM TRAINERS EXCEL SCHEDULE (FOREST EMERALD LEDGER)
         ======================================================== */}
      {(sectionFilter === 'all' || sectionFilter === 'trainers') && (
        <div className="mb-8">
          {/* Worksheet Section Header */}
          <div
            className="py-2.5 px-4 text-white flex flex-row items-center justify-between gap-4"
            style={{
              backgroundColor: '#14532D',
              border: '1.5px solid #14532D',
              borderBottom: 'none',
              lineHeight: 1.4,
            }}
          >
            <span className="text-xs font-bold uppercase whitespace-nowrap shrink-0" style={{ letterSpacing: '0.03em' }}>
              Sheet 02 · Team Trainers Payroll Schedule
            </span>
            <span className="text-[11px] font-semibold tabular-nums whitespace-nowrap shrink-0" style={{ color: '#DCFCE7' }}>
              Rate: 50 BDT / Convert · Active Staff: {processedTrainers.length}
            </span>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <table
              className="w-full text-xs text-left border-collapse"
              style={{
                border: '1.5px solid #334155',
                borderCollapse: 'collapse',
              }}
            >
              <thead>
                {/* Authentic Excel Column Letters Row (A - I) */}
                <tr className="text-[10px] font-bold text-center">
                  {EXCEL_COL_LETTERS.map((letter) => (
                    <th
                      key={`tt-col-${letter}`}
                      className="py-1 px-2"
                      style={{
                        backgroundColor: '#E2E8F0',
                        color: '#475569',
                        border: '1px solid #94A3B8',
                        lineHeight: 1.3,
                      }}
                    >
                      {letter}
                    </th>
                  ))}
                </tr>

                {/* Formal Uniform Corporate Column Headers */}
                <tr className="text-[10.5px] font-bold uppercase text-center" style={{ letterSpacing: '0.03em' }}>
                  <th
                    className="py-2.5 px-2 w-12 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    SL
                  </th>
                  <th
                    className="py-2.5 px-3 text-left min-w-[215px] whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Employee Name
                  </th>
                  <th
                    className="py-2.5 px-2.5 w-24 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Convert
                  </th>
                  <th
                    className="py-2.5 px-3 w-28 text-right whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Balance
                  </th>
                  <th
                    className="py-2.5 px-2 w-20 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Target
                  </th>
                  <th
                    className="py-2.5 px-2.5 w-22 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Bonus
                  </th>
                  <th
                    className="py-2.5 px-3 w-26 text-right whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Incentive
                  </th>
                  <th
                    className="py-2.5 px-2.5 w-22 whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Fine
                  </th>
                  <th
                    className="py-2.5 px-4 w-34 text-right whitespace-nowrap"
                    style={{ backgroundColor: '#1E293B', color: '#FFFFFF', border: '1px solid #475569' }}
                  >
                    Total Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {processedTrainers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-8 text-center text-xs font-medium"
                      style={{ color: '#64748B', backgroundColor: '#F8FAFC', border: '1px solid #CBD5E1' }}
                    >
                      No active Team Trainers with balance &gt; 0.
                    </td>
                  </tr>
                ) : (
                  processedTrainers.map(({ emp, originalIndex }, index) => {
                    const balance = getEmployeeBalance(emp, RATE_TEAM_TRAINER);
                    const incentiveVal = getEmployeeIncentive(emp, 'trainer');
                    const totalAmount = getEmployeeTotalAmount(emp, RATE_TEAM_TRAINER, 'trainer');
                    const bonusVal = parseNumber(emp.bonus);
                    const fineVal = parseNumber(emp.fine);
                    const rowBg = index % 2 === 0 ? '#FFFFFF' : '#F8FAFC';

                    return (
                      <tr key={emp.id || index} className="text-[12px]" style={{ lineHeight: 1.4 }}>
                        <td
                          className="py-2 px-2 text-center font-bold tabular-nums"
                          style={{ backgroundColor: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1' }}
                        >
                          {index + 1}
                        </td>
                        <td
                          className="py-2 px-3 font-bold uppercase whitespace-nowrap"
                          style={{ backgroundColor: rowBg, color: '#0F172A', border: '1px solid #CBD5E1' }}
                        >
                          {isEditable ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                value={emp.name}
                                onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'name', e.target.value)}
                                placeholder="NAME"
                                className="w-full px-1.5 py-1 text-xs border border-slate-400 rounded uppercase font-bold bg-white text-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteRow('trainer', originalIndex)}
                                className="text-rose-600 hover:text-rose-800 p-0.5 shrink-0"
                                title="Delete row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            emp.name
                          )}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center font-bold tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#14532D', border: '1px solid #CBD5E1' }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.convert === 0 || emp.convert === '' ? '' : emp.convert}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'convert', e.target.value)}
                              className="w-16 px-1 py-1 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            emp.convert === '' ? 0 : emp.convert
                          )}
                        </td>
                        <td
                          className="py-2 px-3 text-right font-semibold tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#1E293B', border: '1px solid #CBD5E1' }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.balance === 0 || emp.balance === '' ? '' : emp.balance}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'balance', e.target.value)}
                              className="w-20 px-1 py-1 text-xs text-right border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            formatBDT(balance)
                          )}
                        </td>
                        <td
                          className="py-2 px-2 text-center tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#64748B', border: '1px solid #CBD5E1' }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.target === 0 || emp.target === '' ? '' : emp.target}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'target', e.target.value)}
                              className="w-14 px-1 py-1 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            emp.target === '' ? '—' : emp.target
                          )}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center tabular-nums font-semibold"
                          style={{
                            backgroundColor: rowBg,
                            color: bonusVal > 0 ? '#0F172A' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.bonus === 0 || emp.bonus === '' ? '' : emp.bonus}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'bonus', e.target.value)}
                              className="w-14 px-1 py-1 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            bonusVal > 0 ? formatBDT(bonusVal) : 'NO'
                          )}
                        </td>
                        <td
                          className="py-2 px-3 text-right tabular-nums font-semibold"
                          style={{
                            backgroundColor: rowBg,
                            color: incentiveVal > 0 ? '#14532D' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.incentive === 0 || emp.incentive === '' ? '' : emp.incentive}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'incentive', e.target.value)}
                              className="w-18 px-1 py-1 text-xs text-right border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            incentiveVal === 0 ? '—' : formatBDT(incentiveVal)
                          )}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center tabular-nums font-bold"
                          style={{
                            backgroundColor: fineVal > 0 ? '#FEF2F2' : rowBg,
                            color: fineVal > 0 ? '#B91C1C' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {isEditable ? (
                            <input
                              type="number"
                              min="0"
                              value={emp.fine === 0 || emp.fine === '' ? '' : emp.fine}
                              onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'fine', e.target.value)}
                              className="w-14 px-1 py-1 text-xs text-center border border-slate-400 rounded bg-white font-bold text-slate-900"
                            />
                          ) : (
                            fineVal > 0 ? `-${formatBDT(fineVal)}` : '0'
                          )}
                        </td>
                        <td
                          className="py-2 px-4 text-right font-bold tabular-nums text-[12.5px] whitespace-nowrap"
                          style={{
                            backgroundColor: rowBg,
                            color: '#0F172A',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {isEditable ? (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <input
                                type="number"
                                min="0"
                                value={emp.isTotalOverridden ? (emp.customTotalAmount ?? '') : totalAmount === 0 ? '' : totalAmount}
                                onChange={(e) => handleEmployeeFieldChange('trainer', originalIndex, 'customTotalAmount', e.target.value)}
                                placeholder={String(totalAmount)}
                                className={`w-24 px-1.5 py-1 text-xs text-right border rounded font-extrabold ${
                                  emp.isTotalOverridden
                                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                                    : 'border-slate-400 bg-white text-[#0F2942]'
                                }`}
                              />
                              {emp.isTotalOverridden && (
                                <button
                                  type="button"
                                  onClick={() => handleResetTotal('trainer', originalIndex)}
                                  title="Reset to Auto"
                                  className="cursor-pointer text-amber-700 hover:text-amber-950 p-0.5"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ) : (
                            `৳ ${formatBDT(totalAmount)}`
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            {isEditable && (
              <div className="p-2.5 bg-slate-100 border border-slate-300 mt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleAddRow('trainer')}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#14532D] text-white text-xs font-semibold rounded shadow-xs hover:bg-[#166534]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Trainer Row</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}



      {/* ========================================================
          3. EXECUTIVE ADMIN VERIFICATION & SIGNATURE
         ======================================================== */}
      <AdminVerification
        generatedDate={generatedDate}
        generatedTime={generatedTime}
        adminName={adminName}
        adminRole={adminRole}
      />
    </div>
  );
};
