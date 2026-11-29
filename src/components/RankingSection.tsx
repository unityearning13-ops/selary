import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Employee, SalarySheetMetadata, RankingFrameRatio } from '../types/salary';
import { parseRawPortalData } from '../utils/rawParser';
import {
  Trophy,
  Medal,
  Award,
  Crown,
  Download,
  FileText,
  FileSpreadsheet,
  Printer,
  Plus,
  Trash2,
  Edit2,
  RefreshCw,
  CheckCircle2,
  Users,
  Sparkles,
  ClipboardPaste,
  ChevronRight,
  ChevronDown,
  Sliders,
  X,
  Save,
  Check,
} from 'lucide-react';
import {
  downloadRankingPosterImage,
  downloadRankingPosterPDF,
  downloadRankingCSV,
} from '../utils/exportUtils';
import { AdminSignatureMark } from './AdminVerification';

export interface RankingMemberItem {
  id: string;
  name: string;
  emailOrPhone?: string;
  balance: number;
  convert: number;
  role: 'leader' | 'trainer' | 'senior';
  isCustom?: boolean;
}

interface RankingSectionProps {
  teamLeaders: Employee[];
  teamTrainers: Employee[];
  metadata: SalarySheetMetadata;
  currentDateTime: { date: string; time: string };
  onSyncWithSheet?: () => void;
  rankingStyle?: 'official' | 'compact';
  onRankingStyleChange?: (style: 'official' | 'compact') => void;
}

/**
 * Reusable Official Ranking Card Poster Component.
 * Guaranteed 100% explicit hex styles for lossless image & PDF export.
 * NOTE: As explicitly requested, ABSOLUTELY NO BALANCE is displayed. Only "CONVERT" (কনভার্ট সংখ্যা)!
 */
const toEnglishDigitsAndText = (val: string): string => {
  if (!val) return '';
  const map: Record<string, string> = {
    '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
    '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
    'জানুয়ারি': 'January', 'ফেব্রুয়ারি': 'February', 'মার্চ': 'March',
    'এপ্রিল': 'April', 'মে': 'May', 'জুন': 'June', 'জুলাই': 'July',
    'আগস্ট': 'August', 'সেপ্টেম্বর': 'September', 'অক্টোবর': 'October',
    'নভেম্বর': 'November', 'ডিসেম্বর': 'December',
    'পূর্বাহ্ণ': 'AM', 'অপরাহ্ন': 'PM', 'সকাল': 'AM', 'দুপুর': 'PM',
    'বিকাল': 'PM', 'সন্ধ্যা': 'PM', 'রাত': 'PM',
  };
  let res = String(val);
  for (const [bn, en] of Object.entries(map)) {
    res = res.replaceAll(bn, en);
  }
  return res;
};

/**
 * Reusable Official Ranking Card Poster Component.
 * Guaranteed 100% explicit hex styles for lossless image & PDF export.
 * NOTE:
 * - NO highlighted Top 1, 2, 3 podium at the top (as requested: "টপ ওয়ান টু থ্রি লিখছো এটা বাদ দাও").
 * - ALL ENGLISH text (as requested: "পুরো সবগুলো লেখা ইংরেজিতে হবে। কোন বাংলা লেখা যেন না থাকে").
 * - NO formula or "ভাগ ৬০" (as requested: "ভাগ সাইট লেখা লাগবে না").
 * - ABSOLUTELY NO BALANCE displayed. Only "CONVERT"!
 */
const RankingCardPoster: React.FC<{
  id: string;
  items: RankingMemberItem[];
  title?: string;
  subTitle?: string;
  periodMonth?: string;
  adminName?: string;
  adminRole?: string;
  currentDateTime: { date: string; time: string };
  frameClasses?: string;
  frameStyle?: React.CSSProperties;
  showRoleBadge?: boolean;
  variant?: 'official' | 'compact';
}> = ({
  id,
  items,
  title,
  subTitle,
  periodMonth,
  adminName,
  adminRole,
  currentDateTime,
  frameClasses = '',
  frameStyle = {},
  showRoleBadge = false,
  variant = 'official',
}) => {
  const isCompactStyle = variant === 'compact';
  const totalConverts = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.convert) || 0), 0),
    [items]
  );

  const displayTotalConverts = useMemo(() => {
    return Math.abs(totalConverts - Math.round(totalConverts)) < 0.001
      ? Math.round(totalConverts).toString()
      : totalConverts.toFixed(2).replace(/\.00$/, '');
  }, [totalConverts]);

  const displayTopScore = useMemo(() => {
    if (items.length === 0) return '0';
    const top = Number(items[0].convert) || 0;
    return Math.abs(top - Math.round(top)) < 0.001
      ? Math.round(top).toString()
      : top.toFixed(2).replace(/\.00$/, '');
  }, [items]);

  const englishPeriod = toEnglishDigitsAndText(periodMonth || 'OCTOBER 2026').toUpperCase();
  const englishDate = toEnglishDigitsAndText(currentDateTime?.date || new Date().toLocaleDateString('en-GB'));
  const englishTime = toEnglishDigitsAndText(currentDateTime?.time || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));

  const resolvedTitle =
    title ||
    (showRoleBadge
      ? 'TEAM LEADER & TEAM TRAINER RANKING'
      : 'OFFICIAL PERFORMANCE RANKING');

  // Single layer layout with granular adaptive density so ALL rows fit in 9:16 frame without cutoffs
  const count = items.length;
  const isMicro = count > 38;             // 39+ items
  const isUltra = count > 26 && !isMicro;  // 27 - 38 items (e.g. 32 items in screenshot)
  const isVeryCompact = count > 18 && !isUltra && !isMicro; // 19 - 26 items
  const isCompact = count > 10 && count <= 18; // 11 - 18 items (e.g. 16 items)
  const isSpacious = count <= 10;          // 1 - 10 items

  // Proportional layout tokens
  const headerPadding = isMicro
    ? 'px-3 py-1.5'
    : isUltra
    ? 'px-4 py-2'
    : isVeryCompact
    ? 'px-4 py-2.5'
    : 'px-5 py-3 sm:py-3.5';

  const titleFontSize = isMicro
    ? 'text-xs font-black'
    : isUltra
    ? 'text-xs sm:text-[13px] font-black'
    : isVeryCompact
    ? 'text-sm font-black'
    : 'text-base sm:text-lg font-black';

  const rankTitleFontSize = isMicro
    ? 'text-[10px] font-black'
    : isUltra
    ? 'text-[11px] font-black'
    : isVeryCompact
    ? 'text-xs font-black'
    : 'text-xs sm:text-sm font-black';

  const ribbonPadding = isMicro
    ? 'px-2 py-1'
    : isUltra
    ? 'px-3 py-1'
    : 'px-4 py-1.5 sm:py-2';

  const tableContainerPadding = isMicro
    ? 'px-2 py-1'
    : isUltra
    ? 'px-2.5 py-1.5'
    : 'px-3 sm:px-4 py-2';

  const tableHeaderPadding = isMicro
    ? 'px-2 py-1 text-[8.5px]'
    : isUltra
    ? 'px-2.5 py-1 text-[9px]'
    : isVeryCompact
    ? 'px-3 py-1.25 text-[9.5px]'
    : 'px-3 sm:px-4 py-2 text-[10.5px] sm:text-[11px]';

  const footerPadding = isMicro
    ? 'px-3 py-1.5'
    : isUltra
    ? 'px-3.5 py-2'
    : 'px-4 sm:px-5 py-2.5 sm:py-3';

  const badgeSize = isMicro
    ? '13px'
    : isUltra
    ? '15px'
    : isVeryCompact
    ? '17px'
    : isCompact
    ? '19px'
    : '22px';

  const badgeFontSize = isMicro
    ? '6.5px'
    : isUltra
    ? '7.5px'
    : isVeryCompact
    ? '8px'
    : isCompact
    ? '8.5px'
    : '10px';

  const rowNameFontSize = isMicro
    ? '7.5px'
    : isUltra
    ? '8.5px'
    : isVeryCompact
    ? '9.5px'
    : isCompact
    ? '10.5px'
    : '11.5px';

  const convBadgeFontSize = isMicro
    ? '7px'
    : isUltra
    ? '7.5px'
    : isVeryCompact
    ? '8.5px'
    : isCompact
    ? '9.5px'
    : '11px';

  const convBadgePadding = isMicro
    ? '0px 3px'
    : isUltra
    ? '0.5px 4px'
    : isVeryCompact
    ? '1px 5px'
    : '1.5px 6px';

  const rowPaddingY = isMicro
    ? 'py-0'
    : isUltra
    ? 'py-0.5'
    : isVeryCompact
    ? 'py-1'
    : isCompact
    ? 'py-1.25'
    : 'py-1.5';

  const renderRow = (item: RankingMemberItem, rankNumber: number) => {
    const isTop1 = rankNumber === 1;
    const isTop2 = rankNumber === 2;
    const isTop3 = rankNumber === 3;
    const rowBg = rankNumber % 2 === 0 ? '#f8fafc' : '#ffffff';

    const formattedConvert =
      typeof item.convert === 'number' && !Number.isInteger(item.convert)
        ? Number(item.convert.toFixed(2))
        : item.convert;

    return (
      <div
        key={`item-${item.id}-${rankNumber}`}
        className={`grid grid-cols-12 items-center px-2 ${rowPaddingY}`}
        style={{
          flex: isSpacious ? '0 0 auto' : '1 1 0%',
          minHeight: isSpacious ? '36px' : 0,
          backgroundColor: isCompactStyle ? '#FFFFFF' : isTop1 ? '#F0F4F8' : rowBg,
          borderBottom: isMicro ? '0.5px solid #E2E8F0' : isCompactStyle ? '1px solid #E2E8F0' : '1px solid #CBD5E1',
        }}
      >
        {/* Rank Cell (Excel-Grid Index) */}
        <div
          className="col-span-2 flex items-center justify-center h-full"
          style={{ borderRight: '1px solid #E2E8F0' }}
        >
          {isCompactStyle ? (
            <span
              className="font-mono font-bold tabular-nums"
              style={{ color: '#33475B', fontSize: badgeFontSize }}
            >
              {rankNumber}
            </span>
          ) : (
            <span
              className="inline-flex items-center justify-center font-mono font-bold rounded shrink-0 tabular-nums"
              style={{
                backgroundColor: isTop1
                  ? '#0F2942'
                  : isTop2
                  ? '#334155'
                  : isTop3
                  ? '#14532D'
                  : '#F1F5F9',
                color: isTop1 || isTop2 || isTop3 ? '#FFFFFF' : '#475569',
                border: isTop1 || isTop2 || isTop3 ? 'none' : '1px solid #CBD5E1',
                fontSize: badgeFontSize,
                width: badgeSize,
                height: badgeSize,
              }}
            >
              {rankNumber}
            </span>
          )}
        </div>

        {/* Name & Role Designation */}
        <div
          className="col-span-7 px-2 truncate h-full flex flex-col justify-center"
          style={{ borderRight: '1px solid #E2E8F0' }}
        >
          <div className="flex items-center gap-1.5 truncate">
            <span
              className={`uppercase truncate ${
                isTop1 && !isCompactStyle ? 'font-extrabold' : 'font-semibold'
              }`}
              style={{
                color: '#111827',
                fontSize: rowNameFontSize,
                lineHeight: 1.15,
              }}
              title={item.name}
            >
              {item.name}
            </span>
            {showRoleBadge && (
              <span
                className="px-1 py-0.2 rounded-xs font-bold uppercase shrink-0"
                style={{
                  backgroundColor: isCompactStyle
                    ? '#F1F5F9'
                    : item.role === 'leader'
                    ? '#E2E8F0'
                    : '#DCFCE7',
                  color: isCompactStyle
                    ? '#33475B'
                    : item.role === 'leader'
                    ? '#0F2942'
                    : '#14532D',
                  fontSize: isMicro ? '5.5px' : '6.5px',
                }}
              >
                {item.role === 'leader' ? 'TL' : 'TT'}
              </span>
            )}
          </div>
          {isSpacious && item.emailOrPhone && (
            <div className="text-[9px] text-[#64748B] truncate mt-0.5">
              {item.emailOrPhone}
            </div>
          )}
        </div>

        {/* Convert Count Cell (Tabular Numerals) */}
        <div className="col-span-3 pl-2 text-right flex items-center justify-end">
          <span
            className="inline-flex items-center gap-1 font-mono font-bold shrink-0 tabular-nums"
            style={{
              color: isCompactStyle ? '#111827' : isTop1 ? '#0F2942' : '#14532D',
              fontSize: convBadgeFontSize,
              padding: convBadgePadding,
            }}
          >
            <span>{formattedConvert}</span>
            <span className="font-semibold uppercase" style={{ fontSize: '0.78em', color: '#64748B' }}>
              conv
            </span>
          </span>
        </div>
      </div>
    );
  };

  return (
    <div
      id={id}
      className={`${frameClasses} transition-all duration-300 relative flex flex-col justify-between overflow-hidden`}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1.5px solid #94A3B8',
        fontFamily:
          'Arial, "Helvetica Neue", Helvetica, "Segoe UI", system-ui, -apple-system, sans-serif',
        aspectRatio: '9 / 16',
        boxSizing: 'border-box',
        ...frameStyle,
      }}
    >
      {/* Solid Oxford Navy Formal Top Rule (Official only) */}
      {!isCompactStyle && (
        <div
          className="h-1.5 w-full shrink-0"
          style={{ backgroundColor: '#0F2942' }}
        />
      )}

      {/* Corporate Poster Header: Official Navy Banner vs Compact Minimal White */}
      {isCompactStyle ? (
        <div
          className={`${headerPadding} text-center relative shrink-0`}
          style={{
            backgroundColor: '#FFFFFF',
            color: '#1E293B',
            borderBottom: '1px solid #E2E8F0',
          }}
        >
          <h1
            className={`${titleFontSize} tracking-wide uppercase leading-tight`}
            style={{ color: '#1E293B' }}
          >
            UNITY EARNING E-LEARNING PLATFORM
          </h1>
          <div
            className={`${isMicro || isUltra ? 'text-[8.5px] mt-0.5' : 'text-[10px] sm:text-[10.5px] mt-0.5'} font-semibold flex items-center justify-center gap-1.5 flex-wrap uppercase tracking-wider leading-tight`}
            style={{ color: '#475569' }}
          >
            <span>{resolvedTitle}</span>
            <span>·</span>
            <span>{englishPeriod}</span>
          </div>
        </div>
      ) : (
        <div
          className={`${headerPadding} text-center relative shrink-0`}
          style={{
            backgroundColor: '#0F2942',
            color: '#FFFFFF',
            borderBottom: '1.5px solid #334155',
          }}
        >
          <div
            className={`${isMicro || isUltra ? 'text-[7.5px] mb-0.5' : 'text-[8.5px] mb-1'} font-bold uppercase tracking-[0.18em]`}
            style={{ color: '#94A3B8' }}
          >
            OFFICIAL PERFORMANCE LEDGER
          </div>

          {/* Platform Name */}
          <h1
            className={`${titleFontSize} tracking-wide uppercase text-white leading-tight`}
            style={{ color: '#FFFFFF' }}
          >
            UNITY EARNING &amp; LEARNING PLATFORM
          </h1>

          {/* Dynamic Ranking Title */}
          <h2
            className={`${rankTitleFontSize} mt-0.5 uppercase tracking-wider leading-tight`}
            style={{ color: '#E2E8F0' }}
          >
            {resolvedTitle}
          </h2>

          {/* Subtitle & Evaluation Period */}
          <div
            className={`${isMicro || isUltra ? 'text-[8px] mt-0.5' : 'text-[9.5px] sm:text-[10px] mt-1'} font-semibold flex items-center justify-center gap-1.5 flex-wrap uppercase tracking-wider leading-tight`}
            style={{ color: '#94a3b8' }}
          >
            <span>{subTitle || 'Performance Evaluation'}</span>
            <span>•</span>
            <span>SESSION: {englishPeriod}</span>
          </div>
        </div>
      )}

      {/* Metric Summary Ribbon (Shrink-0) */}
      <div
        className={`${ribbonPadding} flex items-center justify-around text-center border-b shrink-0`}
        style={{
          backgroundColor: isCompactStyle ? '#FFFFFF' : '#f8fafc',
          borderColor: '#e2e8f0',
        }}
      >
        <div className="flex flex-col items-center">
          <span className={`${isMicro || isUltra ? 'text-[8px]' : 'text-[9px]'} font-bold uppercase tracking-wider`} style={{ color: '#64748b' }}>
            PARTICIPANTS
          </span>
          <span className={`${isMicro || isUltra ? 'text-xs' : 'text-xs sm:text-sm'} font-bold`} style={{ color: '#0f172a' }}>
            {items.length}
          </span>
        </div>
        <div className="h-4 sm:h-5 w-px" style={{ backgroundColor: '#cbd5e1' }} />
        <div className="flex flex-col items-center">
          <span className={`${isMicro || isUltra ? 'text-[8px]' : 'text-[9px]'} font-bold uppercase tracking-wider`} style={{ color: '#64748b' }}>
            TOTAL CONVERTS
          </span>
          <span className={`${isMicro || isUltra ? 'text-xs' : 'text-xs sm:text-sm'} font-bold`} style={{ color: isCompactStyle ? '#1E293B' : '#2563eb' }}>
            {displayTotalConverts}
          </span>
        </div>
        <div className="h-4 sm:h-5 w-px" style={{ backgroundColor: '#cbd5e1' }} />
        <div className="flex flex-col items-center">
          <span className={`${isMicro || isUltra ? 'text-[8px]' : 'text-[9px]'} font-bold uppercase tracking-wider`} style={{ color: '#64748b' }}>
            TOP SCORE
          </span>
          <span className={`${isMicro || isUltra ? 'text-xs' : 'text-xs sm:text-sm'} font-bold`} style={{ color: isCompactStyle ? '#1E293B' : '#d97706' }}>
            {displayTopScore}
          </span>
        </div>
      </div>

      {/* =========================================================================
          RANKING LIST TABLE CONTAINER (FLEX-1, OVERFLOW-HIDDEN, STRICT 9:16 ENFORCED)
          Single layer layout with proportional flex rows filling exact height
         ========================================================================= */}
      <div
        className={`${tableContainerPadding} flex flex-col justify-start overflow-hidden flex-1`}
        style={{ minHeight: 0 }}
      >
        {items.length === 0 ? (
          <div
            className="p-8 text-center text-xs font-bold uppercase tracking-wider my-auto"
            style={{ color: '#64748b' }}
          >
            No active convert data found for this evaluation period.
          </div>
        ) : (
          /* Single Column Single-Layer Standard Layout */
          <div className={`${isCompactStyle ? 'rounded-md' : 'rounded-xl'} overflow-hidden border border-[#cbd5e1] flex flex-col min-h-0 bg-white flex-1`}>
            <div
              className={`grid grid-cols-12 ${tableHeaderPadding} font-bold tracking-wider uppercase items-center shrink-0`}
              style={{ backgroundColor: isCompactStyle ? '#33475B' : '#0f172a', color: '#ffffff' }}
            >
              <div className="col-span-2 text-center">RANK</div>
              <div className="col-span-7 text-left">NAME &amp; DESIGNATION</div>
              <div className="col-span-3 text-right">CONVERT</div>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-start">
              {items.map((item, idx) => renderRow(item, idx + 1))}
            </div>
          </div>
        )}
      </div>

      {/* Official Admin Verification & Signature Footer (Shrink-0) */}
      <div
        className={`${footerPadding} mt-auto shrink-0`}
        style={{
          backgroundColor: isCompactStyle ? '#FFFFFF' : '#F8FAFC',
          borderTop: '1px solid #CBD5E1',
        }}
      >
        <div className="flex items-end justify-between gap-3">
          {/* Left Side: Verification Record & Date/Time */}
          <div className="space-y-0.5 text-left">
            <div
              className={`inline-flex items-center gap-1 ${isMicro || isUltra ? 'text-[8px]' : 'text-[9px] sm:text-[9.5px]'} font-bold`}
              style={{ color: isCompactStyle ? '#33475B' : '#14532D' }}
            >
              <CheckCircle2 className={`${isMicro || isUltra ? 'w-2.5 h-2.5' : 'w-3 h-3'} shrink-0`} style={{ color: isCompactStyle ? '#33475B' : '#166534' }} />
              <span>Verified &amp; Approved by Admin</span>
            </div>

            <div className={`${isMicro || isUltra ? 'text-[8px]' : 'text-[9px]'} font-medium tabular-nums`} style={{ color: '#64748B' }}>
              <span>
                DATE: <strong style={{ color: '#0F172A' }}>{englishDate}</strong>
              </span>
              <span className="mx-1">·</span>
              <span>
                TIME: <strong style={{ color: '#0F172A' }}>{englishTime}</strong>
              </span>
            </div>

            <div
              className={`${isMicro || isUltra ? 'text-[7px]' : 'text-[8px]'} font-bold uppercase tracking-wider`}
              style={{ color: '#64748B' }}
            >
              UNITY EARNING E-LEARNING PLATFORM
            </div>
          </div>

          {/* Right Side: Calligraphic Jihadul Islam Admin Signature */}
          <div className="flex flex-col items-center text-center min-w-[155px] shrink-0">
            <div className={`${isMicro || isUltra ? 'h-7' : 'h-8 sm:h-9'} flex items-center justify-center select-none -mb-0.5`}>
              <AdminSignatureMark
                width={isMicro || isUltra ? 115 : 148}
                height={isMicro || isUltra ? 30 : 38}
                inkColor={isCompactStyle ? '#1E293B' : '#0F2942'}
                accentColor={isCompactStyle ? '#475569' : '#1E40AF'}
              />
            </div>

            <div
              className={`${isMicro || isUltra ? 'w-28' : 'w-36 sm:w-40'} h-px mb-1`}
              style={{ backgroundColor: '#475569' }}
            />

            <div
              className={`${isMicro || isUltra ? 'text-[8.5px]' : 'text-[9.5px] sm:text-[10.5px]'} font-bold uppercase whitespace-nowrap`}
              style={{ color: '#0F172A', letterSpacing: '0.04em', lineHeight: 1.35 }}
            >
              {adminName || 'JIHADUL ISLAM'}
            </div>
            <div
              className={`${isMicro || isUltra ? 'text-[7px]' : 'text-[8px]'} font-semibold mt-0.5 whitespace-nowrap`}
              style={{ color: '#475569', lineHeight: 1.35 }}
            >
              {adminRole || 'Admin'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Premium Combined Ranking Poster Component (Screenshot Matching)
 * Used specifically for the "Combined" (Both Together) export view.
 */
const PremiumCombinedPoster: React.FC<{
  id: string;
  seniorLeaders: RankingMemberItem[];
  leaders: RankingMemberItem[];
  trainers: RankingMemberItem[];
  showSeniorLeaders: boolean;
  metadata: SalarySheetMetadata;
  currentDateTime: { date: string; time: string };
  frameStyle?: React.CSSProperties;
  variant?: 'official' | 'compact';
}> = ({
  id,
  seniorLeaders,
  leaders,
  trainers,
  showSeniorLeaders,
  metadata,
  currentDateTime,
  frameStyle = {},
  variant = 'official',
}) => {
  const isCompactStyle = variant === 'compact';

  if (isCompactStyle) {
    return (
      <div
        id={id}
        className="bg-white relative flex flex-col overflow-hidden"
        style={{
          width: '800px',
          minHeight: '960px',
          fontFamily: 'Arial, "Helvetica Neue", Helvetica, "Segoe UI", system-ui, -apple-system, sans-serif',
          border: '1px solid #CBD5E1',
          ...frameStyle,
        }}
      >
        {/* Minimal Centered Header (Screenshot Style) */}
        <div className="px-7 py-4 text-center" style={{ borderBottom: '1px solid #E2E8F0' }}>
          <h1 className="text-[16px] font-bold uppercase tracking-wide whitespace-nowrap" style={{ color: '#1E293B', lineHeight: 1.35 }}>
            {metadata.companyName || 'UNITY EARNING E-LEARNING PLATFORM'}
          </h1>
          <div className="text-[11.5px] font-semibold uppercase mt-0.5 whitespace-nowrap" style={{ color: '#475569', lineHeight: 1.35 }}>
            TEAM LEADER &amp; TEAM TRAINER RANKING · {metadata.periodMonth || 'OCTOBER 2026'}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 px-6 py-4 flex flex-col gap-4 bg-white">
          {/* STL Section (Compact Monochrome) */}
          {showSeniorLeaders && (
            <div className="flex flex-col">
              <div className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={{ color: '#33475B' }}>
                Senior Team Leaders
              </div>
              <div className="grid grid-cols-3 gap-3">
                {seniorLeaders.length === 0 ? (
                  <div
                    className="col-span-3 py-3 text-center text-xs"
                    style={{ color: '#64748B', border: '1px dashed #CBD5E1' }}
                  >
                    No Senior Team Leaders added yet.
                  </div>
                ) : (
                  seniorLeaders.slice(0, 3).map((stl, idx) => (
                    <div
                      key={stl.id}
                      className="p-2.5 text-center"
                      style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}
                    >
                      <div className="text-[10px] font-mono font-bold uppercase" style={{ color: '#64748B' }}>
                        Rank #{idx + 1}
                      </div>
                      <p className="text-xs font-bold uppercase truncate mt-0.5" style={{ color: '#111827' }}>
                        {stl.name}
                      </p>
                      <div className="mt-0.5 text-[11px] font-mono font-semibold tabular-nums" style={{ color: '#33475B' }}>
                        {stl.convert} Convert
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Dual Clean Data Tables */}
          <div className="flex gap-4 items-start">
            {/* Left Column: Team Leader */}
            <div className="w-[38%] flex flex-col overflow-hidden" style={{ border: '1px solid #CBD5E1' }}>
              <div
                className="px-3 py-1.5 flex items-center justify-between"
                style={{ backgroundColor: '#33475B', color: '#FFFFFF' }}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider">TEAM LEADER</span>
                <span className="text-[10px] font-mono" style={{ color: '#E2E8F0' }}>
                  {leaders.length} Staff
                </span>
              </div>

              <table className="w-full border-collapse bg-white">
                <thead>
                  <tr className="text-[9.5px] font-bold uppercase" style={{ backgroundColor: '#F8FAFC', color: '#33475B' }}>
                    <th className="py-1.5 w-9 text-center" style={{ border: '1px solid #E2E8F0', borderTop: 'none', borderLeft: 'none' }}>SL</th>
                    <th className="py-1.5 px-2.5 text-left" style={{ border: '1px solid #E2E8F0', borderTop: 'none' }}>Name</th>
                    <th className="py-1.5 text-center w-18" style={{ border: '1px solid #E2E8F0', borderTop: 'none', borderRight: 'none' }}>Convert</th>
                  </tr>
                </thead>
                <tbody>
                  {leaders.slice(0, 16).map((l, idx) => (
                    <tr key={l.id} className="text-[11px] font-semibold" style={{ backgroundColor: '#FFFFFF', color: '#111827' }}>
                      <td className="py-1 text-center font-mono tabular-nums" style={{ border: '1px solid #E2E8F0', borderLeft: 'none', color: '#64748B' }}>
                        {idx + 1}
                      </td>
                      <td className="py-1 px-2.5 uppercase truncate" style={{ border: '1px solid #E2E8F0' }}>
                        {l.name}
                      </td>
                      <td className="py-1 text-center font-mono font-bold tabular-nums" style={{ border: '1px solid #E2E8F0', borderRight: 'none', color: '#1E293B' }}>
                        {l.convert}
                      </td>
                    </tr>
                  ))}
                  {Array.from({ length: Math.max(0, 16 - leaders.length) }).map((_, i) => (
                    <tr key={`empty-ctl-${i}`} className="h-[24px]" style={{ backgroundColor: '#FFFFFF' }}>
                      <td style={{ border: '1px solid #F1F5F9', borderLeft: 'none' }}></td>
                      <td style={{ border: '1px solid #F1F5F9' }}></td>
                      <td style={{ border: '1px solid #F1F5F9', borderRight: 'none' }}></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Right Column: Team Trainer (Split) */}
            <div className="flex-1 flex flex-col overflow-hidden" style={{ border: '1px solid #CBD5E1' }}>
              <div
                className="px-3 py-1.5 flex items-center justify-between"
                style={{ backgroundColor: '#33475B', color: '#FFFFFF' }}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider">TEAM TRAINER</span>
                <span className="text-[10px] font-mono" style={{ color: '#E2E8F0' }}>
                  {trainers.length} Staff
                </span>
              </div>

              <div className="flex bg-white">
                {/* TT Sub Column 1 */}
                <div className="flex-1" style={{ borderRight: '1px solid #CBD5E1' }}>
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="text-[9.5px] font-bold uppercase" style={{ backgroundColor: '#F8FAFC', color: '#33475B' }}>
                        <th className="py-1.5 w-8 text-center" style={{ border: '1px solid #E2E8F0', borderTop: 'none', borderLeft: 'none' }}>SL</th>
                        <th className="py-1.5 px-2 text-left" style={{ border: '1px solid #E2E8F0', borderTop: 'none' }}>Name</th>
                        <th className="py-1.5 text-center w-16" style={{ border: '1px solid #E2E8F0', borderTop: 'none', borderRight: 'none' }}>Convert</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trainers.slice(0, 14).map((t, idx) => (
                        <tr key={t.id} className="text-[11px] font-semibold" style={{ backgroundColor: '#FFFFFF', color: '#111827' }}>
                          <td className="py-1 text-center font-mono tabular-nums" style={{ border: '1px solid #E2E8F0', borderLeft: 'none', color: '#64748B' }}>
                            {idx + 1}
                          </td>
                          <td className="py-1 px-2 uppercase truncate" style={{ border: '1px solid #E2E8F0' }}>
                            {t.name}
                          </td>
                          <td className="py-1 text-center font-mono font-bold tabular-nums" style={{ border: '1px solid #E2E8F0', borderRight: 'none', color: '#1E293B' }}>
                            {t.convert}
                          </td>
                        </tr>
                      ))}
                      {Array.from({ length: Math.max(0, 14 - trainers.length) }).map((_, i) => (
                        <tr key={`empty-ctt1-${i}`} className="h-[24px]" style={{ backgroundColor: '#FFFFFF' }}>
                          <td style={{ border: '1px solid #F1F5F9', borderLeft: 'none' }}></td>
                          <td style={{ border: '1px solid #F1F5F9' }}></td>
                          <td style={{ border: '1px solid #F1F5F9', borderRight: 'none' }}></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* TT Sub Column 2 */}
                <div className="flex-1">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="text-[9.5px] font-bold uppercase" style={{ backgroundColor: '#F8FAFC', color: '#33475B' }}>
                        <th className="py-1.5 w-8 text-center" style={{ border: '1px solid #E2E8F0', borderTop: 'none', borderLeft: 'none' }}>SL</th>
                        <th className="py-1.5 px-2 text-left" style={{ border: '1px solid #E2E8F0', borderTop: 'none' }}>Name</th>
                        <th className="py-1.5 text-center w-16" style={{ border: '1px solid #E2E8F0', borderTop: 'none', borderRight: 'none' }}>Convert</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trainers.slice(14, 28).map((t, idx) => (
                        <tr key={t.id} className="text-[11px] font-semibold" style={{ backgroundColor: '#FFFFFF', color: '#111827' }}>
                          <td className="py-1 text-center font-mono tabular-nums" style={{ border: '1px solid #E2E8F0', borderLeft: 'none', color: '#64748B' }}>
                            {idx + 15}
                          </td>
                          <td className="py-1 px-2 uppercase truncate" style={{ border: '1px solid #E2E8F0' }}>
                            {t.name}
                          </td>
                          <td className="py-1 text-center font-mono font-bold tabular-nums" style={{ border: '1px solid #E2E8F0', borderRight: 'none', color: '#1E293B' }}>
                            {t.convert}
                          </td>
                        </tr>
                      ))}
                      {Array.from({ length: Math.max(0, 14 - (trainers.length > 14 ? trainers.length - 14 : 0)) }).map((_, i) => (
                        <tr key={`empty-ctt2-${i}`} className="h-[24px]" style={{ backgroundColor: '#FFFFFF' }}>
                          <td style={{ border: '1px solid #F1F5F9', borderLeft: 'none' }}></td>
                          <td style={{ border: '1px solid #F1F5F9' }}></td>
                          <td style={{ border: '1px solid #F1F5F9', borderRight: 'none' }}></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Monochrome Footer */}
        <div className="px-7 py-4 flex items-end justify-between gap-6" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid #CBD5E1' }}>
          <div className="text-left space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider whitespace-nowrap" style={{ color: '#33475B' }}>
              Verified &amp; Approved by Authorized Administrator
            </p>
            <p className="text-[10.5px] font-medium tabular-nums whitespace-nowrap" style={{ color: '#475569' }}>
              Date: <strong style={{ color: '#0F172A' }}>{currentDateTime.date}</strong> · Time:{' '}
              <strong style={{ color: '#0F172A' }}>{currentDateTime.time}</strong>
            </p>
          </div>

          <div className="flex flex-col items-center text-center min-w-[230px] shrink-0">
            <div className="h-11 flex items-center justify-center select-none -mb-0.5">
              <AdminSignatureMark width={176} height={44} inkColor="#1E293B" accentColor="#475569" />
            </div>

            <div className="w-56 h-[1.5px] mb-1" style={{ backgroundColor: '#334155' }} />
            <p
              className="text-xs font-bold uppercase whitespace-nowrap"
              style={{ color: '#0F172A', letterSpacing: '0.04em', lineHeight: 1.4 }}
            >
              {metadata.adminName || 'JIHADUL ISLAM'}
            </p>
            <p
              className="text-[9.5px] font-semibold uppercase mt-0.5 whitespace-nowrap"
              style={{ color: '#475569', letterSpacing: '0.02em', lineHeight: 1.4 }}
            >
              {metadata.adminRole || 'Admin'} · Unity Earning E-Learning Platform
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id={id}
      className="bg-white relative flex flex-col overflow-hidden"
      style={{
        width: '800px',
        minHeight: '1140px',
        fontFamily: 'Arial, "Helvetica Neue", Helvetica, "Segoe UI", system-ui, -apple-system, sans-serif',
        ...frameStyle,
      }}
    >
      {/* 1. Formal Executive Header Area */}
      <div className="px-10 py-6 flex items-center justify-between" style={{ borderBottom: '1.5px solid #CBD5E1' }}>
        <div className="flex items-center gap-4">
          {/* Monogram Box */}
          <div
            className="w-16 h-16 rounded-lg flex items-center justify-center font-extrabold text-xl tracking-tight shrink-0"
            style={{ backgroundColor: '#0F2942', color: '#FFFFFF' }}
          >
            UE
          </div>
          <div className="flex flex-col">
            <h1 className="text-[28px] font-extrabold tracking-tight leading-none mb-1" style={{ color: '#0F2942' }}>
              UNITY EARNING
            </h1>
            <p className="text-[15px] font-bold tracking-wider uppercase leading-none" style={{ color: '#14532D' }}>
              E-LEARNING PLATFORM
            </p>
            <div className="flex items-center gap-2.5 mt-2 text-[10px] font-bold uppercase tracking-[0.28em]" style={{ color: '#64748B' }}>
              <span>LEARN</span>
              <span>·</span>
              <span>GROW</span>
              <span>·</span>
              <span>EARN</span>
            </div>
          </div>
        </div>

        {/* Clean Metadata Box */}
        <div
          className="px-4 py-2.5 rounded-md text-right"
          style={{ backgroundColor: '#F8FAFC', border: '1px solid #CBD5E1' }}
        >
          <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#64748B' }}>
            Evaluation Period
          </div>
          <div className="text-sm font-extrabold uppercase mt-0.5" style={{ color: '#0F172A' }}>
            {metadata.periodMonth || 'OCTOBER 2026'}
          </div>
        </div>
      </div>

      {/* 2. Main Title Banner */}
      <div className="py-3.5 text-center relative z-10" style={{ backgroundColor: '#0F2942', color: '#FFFFFF' }}>
        <h2 className="text-xl font-extrabold tracking-[0.12em] uppercase">
          TEAM LEADER &amp; TEAM TRAINER RANKING
        </h2>
      </div>

      {/* 3. Main Content Area */}
      <div className="flex-1 px-8 py-7 flex flex-col gap-7 bg-white">
        {/* STL Section */}
        {showSeniorLeaders && (
          <div className="flex flex-col">
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1 h-px" style={{ backgroundColor: '#CBD5E1' }} />
              <div
                className="px-6 py-1.5 rounded"
                style={{ backgroundColor: '#14532D', color: '#FFFFFF' }}
              >
                <h3 className="text-sm font-extrabold uppercase tracking-[0.14em]">
                  SENIOR TEAM LEADERS
                </h3>
              </div>
              <div className="flex-1 h-px" style={{ backgroundColor: '#CBD5E1' }} />
            </div>

            <div className="grid grid-cols-3 gap-4">
              {seniorLeaders.length === 0 ? (
                <div
                  className="col-span-3 py-5 text-center text-xs font-semibold"
                  style={{ color: '#64748B', backgroundColor: '#F8FAFC', border: '1px dashed #CBD5E1' }}
                >
                  No Senior Team Leaders added yet.
                </div>
              ) : (
                seniorLeaders.slice(0, 3).map((stl, idx) => (
                  <div
                    key={stl.id}
                    className="p-3.5 text-center rounded-md"
                    style={{ backgroundColor: '#F8FAFC', border: '1px solid #CBD5E1' }}
                  >
                    <div
                      className="text-[10px] font-mono font-bold uppercase tracking-wider mb-1"
                      style={{ color: '#64748B' }}
                    >
                      Rank #{idx + 1}
                    </div>
                    <p
                      className="text-sm font-extrabold uppercase truncate"
                      style={{ color: '#0F2942' }}
                    >
                      {stl.name}
                    </p>
                    <div
                      className="mt-1.5 text-xs font-mono font-bold tabular-nums"
                      style={{ color: '#14532D' }}
                    >
                      {stl.convert} Convert
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TL & TT Dual Excel-Grid Tables */}
        <div className="flex gap-5 items-start">
          {/* Left Column: Team Leader */}
          <div className="w-[38%] flex flex-col overflow-hidden" style={{ border: '1.5px solid #334155' }}>
            <div
              className="px-3.5 py-2.5 flex items-center justify-between"
              style={{ backgroundColor: '#0F2942', color: '#FFFFFF' }}
            >
              <span className="text-xs font-extrabold uppercase tracking-wider">TEAM LEADER</span>
              <span className="text-[10px] font-mono font-semibold" style={{ color: '#CBD5E1' }}>
                {leaders.length} Staff
              </span>
            </div>

            <table className="w-full border-collapse bg-white">
              <thead>
                <tr className="text-[9.5px] font-extrabold uppercase" style={{ backgroundColor: '#F1F5F9', color: '#0F2942' }}>
                  <th className="py-2 w-9 text-center" style={{ border: '1px solid #CBD5E1', borderTop: 'none', borderLeft: 'none' }}>SL</th>
                  <th className="py-2 px-3 text-left" style={{ border: '1px solid #CBD5E1', borderTop: 'none' }}>Name</th>
                  <th className="py-2 text-center w-20" style={{ border: '1px solid #CBD5E1', borderTop: 'none', borderRight: 'none' }}>Convert</th>
                </tr>
              </thead>
              <tbody>
                {leaders.slice(0, 16).map((l, idx) => (
                  <tr
                    key={l.id}
                    className="text-[11px] font-bold"
                    style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', color: '#0F172A' }}
                  >
                    <td className="py-1.5 text-center font-mono font-bold tabular-nums" style={{ border: '1px solid #E2E8F0', borderLeft: 'none', color: '#64748B' }}>
                      {idx + 1}
                    </td>
                    <td className="py-1.5 px-3 uppercase truncate" style={{ border: '1px solid #E2E8F0' }}>
                      {l.name}
                    </td>
                    <td className="py-1.5 text-center font-mono font-extrabold tabular-nums" style={{ border: '1px solid #E2E8F0', borderRight: 'none', color: '#0F2942' }}>
                      {l.convert}
                    </td>
                  </tr>
                ))}
                {Array.from({ length: Math.max(0, 16 - leaders.length) }).map((_, i) => (
                  <tr key={`empty-tl-${i}`} className="h-[29px]" style={{ backgroundColor: '#FFFFFF' }}>
                    <td style={{ border: '1px solid #F1F5F9', borderLeft: 'none' }}></td>
                    <td style={{ border: '1px solid #F1F5F9' }}></td>
                    <td style={{ border: '1px solid #F1F5F9', borderRight: 'none' }}></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Right Column: Team Trainer (Split) */}
          <div className="flex-1 flex flex-col overflow-hidden" style={{ border: '1.5px solid #334155' }}>
            <div
              className="px-3.5 py-2.5 flex items-center justify-between"
              style={{ backgroundColor: '#14532D', color: '#FFFFFF' }}
            >
              <span className="text-xs font-extrabold uppercase tracking-wider">TEAM TRAINER</span>
              <span className="text-[10px] font-mono font-semibold" style={{ color: '#DCFCE7' }}>
                {trainers.length} Staff
              </span>
            </div>

            <div className="flex bg-white">
              {/* TT Sub Column 1 (1-14) */}
              <div className="flex-1" style={{ borderRight: '1.5px solid #94A3B8' }}>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="text-[9.5px] font-extrabold uppercase" style={{ backgroundColor: '#F1F5F9', color: '#14532D' }}>
                      <th className="py-2 w-8 text-center" style={{ border: '1px solid #CBD5E1', borderTop: 'none', borderLeft: 'none' }}>SL</th>
                      <th className="py-2 px-2.5 text-left" style={{ border: '1px solid #CBD5E1', borderTop: 'none' }}>Name</th>
                      <th className="py-2 text-center w-16" style={{ border: '1px solid #CBD5E1', borderTop: 'none', borderRight: 'none' }}>Convert</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trainers.slice(0, 14).map((t, idx) => (
                      <tr
                        key={t.id}
                        className="text-[11px] font-bold"
                        style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', color: '#0F172A' }}
                      >
                        <td className="py-1.5 text-center font-mono font-bold tabular-nums" style={{ border: '1px solid #E2E8F0', borderLeft: 'none', color: '#64748B' }}>
                          {idx + 1}
                        </td>
                        <td className="py-1.5 px-2.5 uppercase truncate" style={{ border: '1px solid #E2E8F0' }}>
                          {t.name}
                        </td>
                        <td className="py-1.5 text-center font-mono font-extrabold tabular-nums" style={{ border: '1px solid #E2E8F0', borderRight: 'none', color: '#14532D' }}>
                          {t.convert}
                        </td>
                      </tr>
                    ))}
                    {Array.from({ length: Math.max(0, 14 - trainers.length) }).map((_, i) => (
                      <tr key={`empty-tt1-${i}`} className="h-[29px]" style={{ backgroundColor: '#FFFFFF' }}>
                        <td style={{ border: '1px solid #F1F5F9', borderLeft: 'none' }}></td>
                        <td style={{ border: '1px solid #F1F5F9' }}></td>
                        <td style={{ border: '1px solid #F1F5F9', borderRight: 'none' }}></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* TT Sub Column 2 (15-28) */}
              <div className="flex-1">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="text-[9.5px] font-extrabold uppercase" style={{ backgroundColor: '#F1F5F9', color: '#14532D' }}>
                      <th className="py-2 w-8 text-center" style={{ border: '1px solid #CBD5E1', borderTop: 'none', borderLeft: 'none' }}>SL</th>
                      <th className="py-2 px-2.5 text-left" style={{ border: '1px solid #CBD5E1', borderTop: 'none' }}>Name</th>
                      <th className="py-2 text-center w-16" style={{ border: '1px solid #CBD5E1', borderTop: 'none', borderRight: 'none' }}>Convert</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trainers.slice(14, 28).map((t, idx) => (
                      <tr
                        key={t.id}
                        className="text-[11px] font-bold"
                        style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', color: '#0F172A' }}
                      >
                        <td className="py-1.5 text-center font-mono font-bold tabular-nums" style={{ border: '1px solid #E2E8F0', borderLeft: 'none', color: '#64748B' }}>
                          {idx + 15}
                        </td>
                        <td className="py-1.5 px-2.5 uppercase truncate" style={{ border: '1px solid #E2E8F0' }}>
                          {t.name}
                        </td>
                        <td className="py-1.5 text-center font-mono font-extrabold tabular-nums" style={{ border: '1px solid #E2E8F0', borderRight: 'none', color: '#14532D' }}>
                          {t.convert}
                        </td>
                      </tr>
                    ))}
                    {Array.from({ length: Math.max(0, 14 - (trainers.length > 14 ? trainers.length - 14 : 0)) }).map((_, i) => (
                      <tr key={`empty-tt2-${i}`} className="h-[29px]" style={{ backgroundColor: '#FFFFFF' }}>
                        <td style={{ border: '1px solid #F1F5F9', borderLeft: 'none' }}></td>
                        <td style={{ border: '1px solid #F1F5F9' }}></td>
                        <td style={{ border: '1px solid #F1F5F9', borderRight: 'none' }}></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Formal Verification Footer Area */}
      <div className="px-10 py-8 flex flex-col items-center" style={{ backgroundColor: '#F8FAFC', borderTop: '1px solid #CBD5E1' }}>
        <div className="w-full flex items-end justify-between gap-6 mb-6">
          <div className="text-left space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#14532D' }}>
              Verified &amp; Approved by Authorized Administrator
            </p>
            <p className="text-[11px] font-medium tabular-nums" style={{ color: '#475569' }}>
              Date: <strong style={{ color: '#0F172A' }}>{currentDateTime.date}</strong> · Time:{' '}
              <strong style={{ color: '#0F172A' }}>{currentDateTime.time}</strong>
            </p>
          </div>

          <div className="flex flex-col items-center text-center min-w-[260px] shrink-0">
            <div className="h-14 flex items-center justify-center select-none -mb-1">
              <AdminSignatureMark width={210} height={54} />
            </div>

            <div className="w-60 h-[1.5px] mb-1.5" style={{ backgroundColor: '#334155' }} />
            <p
              className="text-sm font-bold uppercase whitespace-nowrap"
              style={{ color: '#0F2942', letterSpacing: '0.04em', lineHeight: 1.4 }}
            >
              {metadata.adminName || 'JIHADUL ISLAM'}
            </p>
            <p
              className="text-[10px] font-semibold uppercase mt-0.5 whitespace-nowrap"
              style={{ color: '#475569', letterSpacing: '0.02em', lineHeight: 1.4 }}
            >
              {metadata.adminRole || 'Admin'} · Unity Earning E-Learning Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full">
          <div className="flex-1 h-px" style={{ backgroundColor: '#CBD5E1' }} />
          <p className="text-[9px] font-bold tracking-[0.35em] uppercase whitespace-nowrap" style={{ color: '#64748B' }}>
            TOGETHER WE BUILD A BETTER TOMORROW
          </p>
          <div className="flex-1 h-px" style={{ backgroundColor: '#CBD5E1' }} />
        </div>
      </div>
    </div>
  );
};

export const RankingSection: React.FC<RankingSectionProps> = ({
  teamLeaders,
  teamTrainers,
  metadata,
  currentDateTime,
  rankingStyle: externalRankingStyle,
  onRankingStyleChange,
}) => {
  // 1. Sub-tab: 'leader' | 'trainer' | 'both'
  const [activeTab, setActiveTab] = useState<'leader' | 'trainer' | 'both'>('leader');

  // 1b. Design Variant: 'official' | 'compact' (synced with App/Navbar if provided)
  const [internalRankingStyle, setInternalRankingStyle] = useState<'official' | 'compact'>('official');
  const activeStyle = externalRankingStyle ?? internalRankingStyle;
  const setActiveStyle = (style: 'official' | 'compact') => {
    setInternalRankingStyle(style);
    onRankingStyleChange?.(style);
  };

  // 2. Aspect Ratio: '9:16' (TikTok/Story) | '4:5' (Social Post) | 'a4' (Standard)
  const [frameRatio, setFrameRatio] = useState<RankingFrameRatio>('9:16');

  // 3. Custom / Overridden ranking lists
  const [customLeaders, setCustomLeaders] = useState<RankingMemberItem[] | null>(null);
  const [customTrainers, setCustomTrainers] = useState<RankingMemberItem[] | null>(null);
  const [seniorLeaders, setSeniorLeaders] = useState<RankingMemberItem[]>([]);
  const [showSeniorLeaders, setShowSeniorLeaders] = useState(false);

  // 4. Modals & Raw Import Drawer state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RankingMemberItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; role: 'leader' | 'trainer' | 'senior'; name: string } | null>(null);
  const [isRawPasteOpen, setIsRawPasteOpen] = useState(false);
  const [rawPasteText, setRawPasteText] = useState('');
  const [rawPasteRole, setRawPasteRole] = useState<'leader' | 'trainer'>('leader');

  // 5. Download States & Menu Popover
  const [isDownloadingImage, setIsDownloadingImage] = useState(false);
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 6. Responsive Scaling for Combined 800px Poster Preview
  const combinedPreviewContainerRef = useRef<HTMLDivElement>(null);
  const combinedPosterMeasureRef = useRef<HTMLDivElement>(null);
  const [combinedScale, setCombinedScale] = useState(0.75);
  const [combinedPosterHeight, setCombinedPosterHeight] = useState(1140);

  useEffect(() => {
    const updateCombinedFit = () => {
      const container = combinedPreviewContainerRef.current;
      const poster = combinedPosterMeasureRef.current;
      if (!container) return;
      const available = Math.max(280, container.clientWidth);
      const nextScale = Math.min(0.88, available / 800);
      setCombinedScale(nextScale);
      if (poster) {
        setCombinedPosterHeight(poster.offsetHeight || 1140);
      }
    };

    updateCombinedFit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateCombinedFit) : null;
    if (ro && combinedPreviewContainerRef.current) {
      ro.observe(combinedPreviewContainerRef.current);
    }
    if (ro && combinedPosterMeasureRef.current) {
      ro.observe(combinedPosterMeasureRef.current);
    }
    window.addEventListener('resize', updateCombinedFit);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateCombinedFit);
    };
  }, [activeTab, seniorLeaders.length, showSeniorLeaders, teamLeaders.length, teamTrainers.length]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Compute Base Leader list from props if not custom
  const effectiveLeaders: RankingMemberItem[] = useMemo(() => {
    if (customLeaders !== null) return customLeaders;
    return teamLeaders
      .map((emp) => {
        const bal = typeof emp.balance === 'number' ? emp.balance : 0;
        let conv = typeof emp.convert === 'number' ? emp.convert : 0;
        // If convert was empty or 0, calculate from balance / 60
        if (!conv && bal > 0) {
          conv = Math.round(bal / 60);
        }
        return {
          id: emp.id,
          name: emp.name,
          emailOrPhone: '',
          balance: bal,
          convert: conv,
          role: 'leader' as const,
        };
      })
      // Keep only items with convert > 0 and a valid name
      .filter((item) => item.name.trim() !== '' && Number(item.convert) > 0)
      // Sort by Convert plus Balance descending
      .sort((a, b) => {
        const convA = Number(a.convert) || 0;
        const convB = Number(b.convert) || 0;
        const balA = Number(a.balance) || 0;
        const balB = Number(b.balance) || 0;
        return (convB + balB) - (convA + balA);
      });
  }, [teamLeaders, customLeaders]);

  // Compute Base Trainer list from props if not custom
  const effectiveTrainers: RankingMemberItem[] = useMemo(() => {
    if (customTrainers !== null) return customTrainers;
    return teamTrainers
      .map((emp) => {
        const bal = typeof emp.balance === 'number' ? emp.balance : 0;
        let conv = typeof emp.convert === 'number' ? emp.convert : 0;
        // If convert was empty or 0, calculate from balance / 50
        if (!conv && bal > 0) {
          conv = Math.round(bal / 50);
        }
        return {
          id: emp.id,
          name: emp.name,
          emailOrPhone: '',
          balance: bal,
          convert: conv,
          role: 'trainer' as const,
        };
      })
      // Keep only items with convert > 0
      .filter((item) => item.name.trim() !== '' && Number(item.convert) > 0)
      // Sort by Convert plus Balance descending
      .sort((a, b) => {
        const convA = Number(a.convert) || 0;
        const convB = Number(b.convert) || 0;
        const balA = Number(a.balance) || 0;
        const balB = Number(b.balance) || 0;
        return (convB + balB) - (convA + balA);
      });
  }, [teamTrainers, customTrainers]);

  // Combined both items
  const displayBothItems = useMemo(() => {
    return [...seniorLeaders, ...effectiveLeaders, ...effectiveTrainers].sort((a, b) => {
      // Sort by Convert plus Balance descending
      const convA = Number(a.convert) || 0;
      const convB = Number(b.convert) || 0;
      const balA = Number(a.balance) || 0;
      const balB = Number(b.balance) || 0;
      return (convB + balB) - (convA + balA);
    });
  }, [seniorLeaders, effectiveLeaders, effectiveTrainers]);

  // Active items based on current tab
  const displayItems = useMemo(() => {
    if (activeTab === 'leader') return effectiveLeaders;
    if (activeTab === 'trainer') return effectiveTrainers;
    return displayBothItems;
  }, [activeTab, effectiveLeaders, effectiveTrainers, displayBothItems]);

  // Reset to auto-sync with main sheet
  const handleResetToSheet = () => {
    if (activeTab === 'leader') {
      setCustomLeaders(null);
      showToast('টিম লিডার র‍্যাঙ্কিং মেইন শিট থেকে পুনরায় সিঙ্ক করা হয়েছে');
    } else if (activeTab === 'trainer') {
      setCustomTrainers(null);
      showToast('টিম ট্রেইনার র‍্যাঙ্কিং মেইন শিট থেকে পুনরায় সিঙ্ক করা হয়েছে');
    } else {
      setCustomLeaders(null);
      setCustomTrainers(null);
      showToast('উভয় র‍্যাঙ্কিং মেইন শিটের সাথে সফলভাবে সিঙ্ক হয়েছে');
    }
  };

  // Add new item
  const handleSaveNewItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = (formData.get('name') as string)?.trim() || 'New Member';
    const emailOrPhone = (formData.get('emailOrPhone') as string)?.trim() || '';
    const balance = Number(formData.get('balance')) || 0;
    const convertVal = formData.get('convert');
    let convert = convertVal !== null && convertVal !== '' ? Number(convertVal) : 0;
    if (isNaN(convert) || convert < 0) {
      convert = 0;
    }

    const role = (formData.get('role') as 'leader' | 'trainer' | 'senior') || (activeTab === 'trainer' ? 'trainer' : 'leader');

    // Auto-calculate convert if left empty/zero and balance > 0
    if (convertVal === null || convertVal === '') {
      if (balance > 0 && role !== 'senior') {
        convert = Math.round(balance / (role === 'leader' ? 60 : 50));
      }
    }

    const newItem: RankingMemberItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name,
      emailOrPhone,
      balance,
      convert,
      role,
      isCustom: true,
    };

    if (role === 'senior') {
      if (seniorLeaders.length >= 3) {
        showToast('সর্বোচ্চ ৩ জন সিনিয়র টিম লিডার যুক্ত করা যাবে');
        return;
      }
      setSeniorLeaders([...seniorLeaders, newItem]);
      setShowSeniorLeaders(true);
      showToast(`সিনিয়র টিম লিডার "${name}" যুক্ত হয়েছে`);
    } else if (role === 'leader') {
      const base = customLeaders !== null ? customLeaders : effectiveLeaders;
      const updated = [...base, newItem]
        .filter(item => item.convert > 0)
        .sort((a, b) => Number(b.convert) - Number(a.convert));
      setCustomLeaders(updated);
      showToast(`টিম লিডার "${name}" (${convert} কনভার্ট) যুক্ত হয়েছে!`);
    } else {
      const base = customTrainers !== null ? customTrainers : effectiveTrainers;
      const updated = [...base, newItem]
        .filter(item => item.convert > 0)
        .sort((a, b) => Number(b.convert) - Number(a.convert));
      setCustomTrainers(updated);
      showToast(`টিম ট্রেইনার "${name}" (${convert} কনভার্ট) যুক্ত হয়েছে!`);
    }

    setIsAddModalOpen(false);
  };

  // Update existing item (allows zero '0' convert and saves with 0 if desired)
  const handleUpdateItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingItem) return;

    const formData = new FormData(e.currentTarget);
    const name = (formData.get('name') as string)?.trim() || editingItem.name;
    const emailOrPhone = (formData.get('emailOrPhone') as string)?.trim() || '';
    const convertVal = formData.get('convert');
    let convert = convertVal !== null && convertVal !== '' ? Number(convertVal) : 0;
    if (isNaN(convert) || convert < 0) {
      convert = 0;
    }
    const balance = Number(formData.get('balance')) || 0;

    const role = (formData.get('role') as 'leader' | 'trainer' | 'senior') || editingItem.role;

    const updatedItem: RankingMemberItem = {
      ...editingItem,
      name,
      emailOrPhone,
      balance,
      convert,
      role,
    };

    if (role !== editingItem.role) {
      // 1. Remove from old role list
      if (editingItem.role === 'leader') {
        const base = customLeaders !== null ? customLeaders : effectiveLeaders;
        setCustomLeaders(base.filter(i => i.id !== editingItem.id));
      } else if (editingItem.role === 'trainer') {
        const base = customTrainers !== null ? customTrainers : effectiveTrainers;
        setCustomTrainers(base.filter(i => i.id !== editingItem.id));
      } else if (editingItem.role === 'senior') {
        setSeniorLeaders(prev => prev.filter(i => i.id !== editingItem.id));
      }

      // 2. Add to new role list
      if (role === 'leader') {
        const base = customLeaders !== null ? customLeaders : effectiveLeaders;
        setCustomLeaders([...base.filter(i => i.id !== editingItem.id), updatedItem].sort((a, b) => b.convert - a.convert));
      } else if (role === 'trainer') {
        const base = customTrainers !== null ? customTrainers : effectiveTrainers;
        setCustomTrainers([...base.filter(i => i.id !== editingItem.id), updatedItem].sort((a, b) => b.convert - a.convert));
      } else if (role === 'senior') {
        if (seniorLeaders.length >= 3 && editingItem.role !== 'senior') {
          showToast('সর্বোচ্চ ৩ জন সিনিয়র টিম লিডার যুক্ত করা যাবে');
          return;
        }
        setSeniorLeaders(prev => [...prev, updatedItem]);
      }
    } else {
      // Just update in place
      if (role === 'leader') {
        const base = customLeaders !== null ? customLeaders : effectiveLeaders;
        const updated = base.map((i) => (i.id === editingItem.id ? updatedItem : i)).sort((a, b) => b.convert - a.convert);
        setCustomLeaders(updated);
      } else if (role === 'trainer') {
        const base = customTrainers !== null ? customTrainers : effectiveTrainers;
        const updated = base.map((i) => (i.id === editingItem.id ? updatedItem : i)).sort((a, b) => b.convert - a.convert);
        setCustomTrainers(updated);
      } else if (role === 'senior') {
        setSeniorLeaders(prev => prev.map(s => s.id === editingItem.id ? updatedItem : s));
      }
    }

    setEditingItem(null);
    showToast(`"${name}" এর তথ্য আপডেট করা হয়েছে`);
  };



  // Delete item from ranking (reliable, no blocked native confirm dialog)
  const handleDeleteItem = (id: string, role: 'leader' | 'trainer' | 'senior', name: string) => {
    if (role === 'leader') {
      const base = customLeaders !== null ? customLeaders : effectiveLeaders;
      const updated = base.filter((i) => i.id !== id);
      setCustomLeaders(updated);
    } else if (role === 'trainer') {
      const base = customTrainers !== null ? customTrainers : effectiveTrainers;
      const updated = base.filter((i) => i.id !== id);
      setCustomTrainers(updated);
    } else if (role === 'senior') {
      const updated = seniorLeaders.filter((i) => i.id !== id);
      setSeniorLeaders(updated);
    }
    showToast(`"${name}" কে র‍্যাঙ্কিং তালিকা থেকে বাদ দেওয়া হয়েছে`);
  };

  // Raw portal paste import inside Ranking section
  const handleProcessRawPaste = () => {
    if (!rawPasteText.trim()) return;

    const rate = rawPasteRole === 'leader' ? 60 : 50;
    const result = parseRawPortalData(rawPasteText, rawPasteRole, rate);

    if (result.parsedItems.length === 0) {
      showToast('কোনো ভ্যালিড ডাটা পাওয়া যায়নি। অনুগ্রহ করে পোর্টাল থেকে কপি করা টেবিল টেক্সট পেস্ট করুন।');
      return;
    }

    const newRankingItems: RankingMemberItem[] = result.parsedItems
      .filter((p) => !p.isZero && p.convert > 0)
      .map((p, idx) => ({
        id: `raw-${Date.now()}-${idx}`,
        name: p.name,
        emailOrPhone: p.email || p.phone || '',
        balance: p.balance,
        convert: p.convert,
        role: rawPasteRole,
        isCustom: true,
      }))
      .sort((a, b) => Number(b.convert) - Number(a.convert));

    if (rawPasteRole === 'leader') {
      setCustomLeaders(newRankingItems);
      setActiveTab('leader');
      showToast(`${newRankingItems.length} জন টিম লিডারের র‍্যাঙ্কিং তৈরি হয়েছে (ভাগ ৬০)!`);
    } else {
      setCustomTrainers(newRankingItems);
      setActiveTab('trainer');
      showToast(`${newRankingItems.length} জন টিম ট্রেইনারের র‍্যাঙ্কিং তৈরি হয়েছে (ভাগ ৫০)!`);
    }

    setIsRawPasteOpen(false);
    setRawPasteText('');
  };

  /**
   * Unified Download Handler:
   * Supports exporting:
   * 1. 'leader' (Team Leader only)
   * 2. 'trainer' (Team Trainer only)
   * 3. 'both' (Both Combined)
   * In either 'pdf' or 'image' format!
   */
  const handleExportRanking = async (
    targetRole: 'leader' | 'trainer' | 'both',
    format: 'pdf' | 'image',
    styleVariant: 'official' | 'compact' = activeStyle
  ) => {
    try {
      if (format === 'pdf') setIsDownloadingPDF(true);
      else setIsDownloadingImage(true);

      const prefix =
        styleVariant === 'compact'
          ? 'ranking-poster-export-compact'
          : 'ranking-poster-export';

      const elementId =
        targetRole === 'leader'
          ? `${prefix}-leader`
          : targetRole === 'trainer'
          ? `${prefix}-trainer`
          : `${prefix}-both`;

      const label =
        targetRole === 'leader'
          ? 'টিম লিডার'
          : targetRole === 'trainer'
          ? 'টিম ট্রেইনার'
          : 'উভয় একসাথে (কম্বাইন্ড)';

      const styleLabel = styleVariant === 'compact' ? 'Compact ' : '';
      showToast(`${label} ${styleLabel}র‍্যাঙ্কিং ${format === 'pdf' ? 'PDF' : 'ইমেজ'} তৈরি হচ্ছে...`);
      const dateStr = new Date().toISOString().slice(0, 10);
      const styleSuffix = styleVariant === 'compact' ? '_COMPACT' : '';
      const filename = `UEP_Ranking_${targetRole.toUpperCase()}${styleSuffix}_${dateStr}`;

      if (format === 'pdf') {
        await downloadRankingPosterPDF(elementId, `${filename}.pdf`);
      } else {
        await downloadRankingPosterImage(elementId, `${filename}.png`);
      }

      showToast(`${label} র‍্যাঙ্কিং (${format === 'pdf' ? 'PDF' : 'PNG'}) সফলভাবে ডাউনলোড হয়েছে!`);
      setIsDownloadMenuOpen(false);
    } catch (err) {
      console.error(err);
      showToast('র‍্যাঙ্কিং ডাউনলোডে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setIsDownloadingPDF(false);
      setIsDownloadingImage(false);
    }
  };

  const handleExportRankingCSV = (targetRole: 'leader' | 'trainer' | 'both') => {
    try {
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `UEP_Ranking_${targetRole.toUpperCase()}_${dateStr}.csv`;
      downloadRankingCSV(
        effectiveLeaders,
        effectiveTrainers,
        targetRole,
        metadata.periodMonth,
        filename
      );
      const label =
        targetRole === 'leader'
          ? 'টিম লিডার'
          : targetRole === 'trainer'
          ? 'টিম ট্রেইনার'
          : 'উভয় একসাথে';
      showToast(`${label} র‍্যাঙ্কিং CSV ফরম্যাটে ডাউনলোড হয়েছে!`);
      setIsDownloadMenuOpen(false);
    } catch (err) {
      console.error(err);
      showToast('CSV ডাউনলোডে সমস্যা হয়েছে।');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Title labels (Pure English, no division/formula notes)
  const getSubTitleText = () => {
    if (activeTab === 'leader') return 'Official Team Leader Ranking';
    if (activeTab === 'trainer') return 'Official Team Trainer Ranking';
    return 'Combined Team Leader & Trainer Ranking';
  };

  const getMainTitleText = () => {
    if (activeTab === 'leader') return 'TEAM LEADER RANKING';
    if (activeTab === 'trainer') return 'TEAM TRAINER RANKING';
    return 'TEAM LEADER & TEAM TRAINER RANKING';
  };

  // Aspect ratio styling classes (Strictly locked to 9:16 mobile story frame)
  const getContainerFrameClasses = () =>
    'w-full max-w-[460px] shadow-2xl rounded-2xl overflow-hidden';

  const getContainerFrameStyle = (): React.CSSProperties => ({
    width: '100%',
    maxWidth: '460px',
    aspectRatio: '9 / 16',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  });

  const getExportFrameStyle = (): React.CSSProperties => ({
    width: '480px',
    height: '853.33px',
    minWidth: '480px',
    maxWidth: '480px',
    minHeight: '853.33px',
    maxHeight: '853.33px',
    aspectRatio: '9 / 16',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  });

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-5 right-4 z-50 bg-[#0F2942] text-white px-4 py-2.5 rounded-lg shadow-lg border border-slate-700 flex items-center gap-2 text-xs font-semibold no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Control Bar & Navigation Tabs (No-Print) */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 text-slate-900 no-print space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Section Heading */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0F2942] text-white flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-950">
                Performance Ranking Board
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                শুধুমাত্র কনভার্ট প্রদর্শিত (ব্যালেন্স গোপন) • টিম লিডার ÷৬০, টিম ট্রেইনার ÷৫০ • জিরো ফিল্টার্ড
              </p>
            </div>
          </div>

          {/* Role Sub-tabs: Leader vs Trainer vs Both */}
          <div className="grid grid-cols-3 sm:inline-flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 gap-1 text-xs font-semibold w-full lg:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('leader')}
              className={`cursor-pointer min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'leader'
                  ? 'bg-[#0F2942] text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">লিডার ({effectiveLeaders.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('trainer')}
              className={`cursor-pointer min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'trainer'
                  ? 'bg-[#14532D] text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">ট্রেইনার ({effectiveTrainers.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('both')}
              className={`cursor-pointer min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'both'
                  ? 'bg-[#0F2942] text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">উভয় ({effectiveLeaders.length + effectiveTrainers.length})</span>
            </button>
          </div>
        </div>

        {/* Action Bar: Senior Leaders, Quick Tools, Export */}
        <div className="pt-3.5 border-t border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Left Group: Senior Leaders + Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Senior Team Leader Switch */}
            <div className="inline-flex items-center gap-2.5 px-3 min-h-[40px] rounded-lg bg-[#F8FAFC] border border-slate-200">
              <span className="text-xs font-semibold text-slate-700">সিনিয়র লিডার:</span>
              <button
                type="button"
                onClick={() => setShowSeniorLeaders(!showSeniorLeaders)}
                aria-label="Toggle Senior Team Leaders"
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  showSeniorLeaders ? 'bg-[#14532D]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                    showSeniorLeaders ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>

              {showSeniorLeaders && (
                <div className="flex items-center gap-1.5 pl-1 border-l border-slate-200">
                  {seniorLeaders.map((stl, i) => (
                    <span
                      key={stl.id}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-[#14532D]"
                      title={stl.name}
                    >
                      <span>#{i + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(stl.id, 'senior', stl.name)}
                        className="cursor-pointer text-rose-600 hover:text-rose-800"
                        aria-label={`Remove ${stl.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {seniorLeaders.length < 3 && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setIsAddModalOpen(true);
                      }}
                      className="cursor-pointer w-6 h-6 rounded border border-dashed border-slate-400 flex items-center justify-center text-slate-600 hover:text-[#0F2942] hover:border-[#0F2942]"
                      title="Add Senior Team Leader"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-[#0F2942]" />
              <span>সদস্য যুক্ত করুন</span>
            </button>

            <button
              type="button"
              onClick={() => setIsRawPasteOpen(!isRawPasteOpen)}
              className={`cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                isRawPasteOpen
                  ? 'bg-[#0F2942] text-white border-[#0F2942]'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>র ডাটা পেস্ট</span>
            </button>

            <button
              type="button"
              onClick={handleResetToSheet}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg text-xs font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>শিট সিঙ্ক</span>
            </button>
          </div>

          {/* Right Group: Format Switcher + Formal Download Controls */}
          <div className="flex flex-wrap items-center gap-2 relative">
            {/* Design Style Toggle: Official vs Compact */}
            <div className="inline-flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveStyle('official')}
                className={`cursor-pointer px-2.5 min-h-[34px] rounded-md transition-colors whitespace-nowrap ${
                  activeStyle === 'official'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Official
              </button>
              <button
                type="button"
                onClick={() => setActiveStyle('compact')}
                className={`cursor-pointer px-2.5 min-h-[34px] rounded-md transition-colors whitespace-nowrap ${
                  activeStyle === 'compact'
                    ? 'bg-[#33475B] text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Compact
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleExportRanking(activeTab, 'pdf', activeStyle)}
              disabled={isDownloadingPDF}
              className="cursor-pointer flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] rounded-lg text-xs font-semibold bg-[#0F2942] hover:bg-[#173A5C] text-white transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>
                {isDownloadingPDF
                  ? 'তৈরি হচ্ছে...'
                  : `PDF (${activeTab === 'leader' ? 'লিডার' : activeTab === 'trainer' ? 'ট্রেইনার' : 'উভয়'})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleExportRanking(activeTab, 'image', activeStyle)}
              disabled={isDownloadingImage}
              className="cursor-pointer flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[40px] rounded-lg text-xs font-semibold bg-[#14532D] hover:bg-[#166534] text-white transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {isDownloadingImage
                  ? 'তৈরি হচ্ছে...'
                  : `ইমেজ (${activeTab === 'leader' ? 'লিডার' : activeTab === 'trainer' ? 'ট্রেইনার' : 'উভয়'})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleExportRankingCSV(activeTab)}
              className="cursor-pointer inline-flex items-center justify-center gap-1 px-2.5 min-h-[40px] rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-[#33475B] border border-slate-300 transition-colors whitespace-nowrap"
              title="Download Ranking CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
                className="cursor-pointer inline-flex items-center gap-1 px-3 min-h-[40px] rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition-colors whitespace-nowrap"
              >
                <span>সব অপশন</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {isDownloadMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-[min(330px,calc(100vw-2rem))] bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-50 text-slate-900 space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs font-bold text-slate-900">
                    <span>র‍্যাঙ্কিং ডাউনলোড অপশন</span>
                    <button
                      type="button"
                      onClick={() => setIsDownloadMenuOpen(false)}
                      className="cursor-pointer p-1 text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Format Switcher inside Popover */}
                  <div>
                    <div className="text-[11px] font-semibold text-slate-600 mb-1">
                      Ranking Format (ডিজাইন ফরম্যাট)
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setActiveStyle('official')}
                        className={`cursor-pointer py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors ${
                          activeStyle === 'official'
                            ? 'bg-[#0F2942] text-white'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        Official Style
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStyle('compact')}
                        className={`cursor-pointer py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors ${
                          activeStyle === 'compact'
                            ? 'bg-[#33475B] text-white'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        Compact (সাদা-স্লেট)
                      </button>
                    </div>
                  </div>

                  {/* Combined */}
                  <div className="bg-[#F8FAFC] p-2.5 rounded-lg border border-slate-200">
                    <div className="flex items-center justify-between mb-1.5 text-xs font-bold text-[#0F2942]">
                      <span>উভয় একসাথে (Combined)</span>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {effectiveLeaders.length + effectiveTrainers.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleExportRanking('both', 'pdf', activeStyle)}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-[#0F2942] hover:bg-[#173A5C] text-white rounded text-xs font-semibold"
                      >
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportRanking('both', 'image', activeStyle)}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded text-xs font-semibold"
                      >
                        Image
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportRankingCSV('both')}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-white hover:bg-slate-100 text-[#33475B] border border-slate-300 rounded text-xs font-semibold"
                      >
                        CSV
                      </button>
                    </div>
                  </div>

                  {/* Leader Only */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <div className="flex items-center justify-between mb-1.5 text-xs font-bold text-slate-800">
                      <span>শুধু টিম লিডার</span>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {effectiveLeaders.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleExportRanking('leader', 'pdf', activeStyle)}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold"
                      >
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportRanking('leader', 'image', activeStyle)}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded text-xs font-semibold"
                      >
                        Image
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportRankingCSV('leader')}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-white hover:bg-slate-100 text-[#33475B] border border-slate-300 rounded text-xs font-semibold"
                      >
                        CSV
                      </button>
                    </div>
                  </div>

                  {/* Trainer Only */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <div className="flex items-center justify-between mb-1.5 text-xs font-bold text-slate-800">
                      <span>শুধু টিম ট্রেইনার</span>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {effectiveTrainers.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleExportRanking('trainer', 'pdf', activeStyle)}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-[#14532D] hover:bg-[#166534] text-white rounded text-xs font-semibold"
                      >
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportRanking('trainer', 'image', activeStyle)}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded text-xs font-semibold"
                      >
                        Image
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportRankingCSV('trainer')}
                        className="cursor-pointer min-h-[36px] px-2 py-1 bg-white hover:bg-slate-100 text-[#33475B] border border-slate-300 rounded text-xs font-semibold"
                      >
                        CSV
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="cursor-pointer hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg text-xs font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>প্রিন্ট</span>
            </button>
          </div>
        </div>

        {/* Collapsible Raw Data Paste Box */}
        {isRawPasteOpen && (
          <div className="mt-3 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardPaste className="w-4 h-4 text-[#0F2942]" />
                <h4 className="text-xs font-bold text-slate-900">
                  র ডাটা পেস্ট বক্স (পোর্টাল থেকে কপি করা টেবিল টেক্সট)
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsRawPasteOpen(false)}
                className="cursor-pointer p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700">
              <span>রোল নির্বাচন:</span>
              <div className="inline-flex bg-white p-0.5 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setRawPasteRole('leader')}
                  className={`cursor-pointer px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    rawPasteRole === 'leader' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
                  }`}
                >
                  টিম লিডার (÷ ৬০)
                </button>
                <button
                  type="button"
                  onClick={() => setRawPasteRole('trainer')}
                  className={`cursor-pointer px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    rawPasteRole === 'trainer' ? 'bg-[#14532D] text-white' : 'text-slate-600'
                  }`}
                >
                  টিম ট্রেইনার (÷ ৫০)
                </button>
              </div>
            </div>

            <textarea
              value={rawPasteText}
              onChange={(e) => setRawPasteText(e.target.value)}
              placeholder={`উদাহরণস্বরূপ পোর্টালের রো কপি করে এখানে পেস্ট করুন:\n1\tShimu Akter\tshimuakter121@gmail.com\t-01980217934\t0.00\tDebit\n2\tTasfiha Riya\ttasfihariya211@gmail.com\t01709455654\t1860.00\tDebit`}
              className="w-full h-24 p-3 rounded-lg bg-white border border-slate-300 text-xs font-mono text-slate-800 focus:outline-hidden focus:border-[#0F2942]"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">
                * যাদের ব্যালেন্স বা কনভার্ট ০ থাকবে তাদেরকে স্বয়ংক্রিয়ভাবে বাদ দেওয়া হবে।
              </span>
              <button
                type="button"
                onClick={handleProcessRawPaste}
                disabled={!rawPasteText.trim()}
                className="cursor-pointer min-h-[40px] px-4 py-2 rounded-lg bg-[#0F2942] hover:bg-[#173A5C] text-white font-semibold text-xs disabled:opacity-50 transition-colors"
              >
                স্বয়ংক্রিয় র‍্যাঙ্কিং তৈরি করুন
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Main Ranking Layout: Responsive Poster Preview */}
      <div
        ref={combinedPreviewContainerRef}
        className="w-full flex flex-col items-center justify-center py-2"
      >
        {activeTab === 'both' ? (
          <div
            style={{
              width: `${Math.round(800 * combinedScale)}px`,
              height: `${Math.round(combinedPosterHeight * combinedScale)}px`,
              overflow: 'hidden',
            }}
            className="mx-auto rounded-xl border border-slate-200 shadow-sm bg-white"
          >
            <div
              ref={combinedPosterMeasureRef}
              style={{
                width: '800px',
                transform: `scale(${combinedScale})`,
                transformOrigin: 'top left',
              }}
            >
              <PremiumCombinedPoster
                id="ranking-poster-view"
                seniorLeaders={seniorLeaders}
                leaders={effectiveLeaders}
                trainers={effectiveTrainers}
                showSeniorLeaders={showSeniorLeaders}
                metadata={metadata}
                currentDateTime={currentDateTime}
                variant={activeStyle}
              />
            </div>
          </div>
        ) : (
          <RankingCardPoster
            id="ranking-poster-view"
            items={displayItems}
            title={getMainTitleText()}
            subTitle={getSubTitleText()}
            periodMonth={metadata.periodMonth}
            adminName={metadata.adminName}
            adminRole={metadata.adminRole}
            currentDateTime={currentDateTime}
            frameClasses={getContainerFrameClasses()}
            frameStyle={getContainerFrameStyle()}
            showRoleBadge={false}
            variant={activeStyle}
          />
        )}
      </div>

      {/* HIDDEN UNCONSTRAINED EXPORT CLONE CONTAINERS */}
      <div
        id="ranking-export-wrapper"
        className="pointer-events-none print:static print:z-auto print:pointer-events-auto"
        style={{
          position: 'fixed',
          left: '-99999px',
          top: '0',
          zIndex: 1,
          opacity: 1,
          visibility: 'visible',
        }}
      >
        <RankingCardPoster
          id="ranking-poster-export-leader"
          items={effectiveLeaders}
          title="TEAM LEADER RANKING"
          subTitle="Official Team Leader Ranking"
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          currentDateTime={currentDateTime}
          frameStyle={getExportFrameStyle()}
          showRoleBadge={false}
          variant="official"
        />

        <RankingCardPoster
          id="ranking-poster-export-trainer"
          items={effectiveTrainers}
          title="TEAM TRAINER RANKING"
          subTitle="Official Team Trainer Ranking"
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          currentDateTime={currentDateTime}
          frameStyle={getExportFrameStyle()}
          showRoleBadge={false}
          variant="official"
        />

        <PremiumCombinedPoster
          id="ranking-poster-export-both"
          seniorLeaders={seniorLeaders}
          leaders={effectiveLeaders}
          trainers={effectiveTrainers}
          showSeniorLeaders={showSeniorLeaders}
          metadata={metadata}
          currentDateTime={currentDateTime}
          variant="official"
        />

        {/* Compact Screenshot-Style Ranking Export Containers */}
        <RankingCardPoster
          id="ranking-poster-export-compact-leader"
          items={effectiveLeaders}
          title="TEAM LEADER RANKING"
          subTitle="Team Leader Ranking"
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          currentDateTime={currentDateTime}
          frameStyle={getExportFrameStyle()}
          showRoleBadge={false}
          variant="compact"
        />

        <RankingCardPoster
          id="ranking-poster-export-compact-trainer"
          items={effectiveTrainers}
          title="TEAM TRAINER RANKING"
          subTitle="Team Trainer Ranking"
          periodMonth={metadata.periodMonth}
          adminName={metadata.adminName}
          adminRole={metadata.adminRole}
          currentDateTime={currentDateTime}
          frameStyle={getExportFrameStyle()}
          showRoleBadge={false}
          variant="compact"
        />

        <PremiumCombinedPoster
          id="ranking-poster-export-compact-both"
          seniorLeaders={seniorLeaders}
          leaders={effectiveLeaders}
          trainers={effectiveTrainers}
          showSeniorLeaders={showSeniorLeaders}
          metadata={metadata}
          currentDateTime={currentDateTime}
          variant="compact"
        />

        {activeTab === 'both' ? (
          <PremiumCombinedPoster
            id="ranking-poster-export"
            seniorLeaders={seniorLeaders}
            leaders={effectiveLeaders}
            trainers={effectiveTrainers}
            showSeniorLeaders={showSeniorLeaders}
            metadata={metadata}
            currentDateTime={currentDateTime}
            variant={activeStyle}
          />
        ) : (
          <RankingCardPoster
            id="ranking-poster-export"
            items={displayItems}
            title={getMainTitleText()}
            subTitle={getSubTitleText()}
            periodMonth={metadata.periodMonth}
            adminName={metadata.adminName}
            adminRole={metadata.adminRole}
            currentDateTime={currentDateTime}
            frameStyle={getExportFrameStyle()}
            showRoleBadge={false}
            variant={activeStyle}
          />
        )}
      </div>

      {/* MANAGEMENT / EDIT TABLE FOR ADMIN (Dual Responsive: Mobile Cards + Desktop Table) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden no-print">
        <div className="px-4 py-3.5 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0F2942]" />
            <h3 className="text-sm font-bold text-slate-900">
              র‍্যাঙ্কিং সদস্য তালিকা ({displayItems.length} জন)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs font-semibold bg-[#0F2942] hover:bg-[#173A5C] text-white transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন সদস্য</span>
          </button>
        </div>

        {/* Mobile Touch Card List */}
        <div className="md:hidden divide-y divide-slate-200">
          {displayItems.map((item, idx) => (
            <div key={`manage-mob-${item.id}`} className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono text-[#0F2942] tabular-nums">
                    #{idx + 1}
                  </span>
                  <span className="text-sm font-bold text-slate-900 truncate">
                    {item.name}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                  <span>
                    {item.role === 'leader' ? 'টিম লিডার' : item.role === 'senior' ? 'সিনিয়র লিডার' : 'টিম ট্রেইনার'}
                  </span>
                  {item.emailOrPhone && <span className="truncate">• {item.emailOrPhone}</span>}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-bold font-mono text-[#14532D] tabular-nums px-2">
                  {item.convert}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="cursor-pointer w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50"
                  aria-label={`Edit ${item.name}`}
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setItemToDelete({ id: item.id, role: item.role as 'leader' | 'trainer' | 'senior', name: item.name })}
                  className="cursor-pointer w-10 h-10 rounded-lg border border-rose-200 bg-rose-50 flex items-center justify-center text-rose-700 hover:bg-rose-100"
                  aria-label={`Delete ${item.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px]">
                <th className="py-2.5 px-4">র‍্যাঙ্ক</th>
                <th className="py-2.5 px-4">নাম</th>
                <th className="py-2.5 px-4">পদবী</th>
                <th className="py-2.5 px-4 text-right">কনভার্ট সংখ্যা</th>
                <th className="py-2.5 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {displayItems.map((item, idx) => (
                <tr key={`manage-${item.id}`} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-4 font-bold font-mono text-[#0F2942] tabular-nums">
                    #{idx + 1}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    {item.name}
                    {item.emailOrPhone && (
                      <span className="block text-[11px] text-slate-500 font-normal">
                        {item.emailOrPhone}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 font-medium">
                    {item.role === 'leader' ? 'টিম লিডার' : item.role === 'senior' ? 'সিনিয়র টিম লিডার' : 'টিম ট্রেইনার'}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-[#14532D] text-sm tabular-nums">
                    {item.convert}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="cursor-pointer p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors"
                        title="Edit convert or details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setItemToDelete({ id: item.id, role: item.role as 'leader' | 'trainer' | 'senior', name: item.name })}
                        className="cursor-pointer p-1.5 rounded-md border border-rose-200 hover:bg-rose-50 text-rose-700 transition-colors"
                        title="Remove from ranking"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ADD MEMBER MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs no-print">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 max-w-md w-full shadow-xl text-slate-900 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-[#0F2942] flex items-center gap-2">
                <Plus className="w-4 h-4" />
                <span>র‍্যাঙ্কিংয়ে নতুন সদস্য যুক্ত করুন</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="cursor-pointer p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewItem} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-700 mb-1">সদস্যের নাম *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="যেমন: Shimu Akter"
                  className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#0F2942]"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">ইমেইল বা ফোন (ঐচ্ছিক)</label>
                <input
                  type="text"
                  name="emailOrPhone"
                  placeholder="যেমন: 01700000000"
                  className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#0F2942]"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">পদবী / রোল *</label>
                <select
                  name="role"
                  defaultValue={editingItem?.role || (activeTab === 'trainer' ? 'trainer' : 'leader')}
                  className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#0F2942]"
                >
                  <option value="leader">টিম লিডার</option>
                  <option value="trainer">টিম ট্রেইনার</option>
                  <option value="senior">সিনিয়র টিম লিডার</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">মোট কনভার্ট সংখ্যা *</label>
                <input
                  type="number"
                  name="convert"
                  defaultValue="0"
                  min="0"
                  step="1"
                  placeholder="যেমন: 31"
                  className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-slate-300 text-[#14532D] font-mono font-bold text-sm focus:outline-hidden focus:border-[#0F2942]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="cursor-pointer min-h-[40px] px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="cursor-pointer min-h-[40px] px-5 py-2 rounded-lg bg-[#0F2942] hover:bg-[#173A5C] text-white font-semibold"
                >
                  যোগ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MEMBER MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs no-print">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 max-w-md w-full shadow-xl text-slate-900 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-[#0F2942] flex items-center gap-2">
                <Edit2 className="w-4 h-4" />
                <span>র‍্যাঙ্কিং তথ্য এডিট করুন</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="cursor-pointer p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateItem} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-700 mb-1">নাম</label>
                <input
                  type="text"
                  name="name"
                  defaultValue={editingItem.name}
                  required
                  className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#0F2942]"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">ইমেইল বা ফোন</label>
                <input
                  type="text"
                  name="emailOrPhone"
                  defaultValue={editingItem.emailOrPhone || ''}
                  className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#0F2942]"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">পদবী / রোল *</label>
                <select
                  name="role"
                  defaultValue={editingItem.role}
                  className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-hidden focus:border-[#0F2942]"
                >
                  <option value="leader">টিম লিডার</option>
                  <option value="trainer">টিম ট্রেইনার</option>
                  <option value="senior">সিনিয়র টিম লিডার</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">কনভার্ট সংখ্যা</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    name="convert"
                    defaultValue={editingItem.convert}
                    min="0"
                    step="1"
                    className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-slate-300 text-[#14532D] font-mono font-bold text-sm focus:outline-hidden focus:border-[#0F2942]"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      const input = e.currentTarget.parentElement?.querySelector('input[name="convert"]') as HTMLInputElement;
                      if (input) input.value = '0';
                    }}
                    className="cursor-pointer min-h-[42px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-300 shrink-0"
                  >
                    ০ সেট
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const toDel = editingItem;
                    setEditingItem(null);
                    handleDeleteItem(toDel.id, toDel.role, toDel.name);
                  }}
                  className="cursor-pointer min-h-[40px] px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>বাদ দিন</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="cursor-pointer min-h-[40px] px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer min-h-[40px] px-5 py-2 rounded-lg bg-[#0F2942] hover:bg-[#173A5C] text-white font-semibold"
                  >
                    আপডেট করুন
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs no-print">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 max-w-sm w-full shadow-xl text-slate-900 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-950">র‍্যাঙ্কিং থেকে বাদ দিন</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  এই সদস্যকে তালিকা থেকে বাদ দিতে চান?
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs">
              <div className="font-bold text-slate-900 text-sm">{itemToDelete.name}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {itemToDelete.role === 'leader' ? 'টিম লিডার' : itemToDelete.role === 'senior' ? 'সিনিয়র টিম লিডার' : 'টিম ট্রেইনার'}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="cursor-pointer min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = itemToDelete;
                  setItemToDelete(null);
                  handleDeleteItem(target.id, target.role, target.name);
                }}
                className="cursor-pointer min-h-[40px] px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>হ্যাঁ, বাদ দিন</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
