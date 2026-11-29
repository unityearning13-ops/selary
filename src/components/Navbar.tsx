import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Printer,
  Settings,
  Eye,
  Edit3,
  Layers,
  Loader2,
  Trophy,
  ChevronDown,
  Download,
  Users,
  UserCheck,
  GraduationCap,
  X,
} from 'lucide-react';

export type ViewMode = 'both' | 'editor' | 'preview' | 'ranking';

interface NavbarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onDownloadPDF: () => void;
  onDownloadImage: () => void;
  onDownloadSalarySheet: (
    target: 'all' | 'leaders' | 'trainers',
    format: 'pdf' | 'image',
    styleVariant?: 'official' | 'compact'
  ) => void;
  onDownloadCSV: (target: 'all' | 'leaders' | 'trainers') => void;
  salarySheetStyle: 'official' | 'compact';
  onSalarySheetStyleChange: (style: 'official' | 'compact') => void;
  onPrint: () => void;
  onOpenSettings: () => void;
  leaderCount: number;
  trainerCount: number;
  isDownloadingPDF: boolean;
  isDownloadingImage: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  onViewModeChange,
  onDownloadPDF,
  onDownloadImage,
  onDownloadSalarySheet,
  onDownloadCSV,
  salarySheetStyle,
  onSalarySheetStyleChange,
  onPrint,
  onOpenSettings,
  leaderCount,
  trainerCount,
  isDownloadingPDF,
  isDownloadingImage,
}) => {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isBusy = isDownloadingPDF || isDownloadingImage;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsDownloadOpen(false);
      }
    };
    if (isDownloadOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDownloadOpen]);

  const handleSalaryExport = (target: 'all' | 'leaders' | 'trainers', format: 'pdf' | 'image') => {
    setIsDownloadOpen(false);
    onDownloadSalarySheet(target, format, salarySheetStyle);
  };

  const handleCsvExport = (target: 'all' | 'leaders' | 'trainers') => {
    setIsDownloadOpen(false);
    onDownloadCSV(target);
  };

  return (
    <>
      {/* Top Bar: Clean 3-Zone Formal Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onViewModeChange('preview')}
            className="cursor-pointer text-left font-bold tracking-tight text-slate-950 text-base sm:text-lg whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942] rounded"
          >
            UNITY EARNING
          </button>

          {/* Zone 2: Clean Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 h-full">
            <button
              type="button"
              onClick={() => onViewModeChange('preview')}
              className={`cursor-pointer h-full inline-flex items-center gap-1.5 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                viewMode === 'preview'
                  ? 'border-[#0F2942] text-[#0F2942] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-950 font-medium'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Salary Sheet</span>
            </button>

            <button
              type="button"
              onClick={() => onViewModeChange('editor')}
              className={`cursor-pointer h-full inline-flex items-center gap-1.5 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                viewMode === 'editor'
                  ? 'border-[#0F2942] text-[#0F2942] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-950 font-medium'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>Editor</span>
            </button>

            <button
              type="button"
              onClick={() => onViewModeChange('both')}
              className={`cursor-pointer hidden lg:inline-flex h-full items-center gap-1.5 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                viewMode === 'both'
                  ? 'border-[#0F2942] text-[#0F2942] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-950 font-medium'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Split View</span>
            </button>

            <button
              type="button"
              onClick={() => onViewModeChange('ranking')}
              className={`cursor-pointer h-full inline-flex items-center gap-1.5 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                viewMode === 'ranking'
                  ? 'border-[#0F2942] text-[#0F2942] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-950 font-medium'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>Ranking</span>
            </button>
          </nav>

          {/* Zone 3: Primary Unified Top Download Action */}
          <div className="relative flex items-center gap-2 shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsDownloadOpen((prev) => !prev)}
              disabled={isBusy}
              className="cursor-pointer inline-flex items-center gap-2 px-3.5 sm:px-4 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold bg-[#0F2942] hover:bg-[#173A5C] active:bg-[#0B1E30] text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F2942]"
            >
              {isBusy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Preparing...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${isDownloadOpen ? 'rotate-180' : ''}`} />
                </>
              )}
            </button>

            {/* Clean Organized Download Popover: Separate (TL / TT) & Combined (Both) */}
            {isDownloadOpen && (
              <div className="absolute right-0 top-full mt-2 w-[min(340px,calc(100vw-1.5rem))] bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-50 text-slate-900">
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">
                      Download Options (ডাউনলোড)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      আলাদা বা একসাথে PDF ও ইমেজ ডাউনলোড করুন
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDownloadOpen(false)}
                    className="cursor-pointer p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    aria-label="Close download menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Design Format Selector: Official Excel vs Compact Clean Table (Applies to Sheet & Ranking) */}
                <div className="mb-3">
                  <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                    Design Format (ডিজাইন ফরম্যাট)
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => onSalarySheetStyleChange('official')}
                      className={`cursor-pointer py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors ${
                        salarySheetStyle === 'official'
                          ? 'bg-[#0F2942] text-white'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      Official Style
                    </button>
                    <button
                      type="button"
                      onClick={() => onSalarySheetStyleChange('compact')}
                      className={`cursor-pointer py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors ${
                        salarySheetStyle === 'compact'
                          ? 'bg-[#33475B] text-white'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      Compact (সাদা-স্লেট)
                    </button>
                  </div>
                </div>

                {/* Contextual Ranking Export if currently on Ranking view */}
                {viewMode === 'ranking' && (
                  <div className="mb-3 pb-3 border-b border-slate-100">
                    <div className="text-[11px] font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-600" />
                      <span>Active Ranking Poster</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsDownloadOpen(false);
                          onDownloadPDF();
                        }}
                        className="cursor-pointer min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-rose-700" />
                        <span>Ranking PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsDownloadOpen(false);
                          onDownloadImage();
                        }}
                        className="cursor-pointer min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Ranking Image</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {/* 1. Combined Both Together */}
                  <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-[#0F2942] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#0F2942]" />
                        <span>উভয় একসাথে (Combined)</span>
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {leaderCount + trainerCount} staff
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSalaryExport('all', 'pdf')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-[#0F2942] hover:bg-[#173A5C] text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSalaryExport('all', 'image')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCsvExport('all')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#33475B]" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* 2. Team Leaders Only */}
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#1E40AF]" />
                        <span>শুধু টিম লিডার (Leaders)</span>
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {leaderCount} staff
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSalaryExport('leaders', 'pdf')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSalaryExport('leaders', 'image')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-[#1E40AF]" />
                        <span>Image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCsvExport('leaders')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#33475B]" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* 3. Team Trainers Only */}
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-[#14532D]" />
                        <span>শুধু টিম ট্রেইনার (Trainers)</span>
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {trainerCount} staff
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSalaryExport('trainers', 'pdf')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSalaryExport('trainers', 'image')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-[#14532D]" />
                        <span>Image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCsvExport('trainers')}
                        className="cursor-pointer min-h-[36px] px-2 py-1.5 rounded-md bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#33475B]" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Print Action */}
                <button
                  type="button"
                  onClick={() => {
                    setIsDownloadOpen(false);
                    onPrint();
                  }}
                  className="cursor-pointer mt-2.5 w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Thumb-Zone Tab Bar (Strictly <= 56px + safe area) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe no-print"
      >
        <div className="grid grid-cols-4 h-14">
          <button
            type="button"
            onClick={() => onViewModeChange('preview')}
            className={`cursor-pointer flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
              viewMode === 'preview' ? 'text-[#0F2942] font-bold' : 'text-slate-500 font-medium'
            }`}
          >
            <Eye className="w-5 h-5" />
            <span className="text-[10px] leading-none">Sheet</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('editor')}
            className={`cursor-pointer flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
              viewMode === 'editor' ? 'text-[#0F2942] font-bold' : 'text-slate-500 font-medium'
            }`}
          >
            <Edit3 className="w-5 h-5" />
            <span className="text-[10px] leading-none">Editor</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('ranking')}
            className={`cursor-pointer flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
              viewMode === 'ranking' ? 'text-[#0F2942] font-bold' : 'text-slate-500 font-medium'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] leading-none">Ranking</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="cursor-pointer flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-slate-500 hover:text-slate-900 font-medium transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] leading-none">Settings</span>
          </button>
        </div>
      </nav>
    </>
  );
};
