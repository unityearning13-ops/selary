import React from 'react';
import { Employee } from '../types/salary';
import {
  RATE_TEAM_LEADER,
  RATE_TEAM_TRAINER,
  getEmployeeBalance,
  getEmployeeIncentive,
  getEmployeeTotalAmount,
  calculateSectionTotals,
  formatBDT,
  parseNumber,
} from '../utils/calculations';
import { AdminVerification } from './AdminVerification';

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
}) => {
  // 1. Filter and Sort Team Leaders (Strict serial by Convert + Balance Descending)
  const processedLeaders = React.useMemo(() => {
    return teamLeaders
      .filter((emp) => {
        const bal = getEmployeeBalance(emp, RATE_TEAM_LEADER);
        return bal > 0 && emp.name && emp.name.trim() !== '';
      })
      .sort((a, b) => {
        const convA = parseNumber(a.convert);
        const convB = parseNumber(b.convert);
        const balA = getEmployeeBalance(a, RATE_TEAM_LEADER);
        const balB = getEmployeeBalance(b, RATE_TEAM_LEADER);
        return convB + balB - (convA + balA);
      });
  }, [teamLeaders]);

  // 2. Filter and Sort Team Trainers (Strict serial by Convert + Balance Descending)
  const processedTrainers = React.useMemo(() => {
    return teamTrainers
      .filter((emp) => {
        const bal = getEmployeeBalance(emp, RATE_TEAM_TRAINER);
        return bal > 0 && emp.name && emp.name.trim() !== '';
      })
      .sort((a, b) => {
        const convA = parseNumber(a.convert);
        const convB = parseNumber(b.convert);
        const balA = getEmployeeBalance(a, RATE_TEAM_TRAINER);
        const balB = getEmployeeBalance(b, RATE_TEAM_TRAINER);
        return convB + balB - (convA + balA);
      });
  }, [teamTrainers]);

  const leaderTotals = React.useMemo(
    () => calculateSectionTotals(processedLeaders, RATE_TEAM_LEADER, 'leader'),
    [processedLeaders]
  );

  const trainerTotals = React.useMemo(
    () => calculateSectionTotals(processedTrainers, RATE_TEAM_TRAINER, 'trainer'),
    [processedTrainers]
  );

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
        <div className="text-center pb-3 mb-3.5" style={{ borderBottom: '1px solid #E2E8F0' }}>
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
                  processedLeaders.map((emp, index) => {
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
                          {emp.name}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums font-semibold" style={{ color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {emp.convert === '' ? 0 : emp.convert}
                        </td>
                        <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {formatBDT(balance)}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: '#64748B', border: '1px solid #E2E8F0' }}>
                          {emp.target === '' ? '—' : emp.target}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: bonusVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {bonusVal > 0 ? formatBDT(bonusVal) : 'NO'}
                        </td>
                        <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: incentiveVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {incentiveVal === 0 ? '—' : formatBDT(incentiveVal)}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: fineVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {fineVal > 0 ? `-${formatBDT(fineVal)}` : '0'}
                        </td>
                        <td className="py-1.5 px-3 text-right font-bold tabular-nums whitespace-nowrap" style={{ color: '#111827', border: '1px solid #E2E8F0' }}>
                          ৳ {formatBDT(totalAmount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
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
                  processedTrainers.map((emp, index) => {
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
                          {emp.name}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums font-semibold" style={{ color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {emp.convert === '' ? 0 : emp.convert}
                        </td>
                        <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: '#1E293B', border: '1px solid #E2E8F0' }}>
                          {formatBDT(balance)}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: '#64748B', border: '1px solid #E2E8F0' }}>
                          {emp.target === '' ? '—' : emp.target}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: bonusVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {bonusVal > 0 ? formatBDT(bonusVal) : 'NO'}
                        </td>
                        <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: incentiveVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {incentiveVal === 0 ? '—' : formatBDT(incentiveVal)}
                        </td>
                        <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: fineVal > 0 ? '#1E293B' : '#94A3B8', border: '1px solid #E2E8F0' }}>
                          {fineVal > 0 ? `-${formatBDT(fineVal)}` : '0'}
                        </td>
                        <td className="py-1.5 px-3 text-right font-bold tabular-nums whitespace-nowrap" style={{ color: '#111827', border: '1px solid #E2E8F0' }}>
                          ৳ {formatBDT(totalAmount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

              {processedTrainers.length > 0 && (
                <tfoot>
                  <tr className="text-[11.5px] font-bold" style={{ backgroundColor: '#F8FAFC', lineHeight: 1.35 }}>
                    <td
                      colSpan={2}
                      className="py-1.5 px-2.5 text-right uppercase whitespace-nowrap"
                      style={{ color: '#33475B', border: '1px solid #CBD5E1', borderTop: '1.5px solid #33475B' }}
                    >
                      Team Trainers Subtotal ({processedTrainers.length} Staff)
                    </td>
                    <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: '#1E293B', border: '1px solid #CBD5E1', borderTop: '1.5px solid #33475B' }}>
                      {Number.isInteger(trainerTotals.totalConvert)
                        ? trainerTotals.totalConvert
                        : trainerTotals.totalConvert.toFixed(2).replace(/\.00$/, '')}
                    </td>
                    <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: '#1E293B', border: '1px solid #CBD5E1', borderTop: '1.5px solid #33475B' }}>
                      {formatBDT(trainerTotals.totalBalance)}
                    </td>
                    <td className="py-1.5 px-2 text-center" style={{ color: '#64748B', border: '1px solid #CBD5E1', borderTop: '1.5px solid #33475B' }}>—</td>
                    <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: '#1E293B', border: '1px solid #CBD5E1', borderTop: '1.5px solid #33475B' }}>
                      {formatBDT(trainerTotals.totalBonus)}
                    </td>
                    <td className="py-1.5 px-2.5 text-right tabular-nums" style={{ color: '#1E293B', border: '1px solid #CBD5E1', borderTop: '1.5px solid #33475B' }}>
                      {formatBDT(trainerTotals.totalIncentive)}
                    </td>
                    <td className="py-1.5 px-2 text-center tabular-nums" style={{ color: '#1E293B', border: '1px solid #CBD5E1', borderTop: '1.5px solid #33475B' }}>
                      {trainerTotals.totalFine > 0 ? `-${formatBDT(trainerTotals.totalFine)}` : '0'}
                    </td>
                    <td className="py-1.5 px-3 text-right tabular-nums whitespace-nowrap" style={{ color: '#111827', border: '1px solid #CBD5E1', borderTop: '1.5px solid #33475B' }}>
                      ৳ {formatBDT(trainerTotals.totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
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
          {/* Left: Monogram & Organization Name (Single clean line, no extra subtitle) */}
          <div className="flex items-center gap-3.5 min-w-0">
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
                    style={{ backgroundColor: '#0F2942', color: '#FFFFFF', border: '1px solid #475569' }}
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
                  processedLeaders.map((emp, index) => {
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
                          {emp.name}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center font-bold tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#0F2942', border: '1px solid #CBD5E1' }}
                        >
                          {emp.convert === '' ? 0 : emp.convert}
                        </td>
                        <td
                          className="py-2 px-3 text-right font-semibold tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#1E293B', border: '1px solid #CBD5E1' }}
                        >
                          {formatBDT(balance)}
                        </td>
                        <td
                          className="py-2 px-2 text-center tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#64748B', border: '1px solid #CBD5E1' }}
                        >
                          {emp.target === '' ? '—' : emp.target}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center tabular-nums font-semibold"
                          style={{
                            backgroundColor: rowBg,
                            color: bonusVal > 0 ? '#0F172A' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {bonusVal > 0 ? formatBDT(bonusVal) : 'NO'}
                        </td>
                        <td
                          className="py-2 px-3 text-right tabular-nums font-semibold"
                          style={{
                            backgroundColor: rowBg,
                            color: incentiveVal > 0 ? '#0F2942' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {incentiveVal === 0 ? '—' : formatBDT(incentiveVal)}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center tabular-nums font-bold"
                          style={{
                            backgroundColor: fineVal > 0 ? '#FEF2F2' : rowBg,
                            color: fineVal > 0 ? '#B91C1C' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {fineVal > 0 ? `-${formatBDT(fineVal)}` : '0'}
                        </td>
                        <td
                          className="py-2 px-4 text-right font-bold tabular-nums text-[12.5px] whitespace-nowrap"
                          style={{
                            backgroundColor: index % 2 === 0 ? '#F0FDF4' : '#ECFDF5',
                            color: '#14532D',
                            border: '1px solid #CBD5E1',
                            borderLeft: '1.5px solid #94A3B8',
                          }}
                        >
                          ৳ {formatBDT(totalAmount)}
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
                    style={{ backgroundColor: '#14532D', color: '#FFFFFF', border: '1px solid #475569' }}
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
                  processedTrainers.map((emp, index) => {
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
                          {emp.name}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center font-bold tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#14532D', border: '1px solid #CBD5E1' }}
                        >
                          {emp.convert === '' ? 0 : emp.convert}
                        </td>
                        <td
                          className="py-2 px-3 text-right font-semibold tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#1E293B', border: '1px solid #CBD5E1' }}
                        >
                          {formatBDT(balance)}
                        </td>
                        <td
                          className="py-2 px-2 text-center tabular-nums"
                          style={{ backgroundColor: rowBg, color: '#64748B', border: '1px solid #CBD5E1' }}
                        >
                          {emp.target === '' ? '—' : emp.target}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center tabular-nums font-semibold"
                          style={{
                            backgroundColor: rowBg,
                            color: bonusVal > 0 ? '#0F172A' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {bonusVal > 0 ? formatBDT(bonusVal) : 'NO'}
                        </td>
                        <td
                          className="py-2 px-3 text-right tabular-nums font-semibold"
                          style={{
                            backgroundColor: rowBg,
                            color: incentiveVal > 0 ? '#14532D' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {incentiveVal === 0 ? '—' : formatBDT(incentiveVal)}
                        </td>
                        <td
                          className="py-2 px-2.5 text-center tabular-nums font-bold"
                          style={{
                            backgroundColor: fineVal > 0 ? '#FEF2F2' : rowBg,
                            color: fineVal > 0 ? '#B91C1C' : '#94A3B8',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {fineVal > 0 ? `-${formatBDT(fineVal)}` : '0'}
                        </td>
                        <td
                          className="py-2 px-4 text-right font-bold tabular-nums text-[12.5px] whitespace-nowrap"
                          style={{
                            backgroundColor: index % 2 === 0 ? '#F0FDF4' : '#ECFDF5',
                            color: '#14532D',
                            border: '1px solid #CBD5E1',
                            borderLeft: '1.5px solid #94A3B8',
                          }}
                        >
                          ৳ {formatBDT(totalAmount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

              {processedTrainers.length > 0 && (
                <tfoot>
                  <tr className="text-xs font-bold" style={{ lineHeight: 1.4 }}>
                    <td
                      colSpan={2}
                      className="py-2.5 px-3 text-right uppercase whitespace-nowrap"
                      style={{
                        backgroundColor: '#E2E8F0',
                        color: '#0F172A',
                        border: '1px solid #94A3B8',
                        borderTop: '2px solid #14532D',
                        letterSpacing: '0.02em',
                      }}
                    >
                      Team Trainers Subtotal ({processedTrainers.length} Staff)
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-center tabular-nums"
                      style={{
                        backgroundColor: '#F1F5F9',
                        color: '#14532D',
                        border: '1px solid #94A3B8',
                        borderTop: '2px solid #14532D',
                      }}
                    >
                      {Number.isInteger(trainerTotals.totalConvert)
                        ? trainerTotals.totalConvert
                        : trainerTotals.totalConvert.toFixed(2).replace(/\.00$/, '')}
                    </td>
                    <td
                      className="py-2.5 px-3 text-right tabular-nums"
                      style={{
                        backgroundColor: '#F1F5F9',
                        color: '#0F172A',
                        border: '1px solid #94A3B8',
                        borderTop: '2px solid #14532D',
                      }}
                    >
                      {formatBDT(trainerTotals.totalBalance)}
                    </td>
                    <td
                      className="py-2.5 px-2 text-center"
                      style={{
                        backgroundColor: '#F1F5F9',
                        color: '#64748B',
                        border: '1px solid #94A3B8',
                        borderTop: '2px solid #14532D',
                      }}
                    >
                      —
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-center tabular-nums"
                      style={{
                        backgroundColor: '#F1F5F9',
                        color: '#0F172A',
                        border: '1px solid #94A3B8',
                        borderTop: '2px solid #14532D',
                      }}
                    >
                      {formatBDT(trainerTotals.totalBonus)}
                    </td>
                    <td
                      className="py-2.5 px-3 text-right tabular-nums"
                      style={{
                        backgroundColor: '#F1F5F9',
                        color: '#14532D',
                        border: '1px solid #94A3B8',
                        borderTop: '2px solid #14532D',
                      }}
                    >
                      {formatBDT(trainerTotals.totalIncentive)}
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-center tabular-nums"
                      style={{
                        backgroundColor: '#F1F5F9',
                        color: trainerTotals.totalFine > 0 ? '#B91C1C' : '#64748B',
                        border: '1px solid #94A3B8',
                        borderTop: '2px solid #14532D',
                      }}
                    >
                      {trainerTotals.totalFine > 0 ? `-${formatBDT(trainerTotals.totalFine)}` : '0'}
                    </td>
                    <td
                      className="py-2.5 px-4 text-right tabular-nums text-[13px] whitespace-nowrap"
                      style={{
                        backgroundColor: '#DCFCE7',
                        color: '#14532D',
                        border: '1px solid #94A3B8',
                        borderTop: '2px solid #14532D',
                        borderLeft: '1.5px solid #64748B',
                      }}
                    >
                      ৳ {formatBDT(trainerTotals.totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {/* Combined Grand Net Payroll Summary Bar */}
      {sectionFilter === 'all' && (processedLeaders.length > 0 || processedTrainers.length > 0) && (
        <div
          className="mb-3 px-5 py-3.5 flex flex-row items-center justify-between gap-4"
          style={{
            backgroundColor: '#0F2942',
            color: '#FFFFFF',
            border: '1.5px solid #0F2942',
            lineHeight: 1.4,
          }}
        >
          <span className="text-xs font-bold uppercase whitespace-nowrap" style={{ letterSpacing: '0.03em' }}>
            Grand Net Payroll Payable ({processedLeaders.length + processedTrainers.length} Staff · Leaders + Trainers)
          </span>
          <span className="text-lg font-bold tabular-nums whitespace-nowrap">
            ৳ {formatBDT(leaderTotals.totalAmount + trainerTotals.totalAmount)}
          </span>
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
