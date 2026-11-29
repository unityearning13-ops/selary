import React from 'react';
import { SectionTotals } from '../types/salary';
import { formatBDT } from '../utils/calculations';

interface StatsOverviewProps {
  leaderTotals: SectionTotals;
  trainerTotals: SectionTotals;
  leaderCount: number;
  trainerCount: number;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  leaderTotals,
  trainerTotals,
  leaderCount,
  trainerCount,
}) => {
  const totalEmployees = leaderCount + trainerCount;
  const grandTotalPayout = leaderTotals.totalAmount + trainerTotals.totalAmount;
  const grandTotalConverts = leaderTotals.totalConvert + trainerTotals.totalConvert;
  const grandTotalFine = leaderTotals.totalFine + trainerTotals.totalFine;

  return (
    <section
      aria-label="Payroll Summary"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-5 no-print"
    >
      <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* 1. Net Payroll Budget */}
        <div className="col-span-2 lg:col-span-1 bg-[#0F2942] text-white p-4 flex flex-col justify-between">
          <div className="text-[11px] font-medium text-slate-300 tracking-wide">
            Net Payroll Budget
          </div>
          <div className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums font-mono text-white">
            ৳ {formatBDT(grandTotalPayout)}
          </div>
          <div className="mt-1 text-[11px] text-slate-300 tabular-nums">
            {totalEmployees} active staff · BDT
          </div>
        </div>

        {/* 2. Team Leaders Subtotal */}
        <div className="p-3.5 sm:p-4 border-r border-slate-200 lg:border-r-0 flex flex-col justify-between">
          <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-2">
            <span>Team Leaders</span>
            <span className="font-mono tabular-nums text-slate-600">{leaderCount}</span>
          </div>
          <div className="mt-1.5 text-lg sm:text-xl font-bold text-slate-900 tabular-nums font-mono">
            ৳ {formatBDT(leaderTotals.totalAmount)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            60 BDT / convert
          </div>
        </div>

        {/* 3. Team Trainers Subtotal */}
        <div className="p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between gap-2">
            <span>Team Trainers</span>
            <span className="font-mono tabular-nums text-slate-600">{trainerCount}</span>
          </div>
          <div className="mt-1.5 text-lg sm:text-xl font-bold text-[#14532D] tabular-nums font-mono">
            ৳ {formatBDT(trainerTotals.totalAmount)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            50 BDT / convert
          </div>
        </div>

        {/* 4. Total Conversions */}
        <div className="p-3.5 sm:p-4 border-r border-slate-200 lg:border-r-0 flex flex-col justify-between">
          <div className="text-[11px] font-medium text-slate-500">
            Total Converts
          </div>
          <div className="mt-1.5 text-lg sm:text-xl font-bold text-slate-900 tabular-nums font-mono">
            {Number.isInteger(grandTotalConverts)
              ? grandTotalConverts
              : grandTotalConverts.toFixed(2).replace(/\.00$/, '')}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
            Leaders &amp; Trainers
          </div>
        </div>

        {/* 5. Penalties / Fine */}
        <div className="p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="text-[11px] font-medium text-slate-500">
            Total Deductions
          </div>
          <div className={`mt-1.5 text-lg sm:text-xl font-bold tabular-nums font-mono ${grandTotalFine > 0 ? 'text-rose-700' : 'text-slate-900'}`}>
            {grandTotalFine > 0 ? `-৳ ${formatBDT(grandTotalFine)}` : '৳ 0'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Fine deducted
          </div>
        </div>
      </div>
    </section>
  );
};
