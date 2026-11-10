import React, { useState, useEffect } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Pause,
  Play,
  Sparkles,
  Star,
  Terminal,
} from 'lucide-react';
import { Project } from '../types/project';
import { projects } from '../lib/site-data';
import { useLanguage } from '../context/language-context';

export interface ProjectVisualMeta {
  indexNum: string;
  accent: string;
  accentDark: string;
  accentBg: string;
  accentBorder: string;
  metricValue: string;
  metricLabel: string;
  metricLabelBn: string;
  archTag: string;
  archTagBn: string;
  latencyOrStat: string;
}

export const PROJECT_VISUAL_META: Record<string, ProjectVisualMeta> = {
  shopixxobd: {
    indexNum: '01',
    accent: '#B86B35',
    accentDark: '#D89D70',
    accentBg: 'rgba(184, 107, 53, 0.12)',
    accentBorder: 'rgba(184, 107, 53, 0.34)',
    metricValue: '99.9%',
    metricLabel: 'Edge Cache Hit',
    metricLabelBn: 'এজ ক্যাশ হিট',
    archTag: 'Multi-Vendor SSR · Edge Commerce',
    archTagBn: 'মাল্টি-ভেন্ডর এসএসআর · এজ কমার্স',
    latencyOrStat: 'TTFB < 38ms',
  },
  tradingspark: {
    indexNum: '02',
    accent: '#438A60',
    accentDark: '#58B37C',
    accentBg: 'rgba(67, 138, 96, 0.12)',
    accentBorder: 'rgba(67, 138, 96, 0.34)',
    metricValue: '< 12ms',
    metricLabel: 'Backtest Tick Engine',
    metricLabelBn: 'ব্যাকটেস্ট টিক ইঞ্জিন',
    archTag: 'Vectorized Alpha · Signal Pipeline',
    archTagBn: 'ভেক্টরাইজড আলফা · সিগন্যাল পাইপলাইন',
    latencyOrStat: '10k Candles/s',
  },
  'tender-package-builder': {
    indexNum: '03',
    accent: '#8C5233',
    accentDark: '#CFA07A',
    accentBg: 'rgba(140, 82, 51, 0.12)',
    accentBorder: 'rgba(140, 82, 51, 0.34)',
    metricValue: '10×',
    metricLabel: 'Dossier Compilation',
    metricLabelBn: 'ডসিয়ার কম্পাইলেশন',
    archTag: 'Bilingual AST · PDF Automation',
    archTagBn: 'দ্বিভাষিক এএসটি · পিডিএফ অটোমেশন',
    latencyOrStat: 'Zero-Error BoQ',
  },
  'iot-energy-monitor': {
    indexNum: '04',
    accent: '#C27838',
    accentDark: '#E2A86B',
    accentBg: 'rgba(194, 120, 56, 0.12)',
    accentBorder: 'rgba(194, 120, 56, 0.34)',
    metricValue: '50 Hz',
    metricLabel: 'MQTT Telemetry Stream',
    metricLabelBn: 'এমকিউটিটি টেলিমেট্রি স্ট্রিম',
    archTag: 'ESP32 Firmware · Real-Time Grid',
    archTagBn: 'ইএসপি৩২ ফার্মওয়্যার · রিয়েল-টাইম গ্রিড',
    latencyOrStat: 'RMS ±0.4%',
  },
  'banglish-compiler': {
    indexNum: '05',
    accent: '#6E452F',
    accentDark: '#D89D70',
    accentBg: 'rgba(110, 69, 47, 0.12)',
    accentBorder: 'rgba(110, 69, 47, 0.34)',
    metricValue: '0-Dep',
    metricLabel: 'Recursive-Descent AST',
    metricLabelBn: 'রিকার্সিভ-ডিসেন্ট এএসটি',
    archTag: 'Custom Lexer · JS Bytecode Emitter',
    archTagBn: 'কাস্টম লেক্সার · জেএস ট্রান্সপাইলার',
    latencyOrStat: 'O(n) Parse',
  },
  synapse: {
    indexNum: '06',
    accent: '#A65E3A',
    accentDark: '#E5B087',
    accentBg: 'rgba(166, 94, 58, 0.12)',
    accentBorder: 'rgba(166, 94, 58, 0.34)',
    metricValue: 'FSRS-4',
    metricLabel: 'Active Recall Graph',
    metricLabelBn: 'অ্যাক্টিভ রিকল গ্রাফ',
    archTag: 'Bidirectional Wiki · Local-First Sync',
    archTagBn: 'দ্বিমুখী উইকি · লোকাল-ফার্স্ট সিঙ্ক',
    latencyOrStat: 'Sub-5ms Search',
  },
};

export function getProjectVisualMeta(projectId: string, fallbackIndex = 0): ProjectVisualMeta {
  const projectItem = projects.find((p) => p.id === projectId);
  const base = PROJECT_VISUAL_META[projectId] || {
    indexNum: String(fallbackIndex + 1).padStart(2, '0'),
    accent: '#B86B35',
    accentDark: '#D89D70',
    accentBg: 'rgba(184, 107, 53, 0.12)',
    accentBorder: 'rgba(184, 107, 53, 0.34)',
    metricValue: '100%',
    metricLabel: 'Production Grade',
    metricLabelBn: 'প্রোডাকশন গ্রেড',
    archTag: 'Full-Stack Architecture',
    archTagBn: 'ফুল-স্ট্যাক আর্কিটেকচার',
    latencyOrStat: 'LIVE',
  };

  if (!projectItem) return base;

  return {
    ...base,
    metricValue: projectItem.metricValue || base.metricValue,
    metricLabel: projectItem.metricLabel || base.metricLabel,
    archTag: projectItem.archTag || base.archTag,
    latencyOrStat: projectItem.latencyOrStat || base.latencyOrStat,
  };
}

/**
 * Custom GiKPiK-inspired SVG Architectural Schematic Plate (.xp-plate)
 * Harmonized with the portfolio's warm parchment/espresso/copper theme in both Light and Dark mode.
 */
export const ProjectArchitecturePlate: React.FC<{
  projectId: string;
  accent?: string;
  className?: string;
}> = ({ projectId, accent, className = '' }) => {
  const meta = getProjectVisualMeta(projectId);
  const strokeColor = accent || meta.accent;

  return (
    <div
      className={`relative overflow-hidden bg-[#F3ECE0] dark:bg-[#171411] border border-[#DFD5C7] dark:border-[#342C25] text-[#171512] dark:text-[#F5EFE6] xp-plate-chamfer select-none ${className}`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 82% 18%, rgba(189, 135, 93, 0.14), transparent 55%), linear-gradient(rgba(110, 69, 47, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(110, 69, 47, 0.06) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 24px 24px, 24px 24px',
      }}
    >
      {/* Subtle ambient glow matching warm copper/sage accent */}
      <div
        className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl opacity-25 dark:opacity-30"
        style={{ backgroundColor: strokeColor }}
      />

      {/* Top HUD Telemetry Bar */}
      <div className="relative z-10 flex items-center justify-between px-3.5 pt-2.5 pb-1 text-[10px] font-mono tracking-wider text-[#5C554E] dark:text-[#B8AFA4] border-b border-[#DFD5C7] dark:border-[#2E2721]">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: strokeColor }}
          />
          <span className="font-bold text-[#171512] dark:text-[#F5EFE6]">
            SYS::{projectId.toUpperCase().slice(0, 12)}
          </span>
        </span>
        <span
          className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-[#E6DDD0]/80 dark:bg-[#26211D] text-[#6E452F] dark:text-[#D89D70]"
        >
          {meta.latencyOrStat}
        </span>
      </div>

      {/* Domain-Specific SVG Schematic using currentColor & theme-harmonized copper/sage strokes */}
      <svg
        viewBox="0 0 360 170"
        className="w-full h-auto block text-[#171512] dark:text-[#F5EFE6]"
        fill="none"
        aria-hidden="true"
      >
        {projectId === 'shopixxobd' && (
          <g stroke={strokeColor} strokeWidth="1.4">
            <rect
              x="20"
              y="18"
              width="142"
              height="106"
              rx="6"
              fill="rgba(189, 135, 93, 0.07)"
              strokeOpacity="0.65"
            />
            <line x1="20" y1="34" x2="162" y2="34" strokeOpacity="0.35" />
            <circle cx="30" cy="26" r="2.2" fill={strokeColor} />
            <circle cx="38" cy="26" r="2.2" fill={strokeColor} fillOpacity="0.45" />
            <circle cx="46" cy="26" r="2.2" fill={strokeColor} fillOpacity="0.25" />
            <rect
              x="30"
              y="44"
              width="56"
              height="32"
              rx="3"
              fill={strokeColor}
              fillOpacity="0.16"
              strokeOpacity="0.75"
            />
            <rect
              x="94"
              y="44"
              width="56"
              height="32"
              rx="3"
              fill="rgba(189, 135, 93, 0.06)"
              strokeOpacity="0.45"
            />
            <rect
              x="30"
              y="84"
              width="120"
              height="28"
              rx="3"
              fill="rgba(189, 135, 93, 0.05)"
              strokeOpacity="0.5"
            />
            <path d="M162 60 C 195 60, 200 40, 232 40" strokeOpacity="0.4" />
            <path
              d="M162 60 C 195 60, 200 40, 232 40"
              className="xp-data-stream"
              strokeWidth="2"
            />
            <path d="M162 96 C 195 96, 200 116, 232 116" strokeOpacity="0.4" />
            <path
              d="M162 96 C 195 96, 200 116, 232 116"
              className="xp-data-stream"
              strokeWidth="2"
            />
            <rect
              x="232"
              y="22"
              width="106"
              height="38"
              rx="6"
              fill={strokeColor}
              fillOpacity="0.14"
            />
            <text
              x="244"
              y="39"
              fill="currentColor"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              EDGE SSR CACHE
            </text>
            <text
              x="244"
              y="51"
              fill={strokeColor}
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              HIT RATIO 99.9%
            </text>
            <rect
              x="232"
              y="96"
              width="106"
              height="38"
              rx="6"
              fill="rgba(189, 135, 93, 0.07)"
              strokeOpacity="0.65"
            />
            <text
              x="244"
              y="113"
              fill="currentColor"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              VENDOR LEDGER
            </text>
            <text
              x="244"
              y="125"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="8.5"
              fontFamily="monospace"
              stroke="none"
            >
              ACID TX · STRIPE
            </text>
            <circle cx="162" cy="60" r="4" fill={strokeColor} className="xp-node-pulse" />
            <circle cx="162" cy="96" r="4" fill={strokeColor} className="xp-node-pulse" />
            <text
              x="20"
              y="150"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="9"
              fontFamily="monospace"
              stroke="none"
            >
              NEXT.JS + POSTGRESQL + REDIS EDGE CLUSTER
            </text>
          </g>
        )}

        {projectId === 'tradingspark' && (
          <g stroke={strokeColor} strokeWidth="1.4">
            <rect
              x="20"
              y="16"
              width="320"
              height="114"
              rx="6"
              fill="rgba(189, 135, 93, 0.06)"
              strokeOpacity="0.4"
            />
            <line
              x1="20"
              y1="54"
              x2="340"
              y2="54"
              strokeOpacity="0.2"
              strokeDasharray="3 3"
            />
            <line
              x1="20"
              y1="92"
              x2="340"
              y2="92"
              strokeOpacity="0.2"
              strokeDasharray="3 3"
            />
            {[
              { x: 42, top: 76, bot: 108, bTop: 84, bH: 16, bull: false },
              { x: 68, top: 64, bot: 102, bTop: 72, bH: 20, bull: true },
              { x: 94, top: 52, bot: 88, bTop: 58, bH: 22, bull: true },
              { x: 120, top: 58, bot: 96, bTop: 66, bH: 18, bull: false },
              { x: 146, top: 44, bot: 82, bTop: 50, bH: 22, bull: true },
              { x: 172, top: 36, bot: 74, bTop: 42, bH: 20, bull: true },
              { x: 198, top: 48, bot: 84, bTop: 54, bH: 16, bull: false },
              { x: 224, top: 30, bot: 68, bTop: 36, bH: 22, bull: true },
              { x: 250, top: 24, bot: 58, bTop: 28, bH: 20, bull: true },
            ].map((c, i) => (
              <g key={i}>
                <line x1={c.x} y1={c.top} x2={c.x} y2={c.bot} strokeOpacity="0.65" />
                <rect
                  x={c.x - 5}
                  y={c.bTop}
                  width="10"
                  height={c.bH}
                  rx="1.5"
                  fill={c.bull ? strokeColor : '#BD875D'}
                  fillOpacity={c.bull ? 0.55 : 0.25}
                />
              </g>
            ))}
            <path
              d="M 32 96 Q 82 78, 128 68 T 218 44 T 324 28"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.2"
              className="xp-data-stream"
            />
            <circle cx="224" cy="42" r="5.5" fill={strokeColor} className="xp-node-pulse" />
            <rect
              x="264"
              y="66"
              width="66"
              height="48"
              rx="5"
              fill="rgba(189, 135, 93, 0.12)"
              strokeOpacity="0.7"
            />
            <text
              x="272"
              y="82"
              fill={strokeColor}
              fontSize="9"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              SHARPE 2.41
            </text>
            <text
              x="272"
              y="95"
              fill="currentColor"
              fontSize="8"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              WIN: 68.4%
            </text>
            <text
              x="272"
              y="107"
              fill="currentColor"
              fillOpacity="0.7"
              fontSize="7.5"
              fontFamily="monospace"
              stroke="none"
            >
              DD: -4.1%
            </text>
            <text
              x="20"
              y="150"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="9"
              fontFamily="monospace"
              stroke="none"
            >
              PYTHON FASTAPI · PANDAS VECTOR BACKTEST ENGINE
            </text>
          </g>
        )}

        {projectId === 'tender-package-builder' && (
          <g stroke={strokeColor} strokeWidth="1.4">
            <rect
              x="22"
              y="24"
              width="88"
              height="34"
              rx="5"
              fill="rgba(189, 135, 93, 0.08)"
              strokeOpacity="0.6"
            />
            <text
              x="32"
              y="40"
              fill="currentColor"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              EN / BN SCHEMA
            </text>
            <text
              x="32"
              y="51"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="7.5"
              fontFamily="monospace"
              stroke="none"
            >
              UTF-8 + Bijoy/Uni
            </text>

            <rect
              x="22"
              y="76"
              width="88"
              height="34"
              rx="5"
              fill="rgba(189, 135, 93, 0.08)"
              strokeOpacity="0.6"
            />
            <text
              x="32"
              y="92"
              fill="currentColor"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              BOQ VALIDATOR
            </text>
            <text
              x="32"
              y="103"
              fill={strokeColor}
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              100% Rule Match
            </text>

            <path d="M110 41 C 140 41, 140 67, 168 67" strokeOpacity="0.5" />
            <path d="M110 93 C 140 93, 140 67, 168 67" strokeOpacity="0.5" />
            <path
              d="M110 41 C 140 41, 140 67, 232 67"
              className="xp-data-stream"
              strokeWidth="2"
            />

            <circle cx="178" cy="67" r="18" fill={strokeColor} fillOpacity="0.16" />
            <circle cx="178" cy="67" r="5" fill={strokeColor} className="xp-node-pulse" />

            <rect
              x="238"
              y="26"
              width="96"
              height="96"
              rx="6"
              fill="rgba(189, 135, 93, 0.06)"
              strokeOpacity="0.4"
            />
            <rect
              x="230"
              y="20"
              width="96"
              height="96"
              rx="6"
              fill="rgba(189, 135, 93, 0.12)"
              strokeOpacity="0.85"
            />
            <line x1="244" y1="38" x2="296" y2="38" strokeWidth="2" />
            <line x1="244" y1="50" x2="310" y2="50" strokeOpacity="0.45" />
            <line x1="244" y1="60" x2="304" y2="60" strokeOpacity="0.45" />
            <rect
              x="244"
              y="72"
              width="66"
              height="28"
              rx="3"
              fill={strokeColor}
              fillOpacity="0.18"
            />
            <text
              x="252"
              y="90"
              fill={strokeColor}
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              PDF SEALED ✓
            </text>
            <text
              x="22"
              y="150"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="9"
              fontFamily="monospace"
              stroke="none"
            >
              BILINGUAL DOSSIER COMPILER · AUTOMATED COMPLIANCE
            </text>
          </g>
        )}

        {projectId === 'iot-energy-monitor' && (
          <g stroke={strokeColor} strokeWidth="1.4">
            <rect
              x="20"
              y="18"
              width="204"
              height="106"
              rx="6"
              fill="rgba(189, 135, 93, 0.06)"
              strokeOpacity="0.5"
            />
            <line
              x1="20"
              y1="71"
              x2="224"
              y2="71"
              strokeOpacity="0.25"
              strokeDasharray="4 4"
            />
            <path
              d="M 28 71 Q 48 24, 68 71 T 108 71 T 148 71 T 188 71 T 218 71"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.2"
              className="xp-data-stream"
            />
            <path
              d="M 28 71 Q 48 104, 68 71 T 108 71 T 148 71 T 188 71 T 218 71"
              fill="none"
              stroke={strokeColor}
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            <circle cx="286" cy="62" r="38" strokeOpacity="0.22" strokeWidth="5" />
            <circle
              cx="286"
              cy="62"
              r="38"
              stroke={strokeColor}
              strokeWidth="5"
              strokeDasharray="175 240"
              strokeLinecap="round"
            />
            <text
              x="265"
              y="60"
              fill="currentColor"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              231.4V
            </text>
            <text
              x="268"
              y="74"
              fill={strokeColor}
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              4.82 kW
            </text>
            <circle cx="286" cy="116" r="4" fill={strokeColor} className="xp-node-pulse" />
            <text
              x="20"
              y="150"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="9"
              fontFamily="monospace"
              stroke="none"
            >
              ESP32 C++ FIRMWARE · MQTT BROKER · LIVE ANOMALY ALERT
            </text>
          </g>
        )}

        {projectId === 'banglish-compiler' && (
          <g stroke={strokeColor} strokeWidth="1.4">
            <rect
              x="18"
              y="24"
              width="96"
              height="88"
              rx="6"
              fill="rgba(189, 135, 93, 0.07)"
              strokeOpacity="0.6"
            />
            <text
              x="28"
              y="42"
              fill={strokeColor}
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              dhoro x = 42;
            </text>
            <text
              x="28"
              y="56"
              fill="currentColor"
              fontSize="8"
              fontFamily="monospace"
              stroke="none"
            >
              jodi (x &gt; 10) &#123;
            </text>
            <text
              x="34"
              y="70"
              fill="currentColor"
              fillOpacity="0.7"
              fontSize="8"
              fontFamily="monospace"
              stroke="none"
            >
              dekhao(x);
            </text>
            <text
              x="28"
              y="84"
              fill="currentColor"
              fontSize="8"
              fontFamily="monospace"
              stroke="none"
            >
              &#125;
            </text>
            <text
              x="28"
              y="102"
              fill={strokeColor}
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              [LEXER TOKENS]
            </text>

            <line
              x1="114"
              y1="68"
              x2="152"
              y2="68"
              className="xp-data-stream"
              strokeWidth="1.8"
            />
            <circle cx="192" cy="34" r="12" fill={strokeColor} fillOpacity="0.18" />
            <text
              x="183"
              y="37"
              fill="currentColor"
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              AST
            </text>
            <line x1="192" y1="46" x2="162" y2="82" strokeOpacity="0.65" />
            <line x1="192" y1="46" x2="222" y2="82" strokeOpacity="0.65" />
            <circle cx="162" cy="92" r="10" fill="rgba(189, 135, 93, 0.1)" />
            <circle cx="222" cy="92" r="10" fill={strokeColor} fillOpacity="0.18" />
            <circle cx="192" cy="34" r="3.5" fill={strokeColor} className="xp-node-pulse" />

            <rect
              x="256"
              y="24"
              width="86"
              height="88"
              rx="6"
              fill="rgba(189, 135, 93, 0.07)"
              strokeOpacity="0.6"
            />
            <text
              x="266"
              y="44"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="8"
              fontFamily="monospace"
              stroke="none"
            >
              // JS Target
            </text>
            <text
              x="266"
              y="60"
              fill="currentColor"
              fontSize="8.5"
              fontFamily="monospace"
              stroke="none"
            >
              let x = 42;
            </text>
            <text
              x="266"
              y="76"
              fill={strokeColor}
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              console.log(x)
            </text>
            <text
              x="266"
              y="100"
              fill="#438A60"
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              0 ERRORS · 1.2ms
            </text>
            <text
              x="18"
              y="150"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="9"
              fontFamily="monospace"
              stroke="none"
            >
              TOKENIZER → RECURSIVE-DESCENT PARSER → JS TRANSPILER
            </text>
          </g>
        )}

        {projectId === 'synapse' && (
          <g stroke={strokeColor} strokeWidth="1.4">
            <line x1="68" y1="46" x2="144" y2="36" strokeOpacity="0.4" />
            <line x1="68" y1="46" x2="112" y2="98" strokeOpacity="0.4" />
            <line
              x1="144"
              y1="36"
              x2="212"
              y2="68"
              className="xp-data-stream"
              strokeWidth="1.8"
            />
            <line x1="112" y1="98" x2="212" y2="68" strokeOpacity="0.45" />
            <line
              x1="212"
              y1="68"
              x2="294"
              y2="42"
              className="xp-data-stream"
              strokeWidth="1.8"
            />
            <line x1="212" y1="68" x2="288" y2="104" strokeOpacity="0.45" />

            <circle cx="68" cy="46" r="9" fill="rgba(189, 135, 93, 0.12)" />
            <circle cx="144" cy="36" r="11" fill={strokeColor} fillOpacity="0.18" />
            <circle cx="112" cy="98" r="8" fill="rgba(189, 135, 93, 0.12)" />
            <circle cx="212" cy="68" r="15" fill={strokeColor} fillOpacity="0.22" />
            <circle cx="212" cy="68" r="5" fill={strokeColor} className="xp-node-pulse" />
            <circle cx="294" cy="42" r="11" fill={strokeColor} fillOpacity="0.16" />
            <circle cx="288" cy="104" r="9" fill="rgba(189, 135, 93, 0.12)" />

            <text
              x="192"
              y="102"
              fill="currentColor"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              stroke="none"
            >
              FSRS-4 CORE
            </text>
            <text
              x="20"
              y="150"
              fill="currentColor"
              fillOpacity="0.65"
              fontSize="9"
              fontFamily="monospace"
              stroke="none"
            >
              BIDIRECTIONAL GRAPH · SPACED REPETITION MEMORY ENGINE
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

interface InteractiveProjectDeckProps {
  items: Project[];
  onSelectProject: (project: Project) => void;
  failedImages: Record<string, boolean>;
  onImageError: (projectId: string) => void;
}

/**
 * GiKPiK-inspired Horizontal Expanding Accordion Showcase Deck (.xp-wrap)
 * Styled natively in the portfolio's warm cream, paper, roasted brown, and copper theme.
 */
export const InteractiveProjectDeck: React.FC<InteractiveProjectDeckProps> = ({
  items,
  onSelectProject,
  failedImages,
  onImageError,
}) => {
  const { t, language } = useLanguage();
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [visualMode, setVisualMode] = useState<'composite' | 'schematic' | 'screenshot'>(
    'composite'
  );

  const safeIndex = activeIndex >= items.length ? 0 : activeIndex;

  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, items.length, safeIndex]);

  if (items.length === 0) return null;

  return (
    <div
      className="xp-deck-wrap space-y-3"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top Deck Telemetry & Visual Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EFE7DA] dark:bg-[#241F1B] border border-[#E2D8C8] dark:border-[#342C25] text-[#171512] dark:text-[#F5EFE6] font-bold">
            <Sparkles className="w-3 h-3 text-[#B86B35] dark:text-[#D89D70]" />
            <span>
              {language === 'bn'
                ? 'ইন্টারঅ্যাক্টিভ প্রজেক্ট ডেক — যেকোনো প্যানেলে ক্লিক বা হোভার করুন'
                : 'INTERACTIVE SHOWCASE DECK · CLICK OR HOVER ANY SPINE'}
            </span>
          </span>
          <span className="hidden md:inline text-[#716B64] dark:text-[#8E857B]">
            ({String(safeIndex + 1).padStart(2, '0')} /{' '}
            {String(items.length).padStart(2, '0')})
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Visual Stage Mode Switcher */}
          <div
            role="group"
            aria-label="Project visual preview mode"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#EAE2D6]/85 dark:bg-[#241F1B] border border-[#DDD3C4] dark:border-[#332B24]"
          >
            {(
              [
                { id: 'composite', label: language === 'bn' ? 'হাইব্রিড' : 'Hybrid HUD' },
                { id: 'schematic', label: language === 'bn' ? 'স্কিম্যাটিক' : 'Blueprint' },
                { id: 'screenshot', label: language === 'bn' ? 'স্ক্রিনশট' : 'Live UI' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setVisualMode(mode.id)}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold transition-colors cursor-pointer ${
                  visualMode === mode.id
                    ? 'bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                    : 'text-[#5C554E] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={
              isPaused ? 'Resume project deck auto-cycle' : 'Pause project deck auto-cycle'
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAE2D6]/85 dark:bg-[#241F1B] border border-[#DDD3C4] dark:border-[#332B24] text-[10.5px] font-bold text-[#2B2620] dark:text-[#D8CFC3] hover:border-[#B86B35] dark:hover:border-[#D89D70] transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>
              {isPaused
                ? language === 'bn'
                  ? 'চালু'
                  : 'Auto'
                : language === 'bn'
                  ? 'বিরতি'
                  : 'Cycling'}
            </span>
          </button>
        </div>
      </div>

      {/* Horizontal Expanding Accordion Container (Desktop flex-row, Mobile stacked accordion) */}
      <div className="flex flex-col lg:flex-row gap-2.5 lg:h-[490px] w-full">
        {items.map((project, idx) => {
          const isOpen = idx === safeIndex;
          const meta = getProjectVisualMeta(project.id, idx);
          const localized = t.projectsSection.items[project.id];
          const description = localized?.description || project.description;
          const highlights = (localized?.highlights || project.highlights).slice(0, 3);

          return (
            <article
              key={project.id}
              onClick={() => {
                if (!isOpen) setActiveIndex(idx);
              }}
              onMouseEnter={() => setActiveIndex(idx)}
              className={`xp-accordion-item xp-card-chamfer relative overflow-hidden rounded-2xl border flex flex-col justify-between ${
                isOpen
                  ? 'lg:flex-[5.4_1_0%] bg-[#FBF7F0] dark:bg-[#1B1815] border-[#C9B9A3] dark:border-[#42372E] text-[#171512] dark:text-[#F5EFE6] shadow-xl cursor-default'
                  : 'lg:flex-[0.82_1_0%] bg-[#EFE8DC] dark:bg-[#221D19] border-[#DFD5C7] dark:border-[#2E2721] hover:border-[#B86B35] dark:hover:border-[#D89D70] text-[#171512] dark:text-[#F5EFE6] cursor-pointer'
              }`}
            >
              {/* Top Ambient Radial Highlight when Open */}
              {isOpen && (
                <div
                  className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-15 dark:opacity-20"
                  style={{ backgroundColor: meta.accent }}
                />
              )}

              {/* COLLAPSED SPINE VIEW (Desktop vertical spine / Mobile compact bar) */}
              {!isOpen && (
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-expanded={false}
                  aria-label={`Expand ${project.name} showcase`}
                  className="w-full h-full p-3.5 sm:p-4 flex lg:flex-col items-center justify-between gap-3 text-left cursor-pointer"
                >
                  {/* Top Index Badge */}
                  <div className="flex items-center lg:flex-col gap-2">
                    <span className="text-xs font-mono font-extrabold tracking-widest px-2 py-0.5 rounded-md tabular-nums bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]">
                      {meta.indexNum}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full hidden lg:inline-block"
                      style={{ backgroundColor: meta.accent }}
                    />
                  </div>

                  {/* Rotated Spine Title on Desktop, Horizontal on Mobile */}
                  <div className="flex-1 flex items-center lg:justify-center overflow-hidden">
                    <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6] truncate lg:[writing-mode:vertical-rl] lg:rotate-180 lg:whitespace-nowrap lg:max-h-[260px]">
                      {project.name}
                    </span>
                  </div>

                  {/* Bottom Category & Stars Pill */}
                  <div className="flex lg:flex-col items-center gap-1.5 text-[10.5px] font-mono text-[#5C554E] dark:text-[#A89F94]">
                    <span className="px-2 py-0.5 rounded bg-[#E4DBD0] dark:bg-[#2C251F] text-[#3E3933] dark:text-[#D8CFC3] font-bold uppercase">
                      {project.category}
                    </span>
                    <span className="inline-flex items-center gap-0.5 tabular-nums font-bold">
                      <Star className="w-3 h-3 text-[#B86B35] dark:text-[#D89D70] fill-[#B86B35] dark:fill-[#D89D70]" />
                      {project.stars}
                    </span>
                  </div>
                </button>
              )}

              {/* EXPANDED SHOWCASE STAGE */}
              {isOpen && (
                <div className="relative z-10 flex flex-col justify-between h-full p-5 sm:p-6 lg:p-7 gap-4">
                  {/* Top Header Row inside Expanded Panel */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DDD0] dark:border-[#2E2721] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-1 rounded-md text-xs font-mono font-extrabold tracking-wider tabular-nums bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]">
                        {meta.indexNum}
                      </span>
                      <span className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#6E452F] dark:text-[#D89D70]">
                        {t.projectsSection.categories[project.category] || project.category} ·{' '}
                        {language === 'bn' ? meta.archTagBn : meta.archTag}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] border border-[#E2D8C8] dark:border-[#38302A] text-[#3F3933] dark:text-[#E5DCD0] text-[11px] font-mono font-semibold">
                        {project.language}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] border border-[#E2D8C8] dark:border-[#38302A] text-[#171512] dark:text-[#F5EFE6] text-xs font-bold tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#B86B35] dark:text-[#D89D70] fill-[#B86B35] dark:fill-[#D89D70]" />
                        {project.stars} {t.projectsSection.starsSuffix}
                      </span>
                    </div>
                  </div>

                  {/* Center 2-Column Content + Visual Stage */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-center my-auto">
                    {/* Left Column: Project Story, Highlights & Metric Badge */}
                    <div className="xl:col-span-6 space-y-3.5">
                      <div>
                        <div className="text-[10.5px] font-mono font-bold uppercase tracking-widest mb-1 text-[#B86B35] dark:text-[#D89D70]">
                          {localized?.statusLabel || project.status}
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6] leading-tight">
                          {project.name}
                        </h3>
                        <p className="text-xs sm:text-[13.5px] text-[#4A443D] dark:text-[#C8BEB3] leading-relaxed mt-1.5">
                          {description}
                        </p>
                      </div>

                      {/* Architectural Highlights */}
                      <ul className="space-y-1.5 pt-0.5">
                        {highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs text-[#3E3933] dark:text-[#D6CCC0]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#438A60] dark:text-[#4EA470]" />
                            <span className="line-clamp-1">{item}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Key Engineering Metric Callout + Tech Tags */}
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <div className="px-3 py-1.5 rounded-xl border border-[#DFD5C7] dark:border-[#3A312A] bg-[#F4EEE5] dark:bg-[#25201B] flex items-center gap-2.5">
                          <span className="text-base font-extrabold font-mono tabular-nums text-[#6E452F] dark:text-[#D89D70]">
                            {meta.metricValue}
                          </span>
                          <span className="text-[10.5px] font-semibold text-[#3E3933] dark:text-[#D8CFC3] leading-tight">
                            {language === 'bn' ? meta.metricLabelBn : meta.metricLabel}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-1 rounded-md bg-[#EFE7DA] dark:bg-[#2A241E] border border-[#E2D8C8] dark:border-[#362E27] text-[#3F3933] dark:text-[#D8CFC3] text-[11px] font-semibold"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Interactive Visual Stage (Hybrid HUD / Schematic / Screenshot) */}
                    <div className="xl:col-span-6">
                      {visualMode === 'schematic' && (
                        <div
                          onClick={() => onSelectProject(project)}
                          className="cursor-pointer group"
                        >
                          <ProjectArchitecturePlate
                            projectId={project.id}
                            accent={meta.accent}
                            className="shadow-md group-hover:border-[#B86B35] dark:group-hover:border-[#D89D70] transition-colors"
                          />
                        </div>
                      )}

                      {visualMode === 'screenshot' && (
                        <div
                          onClick={() => onSelectProject(project)}
                          className="relative h-[220px] sm:h-[240px] rounded-xl overflow-hidden border border-[#DFD5C7] dark:border-[#342C25] bg-[#191614] cursor-pointer group xp-plate-chamfer"
                        >
                          {!failedImages[project.id] ? (
                            <img
                              src={project.image}
                              alt={`${project.name} preview`}
                              referrerPolicy="no-referrer"
                              onError={() => onImageError(project.id)}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <ProjectArchitecturePlate
                              projectId={project.id}
                              accent={meta.accent}
                              className="h-full"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#171512]/80 via-transparent to-transparent" />
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-[#F5EFE6]">
                            <span className="font-mono text-[10.5px] px-2.5 py-0.5 rounded bg-[#171512]/85 border border-white/15">
                              {project.name} · Live Interface
                            </span>
                            <span className="px-3 py-1 rounded-full text-[10.5px] font-bold bg-[#D89D70] text-[#171512]">
                              Inspect →
                            </span>
                          </div>
                        </div>
                      )}

                      {visualMode === 'composite' && (
                        <div
                          onClick={() => onSelectProject(project)}
                          className="relative cursor-pointer group"
                        >
                          {/* Primary Animated SVG Architecture Plate */}
                          <ProjectArchitecturePlate
                            projectId={project.id}
                            accent={meta.accent}
                            className="shadow-md group-hover:border-[#B86B35] dark:group-hover:border-[#D89D70] transition-colors"
                          />

                          {/* Floating Live Screenshot PIP Preview Badge in Bottom-Right */}
                          {!failedImages[project.id] && (
                            <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-2.5 right-3 p-1.5 pr-3 rounded-xl bg-[#FBF7F0]/95 dark:bg-[#221D19]/95 border border-[#D8CBB8] dark:border-[#3E352D] shadow-lg backdrop-blur-md group-hover:translate-y-[-2px] transition-transform">
                              <img
                                src={project.image}
                                alt={`${project.name} thumbnail`}
                                referrerPolicy="no-referrer"
                                onError={() => onImageError(project.id)}
                                className="w-14 h-9 rounded-lg object-cover object-top border border-[#DFD5C7] dark:border-[#342C25]"
                              />
                              <div className="text-left">
                                <div className="text-[10px] font-mono uppercase tracking-wider text-[#6E452F] dark:text-[#A89F94]">
                                  {language === 'bn' ? 'কেস স্টাডি' : 'Case Study'}
                                </div>
                                <div className="text-[11px] font-bold flex items-center gap-1 text-[#171512] dark:text-[#D89D70]">
                                  <span>{language === 'bn' ? 'বিস্তারিত দেখুন' : 'Inspect UI'}</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Action Row + Auto-Cycle Progress Timer Bar */}
                  <div className="pt-3 border-t border-[#E5DDD0] dark:border-[#2E2721] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="gk-cut-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-extrabold tracking-tight hover:opacity-95 transition-opacity cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>
                          {language === 'bn' ? 'আর্কিটেকচার ও কেস স্টাডি' : 'Inspect Case Study'}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EFE7DA] dark:bg-[#26211D] hover:bg-[#E5DDD0] dark:hover:bg-[#322B25] border border-[#DFD5C7] dark:border-[#362E27] text-[#171512] dark:text-[#F5EFE6] text-xs font-bold transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>{t.projectsSection.modalViewSource}</span>
                        <ExternalLink className="w-3 h-3 opacity-75" />
                      </a>
                    </div>

                    <div className="text-[10.5px] font-mono text-[#6E452F] dark:text-[#D89D70] hidden sm:flex items-center gap-1.5 font-semibold">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>{meta.latencyOrStat}</span>
                    </div>
                  </div>

                  {/* GiKPiK .xp-timer Auto-Advancing Progress Bar at Very Bottom Edge */}
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#E5DDD0] dark:bg-[#2E2721] overflow-hidden">
                    {!isPaused && (
                      <div
                        key={`${project.id}-${safeIndex}`}
                        className="xp-timer-bar h-full w-full bg-gradient-to-r from-[#6E452F] via-[#B86B35] to-[#BD875D] dark:from-[#B86B35] dark:via-[#D89D70] dark:to-[#F5EFE6]"
                      />
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
