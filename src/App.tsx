import React, { useState, useEffect, useRef } from 'react';
import { Employee, SalarySheetMetadata } from './types/salary';
import {
  INITIAL_TEAM_LEADERS,
  INITIAL_TEAM_TRAINERS,
  INITIAL_METADATA,
} from './data/initialData';
import {
  RATE_TEAM_LEADER,
  RATE_TEAM_TRAINER,
  calculateSectionTotals,
  getEmployeeBalance,
} from './utils/calculations';
import {
  downloadSalarySheetImage,
  downloadSalarySheetPDF,
  downloadSalarySheetCSV,
  downloadRankingPosterImage,
  downloadRankingPosterPDF,
  printSalarySheet,
} from './utils/exportUtils';
import { Navbar, ViewMode } from './components/Navbar';
import { StatsOverview } from './components/StatsOverview';
import { OfficialSalaryDocument } from './components/OfficialSalaryDocument';
import { AdminTableEditor } from './components/AdminTableEditor';
import { DocumentSettingsModal } from './components/DocumentSettingsModal';
import { ReferenceViewerModal } from './components/ReferenceViewerModal';
import { ClearAllModal } from './components/ClearAllModal';
import { RawDataImportSection } from './components/RawDataImportSection';
import { RankingSection } from './components/RankingSection';
import {
  Eye,
  Edit3,
  CheckCircle2,
  Info,
  Settings,
  Trash2,
  Maximize2,
  ZoomIn,
  ZoomOut,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Users,
  UserCheck,
  GraduationCap,
} from 'lucide-react';

export default function App() {
  // 1. Data State with LocalStorage Persistence
  const [teamLeaders, setTeamLeaders] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem('uep_salary_team_leaders');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TEAM_LEADERS;
  });

  const [teamTrainers, setTeamTrainers] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem('uep_salary_team_trainers');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_TEAM_TRAINERS;
  });

  const [metadata, setMetadata] = useState<SalarySheetMetadata>(() => {
    try {
      const saved = localStorage.getItem('uep_salary_metadata');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.companyName === 'UNITY EARNING PLATFORM' || !parsed.companyName) {
          parsed.companyName = 'UNITY EARNING E-LEARNING PLATFORM';
        }
        return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_METADATA;
  });

  // 2. View & Responsive Scaling State
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [previewZoomMode, setPreviewZoomMode] = useState<'fit' | 'manual'>('fit');
  const [manualPreviewScale, setManualPreviewScale] = useState<number>(100);
  const [fitScale, setFitScale] = useState<number>(1);
  const [docNaturalHeight, setDocNaturalHeight] = useState<number>(1200);

  const previewContainerRef = useRef<HTMLDivElement>(null);
  const docMeasureRef = useRef<HTMLDivElement>(null);

  const [editorScale, setEditorScale] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('uep_editor_scale');
      return saved ? Math.min(120, Math.max(60, Number(saved))) : 100;
    } catch {
      return 100;
    }
  });

  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);
  const [isDownloadingImage, setIsDownloadingImage] = useState(false);
  const [salaryPreviewFilter, setSalaryPreviewFilter] = useState<'all' | 'leaders' | 'trainers'>('all');
  const [salarySheetStyle, setSalarySheetStyle] = useState<'official' | 'compact'>('official');
  const [isSheetInlineEditable, setIsSheetInlineEditable] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isAllClearOpen, setIsAllClearOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 3. System Date & Time
  const [currentDateTime, setCurrentDateTime] = useState({
    date: new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }),
    time: new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }),
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentDateTime({
        date: now.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        }),
        time: now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }),
      });
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Measure preview viewport to fit 1080px OfficialSalaryDocument cleanly on phones & laptops
  useEffect(() => {
    const updatePreviewDimensions = () => {
      const container = previewContainerRef.current;
      const docEl = docMeasureRef.current;
      if (container) {
        const availableWidth = Math.max(280, container.clientWidth);
        const computed = Math.min(1, availableWidth / 1080);
        setFitScale(computed);
      }
      if (docEl) {
        setDocNaturalHeight(docEl.offsetHeight || 1200);
      }
    };

    updatePreviewDimensions();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updatePreviewDimensions)
        : null;
    if (ro && previewContainerRef.current) ro.observe(previewContainerRef.current);
    if (ro && docMeasureRef.current) ro.observe(docMeasureRef.current);
    window.addEventListener('resize', updatePreviewDimensions);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updatePreviewDimensions);
    };
  }, [viewMode, salaryPreviewFilter, salarySheetStyle, teamLeaders, teamTrainers, metadata]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('uep_salary_team_leaders', JSON.stringify(teamLeaders));
    } catch (e) {
      console.error(e);
    }
  }, [teamLeaders]);

  useEffect(() => {
    try {
      localStorage.setItem('uep_salary_team_trainers', JSON.stringify(teamTrainers));
    } catch (e) {
      console.error(e);
    }
  }, [teamTrainers]);

  useEffect(() => {
    try {
      localStorage.setItem('uep_salary_metadata', JSON.stringify(metadata));
    } catch (e) {
      console.error(e);
    }
  }, [metadata]);

  useEffect(() => {
    try {
      localStorage.setItem('uep_editor_scale', String(editorScale));
    } catch (e) {
      console.error(e);
    }
  }, [editorScale]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleFitEditorToScreen = () => {
    const containerWidth = typeof window !== 'undefined' ? window.innerWidth - 64 : 1050;
    const optimalScale = Math.min(100, Math.max(60, Math.floor((containerWidth / 1060) * 100)));
    setEditorScale(optimalScale);
    showToast(`স্ক্রিন অনুযায়ী ${optimalScale}% এ ফিট করা হয়েছে`);
  };

  const handleImportTeamLeaders = (newEmployees: Employee[], mode: 'replace' | 'append') => {
    if (mode === 'replace') {
      setTeamLeaders(newEmployees);
      showToast(`টিম লিডার তালিকায় ${newEmployees.length} জন নতুনভাবে সেট হয়েছে!`);
    } else {
      setTeamLeaders((prev) => [...prev, ...newEmployees]);
      showToast(`টিম লিডার তালিকায় আরও ${newEmployees.length} জন যুক্ত হয়েছে!`);
    }
  };

  const handleImportTeamTrainers = (newEmployees: Employee[], mode: 'replace' | 'append') => {
    if (mode === 'replace') {
      setTeamTrainers(newEmployees);
      showToast(`টিম ট্রেইনার তালিকায় ${newEmployees.length} জন নতুনভাবে সেট হয়েছে!`);
    } else {
      setTeamTrainers((prev) => [...prev, ...newEmployees]);
      showToast(`টিম ট্রেইনার তালিকায় আরও ${newEmployees.length} জন যুক্ত হয়েছে!`);
    }
  };

  // 4. Download Handlers
  const handleDownloadSalarySheet = async (
    target: 'all' | 'leaders' | 'trainers' = salaryPreviewFilter,
    format: 'pdf' | 'image',
    styleVariant: 'official' | 'compact' = salarySheetStyle
  ) => {
    try {
      if (format === 'pdf') setIsDownloadingPDF(true);
      else setIsDownloadingImage(true);

      const prefix =
        styleVariant === 'compact'
          ? 'salary-sheet-document-export-compact'
          : 'salary-sheet-document-export';

      const elementId =
        target === 'leaders'
          ? `${prefix}-leaders`
          : target === 'trainers'
          ? `${prefix}-trainers`
          : `${prefix}-all`;

      const label =
        target === 'leaders'
          ? 'টিম লিডার'
          : target === 'trainers'
          ? 'টিম ট্রেইনার'
          : 'উভয় একসাথে (সম্পূর্ণ)';

      const styleLabel = styleVariant === 'compact' ? 'Compact ' : '';
      showToast(`${label} ${styleLabel}স্যালারি শিট ${format === 'pdf' ? 'PDF' : 'ইমেজ'} তৈরি হচ্ছে...`);
      const cleanPeriod = metadata.periodMonth.replace(/\s+/g, '_');
      const styleSuffix = styleVariant === 'compact' ? '_COMPACT' : '';
      const filename = `Unity_Earning_Salary_Sheet_${target.toUpperCase()}${styleSuffix}_${cleanPeriod}`;

      if (format === 'pdf') {
        await downloadSalarySheetPDF(elementId, `${filename}.pdf`);
      } else {
        await downloadSalarySheetImage(elementId, `${filename}.png`);
      }

      showToast(`${label} স্যালারি শিট (${format === 'pdf' ? 'PDF' : 'PNG'}) সফলভাবে ডাউনলোড হয়েছে!`);
    } catch (err) {
      console.error('Salary Sheet Download Error:', err);
      showToast('ডাউনলোডে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setIsDownloadingPDF(false);
      setIsDownloadingImage(false);
    }
  };

  const handleDownloadCSV = (target: 'all' | 'leaders' | 'trainers' = salaryPreviewFilter) => {
    try {
      const cleanPeriod = metadata.periodMonth.replace(/\s+/g, '_');
      const filename = `Unity_Earning_Salary_Sheet_${target.toUpperCase()}_${cleanPeriod}.csv`;
      downloadSalarySheetCSV(teamLeaders, teamTrainers, target, metadata.periodMonth, filename);
      const label =
        target === 'leaders'
          ? 'টিম লিডার'
          : target === 'trainers'
          ? 'টিম ট্রেইনার'
          : 'উভয় একসাথে';
      showToast(`${label} স্যালারি শিট CSV ফরম্যাটে ডাউনলোড হয়েছে!`);
    } catch (err) {
      console.error('CSV Export Error:', err);
      showToast('CSV ডাউনলোডে সমস্যা হয়েছে।');
    }
  };

  const handleDownloadPDF = async () => {
    if (viewMode === 'ranking') {
      try {
        setIsDownloadingPDF(true);
        showToast('Generating official ranking poster PDF...');
        await downloadRankingPosterPDF(
          'ranking-poster-export',
          `Unity_Earning_Ranking_Leaderboard_${new Date().toISOString().slice(0, 10)}.pdf`
        );
        showToast('Ranking PDF downloaded successfully!');
      } catch (err) {
        console.error('PDF Generation Error:', err);
        showToast('Failed to generate PDF. Please try again.');
      } finally {
        setIsDownloadingPDF(false);
      }
    } else {
      await handleDownloadSalarySheet(salaryPreviewFilter, 'pdf');
    }
  };

  const handleDownloadImage = async () => {
    if (viewMode === 'ranking') {
      try {
        setIsDownloadingImage(true);
        showToast('Capturing high-resolution ranking poster image...');
        await downloadRankingPosterImage(
          'ranking-poster-export',
          `Unity_Earning_Ranking_Leaderboard_${new Date().toISOString().slice(0, 10)}.png`
        );
        showToast('Ranking poster image downloaded successfully!');
      } catch (err) {
        console.error('Image Generation Error:', err);
        showToast('Failed to generate image. Please try again.');
      } finally {
        setIsDownloadingImage(false);
      }
    } else {
      await handleDownloadSalarySheet(salaryPreviewFilter, 'image');
    }
  };

  const handlePrint = () => {
    printSalarySheet();
  };

  const handleResetAllData = () => {
    setTeamLeaders(INITIAL_TEAM_LEADERS);
    setTeamTrainers(INITIAL_TEAM_TRAINERS);
    setMetadata(INITIAL_METADATA);
    localStorage.removeItem('uep_salary_team_leaders');
    localStorage.removeItem('uep_salary_team_trainers');
    localStorage.removeItem('uep_salary_metadata');
    showToast('Reset to original reference data from uploaded sheet');
  };

  const handleConfirmAllClear = () => {
    const blankLeader: Employee = {
      id: `leader-${Date.now()}-1`,
      name: '',
      convert: '',
      balance: '',
      target: '',
      bonus: '',
      incentive: '',
      fine: '',
      isBalanceOverridden: false,
    };
    const blankTrainer: Employee = {
      id: `trainer-${Date.now()}-1`,
      name: '',
      convert: '',
      balance: '',
      target: '',
      bonus: '',
      incentive: '',
      fine: '',
      isBalanceOverridden: false,
    };
    setTeamLeaders([blankLeader]);
    setTeamTrainers([blankTrainer]);
    localStorage.setItem('uep_salary_team_leaders', JSON.stringify([blankLeader]));
    localStorage.setItem('uep_salary_team_trainers', JSON.stringify([blankTrainer]));
    setViewMode('editor');
    showToast('All cleared! Ready for new payroll data.');
  };

  // Active section counts & totals (0-balance records excluded from Salary Sheet & KPI summary)
  const activeLeadersForStats = teamLeaders.filter(
    (emp) => getEmployeeBalance(emp, RATE_TEAM_LEADER) > 0
  );
  const activeTrainersForStats = teamTrainers.filter(
    (emp) => getEmployeeBalance(emp, RATE_TEAM_TRAINER) > 0
  );

  const leaderTotals = calculateSectionTotals(activeLeadersForStats, RATE_TEAM_LEADER, 'leader');
  const trainerTotals = calculateSectionTotals(activeTrainersForStats, RATE_TEAM_TRAINER, 'trainer');

  const activePreviewScale =
    previewZoomMode === 'fit' ? fitScale : manualPreviewScale / 100;

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-slate-900 flex flex-col font-sans pb-20 md:pb-8">
      {/* Top 3-Zone Navigation & Unified Download Menu */}
      <Navbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onDownloadPDF={handleDownloadPDF}
        onDownloadImage={handleDownloadImage}
        onDownloadSalarySheet={handleDownloadSalarySheet}
        onDownloadCSV={handleDownloadCSV}
        salarySheetStyle={salarySheetStyle}
        onSalarySheetStyleChange={setSalarySheetStyle}
        onPrint={handlePrint}
        onOpenSettings={() => setIsSettingsOpen(true)}
        leaderCount={activeLeadersForStats.length}
        trainerCount={activeTrainersForStats.length}
        isDownloadingPDF={isDownloadingPDF}
        isDownloadingImage={isDownloadingImage}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-6 space-y-5">
        {/* Clean Formal Sub-Header Strip (Unboxed metadata + Tidy Secondary Actions) */}
        <section className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 truncate">
              {metadata.companyName}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-semibold text-slate-700">{metadata.documentTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{metadata.periodMonth}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#0F2942]">Admin: {metadata.adminName}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200 transition-colors whitespace-nowrap"
            >
              <Settings className="w-3.5 h-3.5 text-slate-500" />
              <span>Edit Info</span>
            </button>

            <button
              type="button"
              onClick={() => setIsRulesOpen(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200 transition-colors whitespace-nowrap"
            >
              <Info className="w-3.5 h-3.5 text-[#0F2942]" />
              <span>Rules</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAllClearOpen(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold text-rose-700 hover:text-white bg-white hover:bg-rose-600 border border-rose-200 hover:border-rose-600 transition-colors whitespace-nowrap"
              title="Clear all rows to enter fresh payroll data"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>All Clear</span>
            </button>
          </div>
        </section>

        {/* Executive Ledger Strip */}
        <StatsOverview
          leaderTotals={leaderTotals}
          trainerTotals={trainerTotals}
          leaderCount={activeLeadersForStats.length}
          trainerCount={activeTrainersForStats.length}
        />

        {/* 1. DOCUMENT PREVIEW MODE */}
        {viewMode === 'preview' && (
          <div className="space-y-4">
            {/* Organized Preview Toolbar: Section Filter + Quick Export + Fit/Zoom */}
            <div className="bg-white border border-slate-200 rounded-xl p-3 sm:px-4 no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Role Filter Switcher (Both / Leaders Only / Trainers Only) */}
              <div className="grid grid-cols-3 sm:inline-flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 gap-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSalaryPreviewFilter('all')}
                  className={`cursor-pointer min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    salaryPreviewFilter === 'all'
                      ? 'bg-[#0F2942] text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    উভয় ({activeLeadersForStats.length + activeTrainersForStats.length})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSalaryPreviewFilter('leaders')}
                  className={`cursor-pointer min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    salaryPreviewFilter === 'leaders'
                      ? 'bg-[#0F2942] text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">লিডার ({activeLeadersForStats.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSalaryPreviewFilter('trainers')}
                  className={`cursor-pointer min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    salaryPreviewFilter === 'trainers'
                      ? 'bg-[#14532D] text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">ট্রেইনার ({activeTrainersForStats.length})</span>
                </button>
              </div>

              {/* Quick Format Style + Export + Zoom + Switch to Editor */}
              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
                {/* Design Style Toggle: Official vs Compact */}
                <div className="inline-flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setSalarySheetStyle('official')}
                    className={`cursor-pointer px-2.5 min-h-[34px] rounded-md transition-colors whitespace-nowrap ${
                      salarySheetStyle === 'official'
                        ? 'bg-[#0F2942] text-white'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Official
                  </button>
                  <button
                    type="button"
                    onClick={() => setSalarySheetStyle('compact')}
                    className={`cursor-pointer px-2.5 min-h-[34px] rounded-md transition-colors whitespace-nowrap ${
                      salarySheetStyle === 'compact'
                        ? 'bg-[#33475B] text-white'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Compact
                  </button>
                </div>

                {/* Active Filter Direct Downloads */}
                <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                  <button
                    type="button"
                    onClick={() => handleDownloadSalarySheet(salaryPreviewFilter, 'pdf', salarySheetStyle)}
                    disabled={isDownloadingPDF}
                    className="cursor-pointer flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold bg-[#0F2942] hover:bg-[#173A5C] text-white transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>
                      {isDownloadingPDF
                        ? 'তৈরি হচ্ছে...'
                        : `PDF (${
                            salaryPreviewFilter === 'leaders'
                              ? 'লিডার'
                              : salaryPreviewFilter === 'trainers'
                              ? 'ট্রেইনার'
                              : 'উভয়'
                          })`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadSalarySheet(salaryPreviewFilter, 'image', salarySheetStyle)}
                    disabled={isDownloadingImage}
                    className="cursor-pointer flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold bg-[#14532D] hover:bg-[#166534] text-white transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>
                      {isDownloadingImage
                        ? 'তৈরি হচ্ছে...'
                        : `ইমেজ (${
                            salaryPreviewFilter === 'leaders'
                              ? 'লিডার'
                              : salaryPreviewFilter === 'trainers'
                              ? 'ট্রেইনার'
                              : 'উভয়'
                          })`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadCSV(salaryPreviewFilter)}
                    className="cursor-pointer inline-flex items-center justify-center gap-1 px-2.5 min-h-[38px] rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#33475B] border border-slate-200 transition-colors whitespace-nowrap"
                    title="Download CSV Spreadsheet"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>

                {/* Fit / Zoom Controls */}
                <div className="hidden sm:inline-flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setPreviewZoomMode('fit')}
                    className={`cursor-pointer px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                      previewZoomMode === 'fit'
                        ? 'bg-white text-[#0F2942] shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Auto-fit document width to screen"
                  >
                    Fit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewZoomMode('manual');
                      setManualPreviewScale(Math.max(50, Math.round(activePreviewScale * 100) - 10));
                    }}
                    className="cursor-pointer px-2 py-1.5 text-slate-600 hover:text-slate-950 font-bold"
                    title="Zoom Out"
                  >
                    -
                  </button>
                  <span className="px-1.5 text-[11px] font-mono font-semibold text-slate-700 min-w-[42px] text-center tabular-nums">
                    {Math.round(activePreviewScale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewZoomMode('manual');
                      setManualPreviewScale(Math.min(125, Math.round(activePreviewScale * 100) + 10));
                    }}
                    className="cursor-pointer px-2 py-1.5 text-slate-600 hover:text-slate-950 font-bold"
                    title="Zoom In"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setViewMode('preview');
                    setIsSheetInlineEditable(!isSheetInlineEditable);
                  }}
                  className={`cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    isSheetInlineEditable
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                  title="Directly edit salary sheet rows and values inline"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isSheetInlineEditable ? 'Inline Edit: ON' : 'Edit on Sheet'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('editor')}
                  className="cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold text-[#0F2942] hover:bg-slate-100 bg-white border border-slate-200 transition-colors whitespace-nowrap"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Data</span>
                </button>
              </div>
            </div>

            {/* Responsive Auto-Fitted Official Salary Document Frame */}
            <div ref={previewContainerRef} className="w-full overflow-x-auto no-scrollbar print:hidden">
              <div
                className="mx-auto"
                style={{
                  width: `${Math.round(1080 * activePreviewScale)}px`,
                  height: `${Math.round(docNaturalHeight * activePreviewScale)}px`,
                }}
              >
                <div
                  ref={docMeasureRef}
                  style={{
                    width: '1080px',
                    transform:
                      activePreviewScale !== 1 ? `scale(${activePreviewScale})` : 'none',
                    transformOrigin: 'top left',
                    transition: 'transform 0.12s ease-out',
                  }}
                >
                  <OfficialSalaryDocument
                    teamLeaders={teamLeaders}
                    teamTrainers={teamTrainers}
                    sectionFilter={salaryPreviewFilter}
                    variant={salarySheetStyle}
                    companyName={metadata.companyName}
                    companyLogoUrl={metadata.companyLogoUrl}
                    isEditable={isSheetInlineEditable}
                    onUpdateTeamLeaders={setTeamLeaders}
                    onUpdateTeamTrainers={setTeamTrainers}
                    documentTitle={
                      salaryPreviewFilter === 'leaders'
                        ? 'SALARY SHEET — TEAM LEADERS'
                        : salaryPreviewFilter === 'trainers'
                        ? 'SALARY SHEET — TEAM TRAINERS'
                        : metadata.documentTitle
                    }
                    periodMonth={metadata.periodMonth}
                    adminName={metadata.adminName}
                    adminRole={metadata.adminRole}
                    generatedDate={currentDateTime.date}
                    generatedTime={currentDateTime.time}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. EDITOR MODE */}
        {viewMode === 'editor' && (
          <div className="space-y-5">
            {/* Editor Action Bar */}
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0F2942] text-white flex items-center justify-center shrink-0">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-950 text-sm">
                      Payroll Data & Portal Paste Editor
                    </span>
                    <span className="hidden md:inline text-[11px] font-mono font-semibold text-slate-500">
                      ({editorScale}%)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    পোর্টাল ডাটা পেস্ট করুন অথবা প্রতিটি কর্মীর কনভার্ট, টার্গেট ও বোনাস এডিট করুন
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-end">
                {/* Desktop Table Zoom Controller (hidden on mobile where cards render natively at 100%) */}
                <div className="hidden md:flex items-center gap-1.5">
                  <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setEditorScale((prev) => Math.max(60, prev - 5))}
                      className="cursor-pointer px-2 py-1.5 text-slate-700 hover:text-slate-950 rounded"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-xs font-mono font-semibold text-slate-800 min-w-[44px] text-center tabular-nums">
                      {editorScale}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditorScale((prev) => Math.min(120, prev + 5))}
                      className="cursor-pointer px-2 py-1.5 text-slate-700 hover:text-slate-950 rounded"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleFitEditorToScreen}
                    className="cursor-pointer px-2.5 min-h-[34px] rounded-lg font-semibold text-[#0F2942] bg-white hover:bg-slate-50 border border-slate-200 flex items-center gap-1"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Fit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorScale(100)}
                    className={`cursor-pointer px-2.5 min-h-[34px] rounded-lg font-semibold border transition-colors ${
                      editorScale === 100
                        ? 'bg-[#0F2942] text-white border-[#0F2942]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    100%
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className="cursor-pointer inline-flex items-center gap-1.5 font-semibold text-xs text-white bg-[#0F2942] hover:bg-[#173A5C] px-4 min-h-[38px] rounded-lg transition-colors shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Salary Sheet</span>
                </button>
              </div>
            </div>

            {/* Editor Content: Raw Importer + Mobile Cards / Desktop Tables */}
            <div className="space-y-6">
              <RawDataImportSection
                onImportTeamLeaders={handleImportTeamLeaders}
                onImportTeamTrainers={handleImportTeamTrainers}
              />

              <div
                className="space-y-6 md:origin-top-left"
                style={
                  editorScale !== 100 && typeof window !== 'undefined' && window.innerWidth >= 768
                    ? {
                        transform: `scale(${editorScale / 100})`,
                        width: `${10000 / editorScale}%`,
                        transition: 'transform 0.15s ease-out',
                      }
                    : undefined
                }
              >
                <AdminTableEditor
                  role="leader"
                  employees={teamLeaders}
                  onUpdateEmployees={setTeamLeaders}
                />

                <AdminTableEditor
                  role="trainer"
                  employees={teamTrainers}
                  onUpdateEmployees={setTeamTrainers}
                />
              </div>
            </div>
          </div>
        )}

        {/* 3. SPLIT VIEW (Desktop) */}
        {viewMode === 'both' && (
          <div className="space-y-8">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-700">
                  Step 1: Admin Data Entry
                </h3>
                <div className="hidden md:flex items-center gap-1.5">
                  <div className="flex items-center bg-white rounded-lg p-0.5 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setEditorScale((prev) => Math.max(60, prev - 5))}
                      className="cursor-pointer px-2 py-1 text-slate-600 hover:text-slate-900 font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="px-1.5 text-xs font-mono font-semibold text-slate-800">
                      {editorScale}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditorScale((prev) => Math.min(120, prev + 5))}
                      className="cursor-pointer px-2 py-1 text-slate-600 hover:text-slate-900 font-bold text-xs"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleFitEditorToScreen}
                    className="cursor-pointer px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
                  >
                    Fit
                  </button>
                </div>
              </div>

              <RawDataImportSection
                onImportTeamLeaders={handleImportTeamLeaders}
                onImportTeamTrainers={handleImportTeamTrainers}
              />

              <AdminTableEditor
                role="leader"
                employees={teamLeaders}
                onUpdateEmployees={setTeamLeaders}
              />
              <AdminTableEditor
                role="trainer"
                employees={teamTrainers}
                onUpdateEmployees={setTeamTrainers}
              />
            </div>

            <div className="pt-6 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-700">
                  Step 2: Official Document Preview
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadSalarySheet('all', 'pdf')}
                    disabled={isDownloadingPDF}
                    className="cursor-pointer px-3.5 py-2 bg-[#0F2942] hover:bg-[#173A5C] text-white rounded-lg text-xs font-semibold"
                  >
                    Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSalarySheet('all', 'image')}
                    disabled={isDownloadingImage}
                    className="cursor-pointer px-3.5 py-2 bg-[#14532D] hover:bg-[#166534] text-white rounded-lg text-xs font-semibold"
                  >
                    Download Image
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto no-scrollbar pb-4 print:hidden">
                <OfficialSalaryDocument
                  teamLeaders={teamLeaders}
                  teamTrainers={teamTrainers}
                  sectionFilter={salaryPreviewFilter}
                  variant={salarySheetStyle}
                  companyName={metadata.companyName}
                  documentTitle={metadata.documentTitle}
                  periodMonth={metadata.periodMonth}
                  adminName={metadata.adminName}
                  adminRole={metadata.adminRole}
                  generatedDate={currentDateTime.date}
                  generatedTime={currentDateTime.time}
                />
              </div>
            </div>
          </div>
        )}

        {/* 4. RANKING MODE */}
        {viewMode === 'ranking' && (
          <RankingSection
            teamLeaders={teamLeaders}
            teamTrainers={teamTrainers}
            metadata={metadata}
            currentDateTime={currentDateTime}
            rankingStyle={salarySheetStyle}
            onRankingStyleChange={setSalarySheetStyle}
          />
        )}
      </main>

      {/* Pristine Off-Screen Document Containers for High-Res PDF/Image Export */}
      <div
        id="official-export-wrapper"
        className="pointer-events-none print:static print:z-auto print:pointer-events-auto"
        style={{
          position: 'fixed',
          top: 0,
          left: '-99999px',
          width: '1080px',
          visibility: 'visible',
          zIndex: 1,
        }}
        aria-hidden="true"
      >
        <OfficialSalaryDocument
          id="salary-sheet-document-export-all"
          sectionFilter="all"
          teamLeaders={teamLeaders}
          teamTrainers={teamTrainers}
          companyName={metadata.companyName}
          companyLogoUrl={metadata.companyLogoUrl}
          documentTitle={metadata.documentTitle}
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          generatedDate={currentDateTime.date}
          generatedTime={currentDateTime.time}
        />

        <OfficialSalaryDocument
          id="salary-sheet-document-export-leaders"
          sectionFilter="leaders"
          teamLeaders={teamLeaders}
          teamTrainers={teamTrainers}
          companyName={metadata.companyName}
          companyLogoUrl={metadata.companyLogoUrl}
          documentTitle="SALARY SHEET — TEAM LEADERS"
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          generatedDate={currentDateTime.date}
          generatedTime={currentDateTime.time}
        />

        <OfficialSalaryDocument
          id="salary-sheet-document-export-trainers"
          sectionFilter="trainers"
          teamLeaders={teamLeaders}
          teamTrainers={teamTrainers}
          companyName={metadata.companyName}
          companyLogoUrl={metadata.companyLogoUrl}
          documentTitle="SALARY SHEET — TEAM TRAINERS"
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          generatedDate={currentDateTime.date}
          generatedTime={currentDateTime.time}
        />

        <OfficialSalaryDocument
          id="salary-sheet-document-export"
          sectionFilter={salaryPreviewFilter}
          variant={salarySheetStyle}
          teamLeaders={teamLeaders}
          teamTrainers={teamTrainers}
          companyName={metadata.companyName}
          companyLogoUrl={metadata.companyLogoUrl}
          documentTitle={
            salaryPreviewFilter === 'leaders'
              ? 'SALARY SHEET — TEAM LEADERS'
              : salaryPreviewFilter === 'trainers'
              ? 'SALARY SHEET — TEAM TRAINERS'
              : metadata.documentTitle
          }
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          generatedDate={currentDateTime.date}
          generatedTime={currentDateTime.time}
        />

        {/* Compact Screenshot-Style Off-Screen Export Containers */}
        <OfficialSalaryDocument
          id="salary-sheet-document-export-compact-all"
          sectionFilter="all"
          variant="compact"
          teamLeaders={teamLeaders}
          teamTrainers={teamTrainers}
          companyName={metadata.companyName}
          companyLogoUrl={metadata.companyLogoUrl}
          documentTitle={metadata.documentTitle}
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          generatedDate={currentDateTime.date}
          generatedTime={currentDateTime.time}
        />

        <OfficialSalaryDocument
          id="salary-sheet-document-export-compact-leaders"
          sectionFilter="leaders"
          variant="compact"
          teamLeaders={teamLeaders}
          teamTrainers={teamTrainers}
          companyName={metadata.companyName}
          companyLogoUrl={metadata.companyLogoUrl}
          documentTitle="SALARY SHEET — TEAM LEADERS"
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          generatedDate={currentDateTime.date}
          generatedTime={currentDateTime.time}
        />

        <OfficialSalaryDocument
          id="salary-sheet-document-export-compact-trainers"
          sectionFilter="trainers"
          variant="compact"
          teamLeaders={teamLeaders}
          teamTrainers={teamTrainers}
          companyName={metadata.companyName}
          companyLogoUrl={metadata.companyLogoUrl}
          documentTitle="SALARY SHEET — TEAM TRAINERS"
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          generatedDate={currentDateTime.date}
          generatedTime={currentDateTime.time}
        />
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-5 right-4 z-50 bg-[#0F2942] text-white px-4 py-2.5 rounded-lg shadow-lg border border-slate-700 text-xs font-semibold flex items-center gap-2 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      <DocumentSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        metadata={metadata}
        onSaveMetadata={(updated) => {
          setMetadata(updated);
          showToast('Settings saved successfully');
        }}
        onResetAllData={handleResetAllData}
      />

      <ReferenceViewerModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
      />

      <ClearAllModal
        isOpen={isAllClearOpen}
        onClose={() => setIsAllClearOpen(false)}
        onConfirm={handleConfirmAllClear}
      />
    </div>
  );
}
