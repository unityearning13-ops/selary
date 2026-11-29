import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface AdminSignatureMarkProps {
  width?: number;
  height?: number;
  className?: string;
  inkColor?: string;
  accentColor?: string;
}

/**
 * Refined calligraphic executive signature SVG ("Jihadul Islam").
 * Vector-based so it stays razor-sharp in HTML preview, PNG export, PDF export, and Print.
 */
export const AdminSignatureMark: React.FC<AdminSignatureMarkProps> = ({
  width = 216,
  height = 54,
  className = '',
  inkColor = '#0F2942',
  accentColor = '#1E40AF',
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 260 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Signature of Jihadul Islam"
    >
      {/* Capital J: top entry stroke, tall stem, graceful lower loop sweeping up into 'i' */}
      <path
        d="M16 18 C28 13, 44 12, 54 14 M39 14 C35 28, 31 44, 24 54 C19 61, 12 58, 15 49 C18 40, 32 35, 45 36"
        stroke={inkColor}
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 'ihadul' cursive flow: i stem, tall h, a, tall d, u, tall l */}
      <path
        d="M45 36 C47 31, 48 29, 49 35 C50 39, 53 38, 56 30 C60 20, 62 12, 60 13 C58 14, 57 27, 57 38 C59 31, 64 28, 66 34 C67 39, 71 38, 74 33 C77 29, 79 31, 78 36 C77 39, 73 39, 73 35 C73 31, 79 29, 82 35 C84 38, 89 35, 92 29 C96 20, 97 11, 95 12 C93 13, 91 27, 92 37 C94 39, 98 34, 100 30 C101 37, 105 38, 108 30 C109 37, 114 37, 118 27 C122 17, 123 11, 121 12 C119 13, 117 29, 120 37 C122 40, 127 37, 131 33"
        stroke={inkColor}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Crisp dot above 'i' */}
      <circle cx="49" cy="24" r="1.6" fill={inkColor} />

      {/* Capital I + 'slam': sweeping initial I, smooth s, tall l, a, three-arch m with tail */}
      <path
        d="M140 16 C145 13, 152 13, 155 15 M148 14 C144 26, 141 36, 139 42 C143 39, 148 34, 153 31 C156 30, 157 35, 153 38 C151 39, 154 38, 160 32 C166 24, 171 13, 169 13 C167 13, 164 28, 166 37 C168 40, 173 36, 176 32 C179 29, 182 31, 180 36 C178 39, 175 38, 176 34 C177 31, 182 30, 184 36 C186 38, 189 32, 192 31 C194 31, 194 37, 195 37 C197 37, 200 30, 203 31 C205 31, 205 37, 207 37 C209 37, 212 31, 215 32 C217 32, 218 37, 224 35 C231 33, 238 30, 244 29"
        stroke={inkColor}
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Executive pen underline sweep */}
      <path
        d="M28 53 C82 47, 162 45, 240 46"
        stroke={accentColor}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      <path
        d="M118 52 C156 50, 196 49, 224 50"
        stroke={inkColor}
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
    </svg>
  );
};

interface AdminVerificationProps {
  generatedDate?: string;
  generatedTime?: string;
  adminName?: string;
  adminRole?: string;
  compact?: boolean;
}

export const AdminVerification: React.FC<AdminVerificationProps> = ({
  generatedDate = '22 October 2026',
  generatedTime = '11:45:00 AM',
  adminName = 'JIHADUL ISLAM',
  adminRole = 'Admin',
  compact = false,
}) => {
  return (
    <div
      className={`${compact ? 'mt-4 pt-3' : 'mt-7 pt-5'} page-break-inside-avoid`}
      style={{ borderTop: compact ? '1px solid #CBD5E1' : '1.5px solid #94A3B8' }}
    >
      <div className="flex flex-row items-end justify-between gap-6 px-1">
        {/* Left Side: Clean Typographic Verification Record */}
        <div className={compact ? 'space-y-1 text-left' : 'space-y-1.5 text-left'} style={{ lineHeight: 1.4 }}>
          <div
            className={`inline-flex items-center gap-1.5 ${compact ? 'text-[11px]' : 'text-xs'} font-bold whitespace-nowrap`}
            style={{ color: compact ? '#33475B' : '#14532D', lineHeight: 1.4 }}
          >
            <CheckCircle2
              className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0`}
              style={{ color: compact ? '#33475B' : '#166534' }}
            />
            <span>Verified &amp; Approved by Authorized Administrator</span>
          </div>

          <div
            className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-medium tabular-nums whitespace-nowrap`}
            style={{ color: '#475569', lineHeight: 1.4 }}
          >
            <span>
              Generated Date: <strong style={{ color: '#0F172A' }}>{generatedDate}</strong>
            </span>
            <span className="mx-2" style={{ color: '#94A3B8' }}>·</span>
            <span>
              Time: <strong style={{ color: '#0F172A' }}>{generatedTime}</strong>
            </span>
          </div>

          <div
            className={`${compact ? 'text-[9.5px]' : 'text-[10px]'} font-semibold uppercase whitespace-nowrap`}
            style={{ color: '#64748B', letterSpacing: '0.03em', lineHeight: 1.4 }}
          >
            Unity Earning E-Learning Platform · Official Payroll Statement
          </div>
        </div>

        {/* Right Side: Calligraphic Admin Signature & Designation */}
        <div className={`flex flex-col items-center text-center ${compact ? 'min-w-[230px]' : 'min-w-[260px]'} shrink-0`}>
          <div className={`${compact ? 'h-11' : 'h-14'} flex items-center justify-center select-none mb-0.5`}>
            <AdminSignatureMark
              width={compact ? 176 : 216}
              height={compact ? 44 : 54}
              inkColor={compact ? '#1E293B' : '#0F2942'}
              accentColor={compact ? '#475569' : '#1E40AF'}
            />
          </div>

          <div
            className={`${compact ? 'w-56' : 'w-64'} h-[1.5px] ${compact ? 'mb-1.5' : 'mb-2'}`}
            style={{ backgroundColor: '#334155' }}
          />

          <div
            className={`${compact ? 'text-[11px]' : 'text-xs'} font-bold uppercase whitespace-nowrap`}
            style={{ color: '#0F172A', letterSpacing: '0.04em', lineHeight: 1.4 }}
          >
            {adminName}
          </div>
          <div
            className={`${compact ? 'text-[9.5px]' : 'text-[10.5px]'} font-semibold uppercase whitespace-nowrap mt-0.5`}
            style={{ color: '#475569', letterSpacing: '0.02em', lineHeight: 1.4 }}
          >
            {adminRole || 'Admin'} · Unity Earning E-Learning Platform
          </div>
        </div>
      </div>
    </div>
  );
};
