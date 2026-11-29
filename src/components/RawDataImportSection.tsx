import React, { useState } from 'react';
import { Employee } from '../types/salary';
import { parseRawPortalData, ParseResult } from '../utils/rawParser';
import {
  FileText,
  ArrowDownCircle,
  PlusCircle,
  Trash2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface RawDataImportSectionProps {
  onImportTeamLeaders: (newEmployees: Employee[], mode: 'replace' | 'append') => void;
  onImportTeamTrainers: (newEmployees: Employee[], mode: 'replace' | 'append') => void;
}

const SAMPLE_RAW_DATA = `	Shimu Akter	shimuakter121@gmail.com	-01980217934	0.00	Debit
Credit	
Active
  
2	Tasfiha Riya	tasfihariya211@gmail.com	01709455654	1860.00	Debit
Credit	
Active
  
3	Dolna Sharma	dolnashil2121@gmail.com	01759156167	1130.00	Debit
Credit	
Active
  
4	Md Shomik	shomikulamin1122@gmail.com	01898220171	1920.00	Debit
Credit	
Active
  
5	Rafi Ahmed	rafiahmed233@gmail.com	-01978740789	1020.00	Debit
Credit	
Active`;

export const RawDataImportSection: React.FC<RawDataImportSectionProps> = ({
  onImportTeamLeaders,
  onImportTeamTrainers,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [mobileRoleTab, setMobileRoleTab] = useState<'leader' | 'trainer'>('leader');

  const [leaderRawText, setLeaderRawText] = useState('');
  const [leaderResult, setLeaderResult] = useState<ParseResult | null>(null);
  const [showLeaderPreview, setShowLeaderPreview] = useState(false);

  const [trainerRawText, setTrainerRawText] = useState('');
  const [trainerResult, setTrainerResult] = useState<ParseResult | null>(null);
  const [showTrainerPreview, setShowTrainerPreview] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleLeaderTextChange = (text: string) => {
    setLeaderRawText(text);
    if (!text.trim()) {
      setLeaderResult(null);
      return;
    }
    setLeaderResult(parseRawPortalData(text, 'leader', 60));
  };

  const handleTrainerTextChange = (text: string) => {
    setTrainerRawText(text);
    if (!text.trim()) {
      setTrainerResult(null);
      return;
    }
    setTrainerResult(parseRawPortalData(text, 'trainer', 50));
  };

  const handleApplyLeader = (mode: 'replace' | 'append') => {
    if (!leaderResult || leaderResult.validCount === 0) {
      triggerToast('কোনো বৈধ ডাটা পাওয়া যায়নি!');
      return;
    }
    onImportTeamLeaders(leaderResult.activeEmployees, mode);
    triggerToast(
      `টিম লিডার টেবিলে ${leaderResult.validCount} জনের ডাটা ${
        mode === 'replace' ? 'সেট' : 'যুক্ত'
      } হয়েছে (০ ব্যালেন্স বাদ)।`
    );
  };

  const handleApplyTrainer = (mode: 'replace' | 'append') => {
    if (!trainerResult || trainerResult.validCount === 0) {
      triggerToast('কোনো বৈধ ডাটা পাওয়া যায়নি!');
      return;
    }
    onImportTeamTrainers(trainerResult.activeEmployees, mode);
    triggerToast(
      `টিম ট্রেইনার টেবিলে ${trainerResult.validCount} জনের ডাটা ${
        mode === 'replace' ? 'সেট' : 'যুক্ত'
      } হয়েছে (০ ব্যালেন্স বাদ)।`
    );
  };

  return (
    <section className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
      {/* Header bar */}
      <div className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F8FAFC]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0F2942] text-white flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Quick Portal Paste &amp; Auto-Convert (র-ডাটা পেস্ট)
            </h2>
            <p className="text-xs text-slate-500">
              পোর্টাল থেকে কপি করা তালিকা পেস্ট করলে অটো কনভার্ট হিসাব হবে এবং ০.০০ ব্যালেন্স বাদ যাবে
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {toast && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
              <CheckCircle2 className="w-4 h-4" />
              <span>{toast}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="cursor-pointer min-h-[40px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                <span>Hide Paste Box</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                <span>Open Paste Box</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Mobile Role Segmented Switcher */}
          <div className="lg:hidden grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setMobileRoleTab('leader')}
              className={`cursor-pointer min-h-[40px] rounded-md text-xs font-semibold transition-colors ${
                mobileRoleTab === 'leader'
                  ? 'bg-[#0F2942] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Team Leader (÷ 60)
            </button>
            <button
              type="button"
              onClick={() => setMobileRoleTab('trainer')}
              className={`cursor-pointer min-h-[40px] rounded-md text-xs font-semibold transition-colors ${
                mobileRoleTab === 'trainer'
                  ? 'bg-[#14532D] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Team Trainer (÷ 50)
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* BOX 1: TEAM LEADER RAW INPUT */}
            <div className={`${mobileRoleTab === 'leader' ? 'flex' : 'hidden lg:flex'} flex-col justify-between p-4 rounded-lg border border-slate-200 bg-[#FAFBFC]`}>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold text-sm text-[#0F2942]">
                      1. Team Leader Raw Data
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Rate: Balance ÷ 60 = Convert
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLeaderTextChange(SAMPLE_RAW_DATA)}
                    className="cursor-pointer text-xs font-semibold text-[#0F2942] hover:underline"
                  >
                    Try Sample
                  </button>
                </div>

                <textarea
                  rows={5}
                  value={leaderRawText}
                  onChange={(e) => handleLeaderTextChange(e.target.value)}
                  placeholder="টিম লিডারদের পোর্টাল কপি ডাটা এখানে পেস্ট করুন..."
                  className="w-full p-3 text-xs font-mono rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F2942] focus:border-[#0F2942] resize-y"
                />

                {leaderResult && (
                  <div className="mt-3 p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-3 text-slate-600 tabular-nums">
                        <span>Detected: <strong className="text-slate-900">{leaderResult.parsedItems.length}</strong></span>
                        <span>·</span>
                        <span className="text-[#14532D] font-semibold">Active: {leaderResult.validCount}</span>
                        {leaderResult.zeroCount > 0 && (
                          <>
                            <span>·</span>
                            <span className="text-rose-700 font-semibold">Skipped 0: {leaderResult.zeroCount}</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowLeaderPreview(!showLeaderPreview)}
                        className="cursor-pointer text-xs font-semibold text-[#0F2942] hover:underline"
                      >
                        {showLeaderPreview ? 'Hide List' : 'Preview List'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-100 tabular-nums">
                      <span>Total Converts: <strong className="text-slate-900 font-mono">{leaderResult.totalConvert}</strong></span>
                      <span>Total Balance: <strong className="text-[#0F2942] font-mono">৳{leaderResult.totalBalance.toLocaleString()}</strong></span>
                    </div>

                    {showLeaderPreview && (
                      <div className="max-h-40 overflow-y-auto mt-2 border-t border-slate-200 pt-2">
                        <table className="w-full text-[11px] font-mono">
                          <thead>
                            <tr className="text-slate-500 text-left border-b border-slate-200">
                              <th className="py-1">Name</th>
                              <th className="py-1 text-right">Balance</th>
                              <th className="py-1 text-right">Conv</th>
                              <th className="py-1 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {leaderResult.parsedItems.map((item, idx) => (
                              <tr key={idx} className={item.isZero ? 'text-rose-600 line-through' : 'text-slate-800'}>
                                <td className="py-1 font-sans font-semibold">{item.name}</td>
                                <td className="py-1 text-right">{item.balance}</td>
                                <td className="py-1 text-right font-bold">{item.convert}</td>
                                <td className="py-1 text-right font-sans">{item.isZero ? 'Skip' : 'Add'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleApplyLeader('replace')}
                    disabled={!leaderResult || leaderResult.validCount === 0}
                    className="cursor-pointer min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F2942] hover:bg-[#173A5C] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs transition-colors"
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    <span>Set Leaders (Replace)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyLeader('append')}
                    disabled={!leaderResult || leaderResult.validCount === 0}
                    className="cursor-pointer min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 border border-slate-300 font-semibold text-xs transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Append</span>
                  </button>
                </div>
                {leaderRawText && (
                  <button
                    type="button"
                    onClick={() => {
                      setLeaderRawText('');
                      setLeaderResult(null);
                    }}
                    className="cursor-pointer min-h-[40px] px-2.5 text-slate-500 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* BOX 2: TEAM TRAINER RAW INPUT */}
            <div className={`${mobileRoleTab === 'trainer' ? 'flex' : 'hidden lg:flex'} flex-col justify-between p-4 rounded-lg border border-slate-200 bg-[#FAFBFC]`}>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold text-sm text-[#14532D]">
                      2. Team Trainer Raw Data
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Rate: Balance ÷ 50 = Convert
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTrainerTextChange(SAMPLE_RAW_DATA)}
                    className="cursor-pointer text-xs font-semibold text-[#14532D] hover:underline"
                  >
                    Try Sample
                  </button>
                </div>

                <textarea
                  rows={5}
                  value={trainerRawText}
                  onChange={(e) => handleTrainerTextChange(e.target.value)}
                  placeholder="টিম ট্রেইনারদের পোর্টাল কপি ডাটা এখানে পেস্ট করুন..."
                  className="w-full p-3 text-xs font-mono rounded-lg bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:border-[#14532D] resize-y"
                />

                {trainerResult && (
                  <div className="mt-3 p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-3 text-slate-600 tabular-nums">
                        <span>Detected: <strong className="text-slate-900">{trainerResult.parsedItems.length}</strong></span>
                        <span>·</span>
                        <span className="text-[#14532D] font-semibold">Active: {trainerResult.validCount}</span>
                        {trainerResult.zeroCount > 0 && (
                          <>
                            <span>·</span>
                            <span className="text-rose-700 font-semibold">Skipped 0: {trainerResult.zeroCount}</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowTrainerPreview(!showTrainerPreview)}
                        className="cursor-pointer text-xs font-semibold text-[#14532D] hover:underline"
                      >
                        {showTrainerPreview ? 'Hide List' : 'Preview List'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-100 tabular-nums">
                      <span>Total Converts: <strong className="text-slate-900 font-mono">{trainerResult.totalConvert}</strong></span>
                      <span>Total Balance: <strong className="text-[#14532D] font-mono">৳{trainerResult.totalBalance.toLocaleString()}</strong></span>
                    </div>

                    {showTrainerPreview && (
                      <div className="max-h-40 overflow-y-auto mt-2 border-t border-slate-200 pt-2">
                        <table className="w-full text-[11px] font-mono">
                          <thead>
                            <tr className="text-slate-500 text-left border-b border-slate-200">
                              <th className="py-1">Name</th>
                              <th className="py-1 text-right">Balance</th>
                              <th className="py-1 text-right">Conv</th>
                              <th className="py-1 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {trainerResult.parsedItems.map((item, idx) => (
                              <tr key={idx} className={item.isZero ? 'text-rose-600 line-through' : 'text-slate-800'}>
                                <td className="py-1 font-sans font-semibold">{item.name}</td>
                                <td className="py-1 text-right">{item.balance}</td>
                                <td className="py-1 text-right font-bold">{item.convert}</td>
                                <td className="py-1 text-right font-sans">{item.isZero ? 'Skip' : 'Add'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleApplyTrainer('replace')}
                    disabled={!trainerResult || trainerResult.validCount === 0}
                    className="cursor-pointer min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs transition-colors"
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    <span>Set Trainers (Replace)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyTrainer('append')}
                    disabled={!trainerResult || trainerResult.validCount === 0}
                    className="cursor-pointer min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 border border-slate-300 font-semibold text-xs transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Append</span>
                  </button>
                </div>
                {trainerRawText && (
                  <button
                    type="button"
                    onClick={() => {
                      setTrainerRawText('');
                      setTrainerResult(null);
                    }}
                    className="cursor-pointer min-h-[40px] px-2.5 text-slate-500 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
