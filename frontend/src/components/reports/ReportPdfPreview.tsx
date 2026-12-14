import React, { useState, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  Chip,
  Divider,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Download,
  Printer,
  AlignJustify,
  Gem,
  Award,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  FileCheck,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from 'recharts';
import { ReportConfig } from './ReportConfigurator';

/* ─────────────────────────────────────────────────────────────
   Static chart data — Missing Stone analytics only
───────────────────────────────────────────────────────────── */
const TREND_DATA = [
  { day: 'Mon', inspected: 128, missing: 8 },
  { day: 'Tue', inspected: 145, missing: 12 },
  { day: 'Wed', inspected: 112, missing: 7 },
  { day: 'Thu', inspected: 168, missing: 15 },
  { day: 'Fri', inspected: 134, missing: 9 },
  { day: 'Sat', inspected: 89, missing: 5 },
  { day: 'Sun', inspected: 47, missing: 3 },
];

const PIE_DATA = [
  { name: 'Passed', value: 823, fill: '#10B981' },
  { name: 'Missing Stone', value: 59, fill: '#EF4444' },
];

const CONFIDENCE_DATA = [{ name: 'AI Confidence', value: 96.8, fill: '#4F46E5' }];

const INSPECTION_ROWS = [
  { id: 'INS-9901', sku: 'RNG-SOL-1042', item: 'Diamond Solitaire Ring', result: 'Missing Stone', conf: 98.6 },
  { id: 'INS-9902', sku: 'BNC-SLV-0891', item: 'Pavé Sapphire Bracelet', result: 'Passed', conf: 99.4 },
  { id: 'INS-9903', sku: 'RNG-EMR-2041', item: 'Emerald Halo Ring', result: 'Passed', conf: 97.1 },
  { id: 'INS-9904', sku: 'NKL-GLD-4412', item: 'Diamond Pendant Necklace', result: 'Passed', conf: 99.8 },
  { id: 'INS-9905', sku: 'EAR-RUB-3309', item: 'Ruby Stud Earrings', result: 'Missing Stone', conf: 96.2 },
];

/* ─────────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────────── */
interface ReportPdfPreviewProps {
  config: ReportConfig;
}

/* ─────────────────────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────────────────────── */

/** Metric card used inside the executive document */
const DocMetricCard: React.FC<{
  label: string;
  value: string;
  bg: string;
  textColor: string;
  borderColor: string;
}> = ({ label, value, bg, textColor, borderColor }) => (
  <Box
    sx={{
      p: 1.5,
      backgroundColor: bg,
      borderRadius: '10px',
      border: `1px solid ${borderColor}`,
    }}
  >
    <Typography sx={{ fontSize: '0.7rem', color: textColor, display: 'block', mb: 0.25, opacity: 0.8 }}>
      {label}
    </Typography>
    <Typography sx={{ fontWeight: 800, color: textColor, fontSize: '1.1rem', lineHeight: 1 }}>
      {value}
    </Typography>
  </Box>
);

/** Chart section with area + bar */
const MissingStoneCharts: React.FC = () => (
  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
    {/* Area chart — 7-day trend */}
    <Box>
      <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569', mb: 1, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Missing Stone Trend (7 Days)
      </Typography>
      <ResponsiveContainer width="100%" height={130}>
        <AreaChart data={TREND_DATA} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <defs>
            <linearGradient id="missingGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
          <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#94A3B8' }} />
          <YAxis tick={{ fontSize: 9, fill: '#94A3B8' }} />
          <RTooltip
            contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 11 }}
            formatter={(v: number) => [`${v} items`, 'Missing Stones']}
          />
          <Area
            type="monotone"
            dataKey="missing"
            stroke="#EF4444"
            strokeWidth={2}
            fill="url(#missingGrad)"
            dot={{ r: 3, fill: '#EF4444', strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Box>

    {/* Bar chart — daily breakdown */}
    <Box>
      <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569', mb: 1, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Daily Inspection Volume
      </Typography>
      <ResponsiveContainer width="100%" height={130}>
        <BarChart data={TREND_DATA} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
          <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#94A3B8' }} />
          <YAxis tick={{ fontSize: 9, fill: '#94A3B8' }} />
          <RTooltip
            contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 11 }}
            formatter={(v: number, name: string) => [v, name === 'inspected' ? 'Inspected' : 'Missing']}
          />
          <Bar dataKey="inspected" fill="#DBEAFE" radius={[3, 3, 0, 0]} />
          <Bar dataKey="missing" fill="#EF4444" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Box>

    {/* Pie chart — pass vs missing */}
    <Box>
      <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569', mb: 1, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Result Distribution
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <ResponsiveContainer width={110} height={110}>
          <PieChart>
            <Pie
              data={PIE_DATA}
              cx="50%"
              cy="50%"
              innerRadius={28}
              outerRadius={50}
              dataKey="value"
              strokeWidth={0}
            >
              {PIE_DATA.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {PIE_DATA.map((d) => (
            <Box key={d.name} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '2px', backgroundColor: d.fill }} />
              <Typography sx={{ fontSize: '0.72rem', color: '#64748B' }}>
                {d.name} ({d.value})
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>

    {/* Radial bar — confidence gauge */}
    <Box>
      <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569', mb: 1, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Average AI Confidence
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{ position: 'relative', width: 110, height: 110 }}>
          <ResponsiveContainer width={110} height={110}>
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius={32}
              outerRadius={52}
              startAngle={90}
              endAngle={-270}
              data={CONFIDENCE_DATA}
              barSize={10}
            >
              <RadialBar dataKey="value" cornerRadius={6} background={{ fill: '#F1F5F9' }} />
            </RadialBarChart>
          </ResponsiveContainer>
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: '#0F172A', lineHeight: 1 }}>
              96.8%
            </Typography>
          </Box>
        </Box>
        <Box>
          <Typography sx={{ fontSize: '0.72rem', color: '#64748B', lineHeight: 1.5 }}>
            Neural Vision<br />Engine v8.4
          </Typography>
          <Box
            sx={{
              mt: 0.5,
              display: 'inline-block',
              px: 0.75,
              py: 0.2,
              borderRadius: '6px',
              backgroundColor: '#ECFDF5',
              color: '#059669',
              fontSize: '0.65rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Excellent
          </Box>
        </Box>
      </Box>
    </Box>
  </Box>
);

/** The executive document rendered inside the paper */
const ExecutiveDocument: React.FC<{ config: ReportConfig; certNumber: string; generatedDate: string }> = ({
  config,
  certNumber,
  generatedDate,
}) => {
  const getRangeText = () => {
    switch (config.dateRange) {
      case 'today': return 'Today — ' + generatedDate;
      case '30d': return 'Last 30 Days';
      case 'custom': return 'Custom Range';
      default: return 'Last 7 Days (Jul 22 – Jul 29, 2026)';
    }
  };

  const getTypeLabel = () => {
    switch (config.reportType) {
      case 'certificate': return 'Inspection Certificate';
      case 'daily': return 'Daily Inspection Summary';
      case 'weekly': return 'Weekly Inspection Summary';
      case 'monthly': return 'Monthly Inspection Summary';
      case 'custom': return 'Custom Inspection Report';
      default: return 'Executive Inspection Report';
    }
  };

  const fakeHash = `SHA-256: a3f8c2d1e9b7${certNumber.replace(/\D/g, '')}4a2f`;

  return (
    <Box>
      {/* ── Letterhead ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2.5,
          borderBottom: '2px solid #0F172A',
          mb: 2.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #4F46E5, #2563EB)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(79,70,229,0.3)',
            }}
          >
            <Gem size={22} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, color: '#0F172A', fontSize: '1.05rem', lineHeight: 1.1 }}>
              GemsGuard AI
            </Typography>
            <Typography
              sx={{
                color: '#64748B',
                fontSize: '0.65rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontWeight: 600,
              }}
            >
              Quality Inspection Platform
            </Typography>
          </Box>
        </Box>

        <Box sx={{ textAlign: 'right' }}>
          <Typography sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.82rem', fontFamily: 'monospace' }}>
            {certNumber}
          </Typography>
          <Typography sx={{ color: '#64748B', fontSize: '0.7rem', display: 'block' }}>
            Generated: {generatedDate}
          </Typography>
          <Typography sx={{ color: '#64748B', fontSize: '0.7rem', display: 'block' }}>
            Inspector: Eleanor Vance
          </Typography>
        </Box>
      </Box>

      {/* ── Document Title ── */}
      <Box sx={{ mb: 2.5 }}>
        <Box
          sx={{
            display: 'inline-block',
            px: 1,
            py: 0.25,
            borderRadius: '6px',
            backgroundColor: 'rgba(79,70,229,0.07)',
            mb: 0.75,
          }}
        >
          <Typography
            sx={{
              fontSize: '0.65rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: '#4F46E5',
            }}
          >
            {getTypeLabel()}
          </Typography>
        </Box>
        <Typography sx={{ fontWeight: 800, color: '#0F172A', fontSize: '1.35rem', lineHeight: 1.15 }}>
          Executive AI Jewellery Inspection Report
        </Typography>
        <Typography sx={{ color: '#475569', fontSize: '0.82rem', mt: 0.5 }}>
          Scope: <strong>{getRangeText()}</strong> · Workspace: Flagship Quality Control Lab
        </Typography>
      </Box>

      {/* ── Summary Metric Cards ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1.25, mb: 3 }}>
        <DocMetricCard
          label="Total Images"
          value="14,280"
          bg="#F8FAFC"
          textColor="#0F172A"
          borderColor="#E2E8F0"
        />
        <DocMetricCard
          label="Passed"
          value="13,221"
          bg="#ECFDF5"
          textColor="#064E3B"
          borderColor="#A7F3D0"
        />
        <DocMetricCard
          label="Missing Stone"
          value="1,059"
          bg="#FEF2F2"
          textColor="#7F1D1D"
          borderColor="#FECACA"
        />
        <DocMetricCard
          label="Avg. Confidence"
          value="96.8%"
          bg="rgba(79,70,229,0.05)"
          textColor="#312E81"
          borderColor="rgba(79,70,229,0.15)"
        />
      </Box>

      {/* ── Inspection Summary ── */}
      <Box sx={{ mb: 3 }}>
        <Typography
          sx={{
            fontWeight: 700,
            color: '#0F172A',
            fontSize: '0.82rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            mb: 1.25,
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
          }}
        >
          <ShieldCheck size={14} style={{ color: '#4F46E5' }} />
          Inspection Summary
        </Typography>
        <Box
          sx={{
            p: 2,
            backgroundColor: '#F8FAFC',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
          }}
        >
          <Typography sx={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.7 }}>
            During the reporting period, GemsGuard AI Neural Vision Engine v8.4 conducted{' '}
            <strong style={{ color: '#0F172A' }}>14,280 gemological inspections</strong> across the Flagship Quality
            Control Lab workspace. The AI detection system identified{' '}
            <strong style={{ color: '#DC2626' }}>1,059 Missing Stone anomalies</strong> (7.4% detection rate),
            achieving a platform-leading average confidence score of{' '}
            <strong style={{ color: '#4F46E5' }}>96.8%</strong>. All inspections were processed in compliance with
            ISO 9001:2026 quality management standards.
          </Typography>
        </Box>
      </Box>

      {/* ── Charts ── */}
      <Box sx={{ mb: 3 }}>
        <Typography
          sx={{
            fontWeight: 700,
            color: '#0F172A',
            fontSize: '0.82rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            mb: 1.5,
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
          }}
        >
          Missing Stone Analytics
        </Typography>
        <MissingStoneCharts />
      </Box>

      {/* ── Recent Inspections Table ── */}
      <Box sx={{ mb: 3 }}>
        <Typography
          sx={{
            fontWeight: 700,
            color: '#0F172A',
            fontSize: '0.82rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            mb: 1,
          }}
        >
          Recent Inspection Records
        </Typography>
        <Box
          sx={{
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            overflow: 'hidden',
          }}
        >
          {/* Table header */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 1.4fr 2fr 1.2fr 0.9fr',
              backgroundColor: '#F8FAFC',
              px: 1.5,
              py: 0.9,
              borderBottom: '1px solid #E2E8F0',
            }}
          >
            {['ID', 'SKU', 'Description', 'Result', 'Confidence'].map((h) => (
              <Typography
                key={h}
                sx={{
                  fontSize: '0.67rem',
                  fontWeight: 700,
                  color: '#64748B',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {h}
              </Typography>
            ))}
          </Box>
          {/* Rows */}
          {INSPECTION_ROWS.map((row, i) => {
            const isMissing = row.result === 'Missing Stone';
            return (
              <Box
                key={row.id}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 1.4fr 2fr 1.2fr 0.9fr',
                  px: 1.5,
                  py: 0.85,
                  borderBottom: i < INSPECTION_ROWS.length - 1 ? '1px solid #F1F5F9' : 'none',
                  backgroundColor: i % 2 === 0 ? '#FFFFFF' : '#FAFBFC',
                  alignItems: 'center',
                }}
              >
                <Typography sx={{ fontSize: '0.74rem', fontFamily: 'monospace', color: '#64748B' }}>{row.id}</Typography>
                <Typography sx={{ fontSize: '0.74rem', fontFamily: 'monospace', fontWeight: 600, color: '#334155' }}>
                  {row.sku}
                </Typography>
                <Typography sx={{ fontSize: '0.74rem', color: '#475569' }}>{row.item}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {isMissing ? (
                    <XCircle size={12} style={{ color: '#EF4444', flexShrink: 0 }} />
                  ) : (
                    <CheckCircle2 size={12} style={{ color: '#10B981', flexShrink: 0 }} />
                  )}
                  <Typography
                    sx={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: isMissing ? '#DC2626' : '#059669',
                    }}
                  >
                    {row.result}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: '0.74rem', fontFamily: 'monospace', color: '#475569' }}>
                  {row.conf}%
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* ── Footer / Signature ── */}
      <Box
        sx={{
          pt: 2.5,
          mt: 1,
          borderTop: '1.5px dashed #CBD5E1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        {/* Left: cert seal */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #4F46E5, #2563EB)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <Award size={20} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.75rem' }}>
              Certified ISO 9001:2026 Audit
            </Typography>
            <Typography sx={{ color: '#64748B', fontSize: '0.65rem' }}>
              Verified by GemsGuard Neural Vision Engine v8.4
            </Typography>
            <Typography
              sx={{
                color: '#94A3B8',
                fontSize: '0.62rem',
                fontFamily: 'monospace',
                mt: 0.25,
              }}
            >
              {fakeHash}
            </Typography>
          </Box>
        </Box>

        {/* Right: signature + QR */}
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
          <Box sx={{ textAlign: 'right' }}>
            <Box
              sx={{
                borderBottom: '1.5px solid #0F172A',
                pb: 0.5,
                px: 2,
                mb: 0.5,
                fontStyle: 'italic',
                fontWeight: 700,
                fontFamily: 'Georgia, serif',
                fontSize: '1.05rem',
                color: '#0F172A',
              }}
            >
              Eleanor Vance
            </Box>
            <Typography sx={{ color: '#475569', fontSize: '0.67rem' }}>
              Lead Gemological Inspector
            </Typography>
            <Typography sx={{ color: '#94A3B8', fontSize: '0.6rem' }}>
              Generated by GemsGuard AI ·{' '}
              <span style={{ color: '#4F46E5', fontWeight: 700 }}>{certNumber}</span>
            </Typography>
          </Box>

          {/* QR Code placeholder */}
          <Box
            sx={{
              width: 56,
              height: 56,
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gridTemplateRows: 'repeat(7, 1fr)',
              gap: '1px',
              p: '3px',
              flexShrink: 0,
              backgroundColor: '#F8FAFC',
              overflow: 'hidden',
            }}
          >
            {/* Simplified QR-like visual pattern */}
            {Array.from({ length: 49 }).map((_, i) => {
              const filled = [0,1,2,3,4,5,6,7,13,14,20,21,22,23,24,25,26,27,28,41,42,43,44,45,46,47,48].includes(i) ||
                Math.random() > 0.5;
              return (
                <Box
                  key={i}
                  sx={{
                    backgroundColor: filled ? '#0F172A' : 'transparent',
                    borderRadius: '1px',
                  }}
                />
              );
            })}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

/* ─────────────────────────────────────────────────────────────
   Main Component
───────────────────────────────────────────────────────────── */
export const ReportPdfPreview: React.FC<ReportPdfPreviewProps> = ({ config }) => {
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const certNumber = `CERT #QC-2026-8891`;
  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleZoomIn = () => setZoom((z) => Math.min(z + 10, 150));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 10, 60));
  const handleFitWidth = () => setZoom(100);
  const handlePrint = () => window.print();

  const handleFullscreen = useCallback(async () => {
    if (!document.fullscreenElement) {
      try {
        await containerRef.current?.requestFullscreen();
        setIsFullscreen(true);
      } catch {
        /* ignore */
      }
    } else {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const toolbarBtn = (label: string, icon: React.ReactNode, onClick: () => void, disabled?: boolean) => (
    <Tooltip title={label} placement="bottom">
      <span>
        <IconButton
          onClick={onClick}
          disabled={disabled}
          size="small"
          sx={{
            color: '#64748B',
            borderRadius: '8px',
            '&:hover': { backgroundColor: '#F1F5F9', color: '#0F172A' },
            '&.Mui-disabled': { color: '#CBD5E1' },
          }}
        >
          {icon}
        </IconButton>
      </span>
    </Tooltip>
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <Box
        ref={containerRef}
        sx={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '20px',
          boxShadow: '0 4px 24px rgba(15, 23, 42, 0.07), 0 1px 2px rgba(15, 23, 42, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
        }}
      >
        {/* ── Browser-Chrome Toolbar ── */}
        <Box
          sx={{
            px: 2,
            py: 1,
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          {/* Left: label + status */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FileCheck size={17} style={{ color: '#4F46E5' }} />
            <Typography
              sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.84rem' }}
            >
              Live Report Preview
            </Typography>
            <Chip
              label="Ready"
              size="small"
              sx={{
                height: 20,
                fontSize: '0.62rem',
                backgroundColor: '#ECFDF5',
                color: '#047857',
                fontWeight: 700,
                border: '1px solid #A7F3D0',
              }}
            />
          </Box>

          {/* Right: controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
            {toolbarBtn('Zoom Out', <ZoomOut size={15} />, handleZoomOut, zoom <= 60)}

            <Box
              sx={{
                px: 1,
                py: 0.25,
                borderRadius: '7px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#475569',
                minWidth: 44,
                textAlign: 'center',
              }}
            >
              {zoom}%
            </Box>

            {toolbarBtn('Zoom In', <ZoomIn size={15} />, handleZoomIn, zoom >= 150)}
            {toolbarBtn('Fit Width', <AlignJustify size={15} />, handleFitWidth)}

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: '#E2E8F0' }} />

            {toolbarBtn('Print', <Printer size={15} />, handlePrint)}
            {toolbarBtn(
              isFullscreen ? 'Exit Fullscreen' : 'Fullscreen',
              isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />,
              handleFullscreen,
            )}

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, borderColor: '#E2E8F0' }} />

            {/* Page nav */}
            {toolbarBtn('Previous Page', <ChevronLeft size={15} />, () => setPage(1), page === 1)}
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569', px: 0.5 }}>
              {page} / 2
            </Typography>
            {toolbarBtn('Next Page', <ChevronRight size={15} />, () => setPage(2), page === 2)}
          </Box>
        </Box>

        {/* ── Document Canvas ── */}
        <Box
          sx={{
            flexGrow: 1,
            backgroundColor: '#E2E8F0',
            backgroundImage:
              'radial-gradient(circle at 50% 0%, rgba(79,70,229,0.04) 0%, transparent 60%)',
            overflowY: 'auto',
            p: { xs: 2, sm: 3 },
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${config.dateRange}-${config.reportType}-${page}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              style={{
                width: '100%',
                maxWidth: 740,
                transformOrigin: 'top center',
                transform: `scale(${zoom / 100})`,
              }}
            >
              {/* White paper */}
              <Box
                sx={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '8px',
                  p: { xs: 3, sm: 5 },
                  boxShadow:
                    '0 4px 6px rgba(15,23,42,0.04), 0 16px 40px rgba(15,23,42,0.12)',
                  border: '1px solid rgba(226,232,240,0.8)',
                  minHeight: 900,
                }}
              >
                {page === 1 ? (
                  <ExecutiveDocument
                    config={config}
                    certNumber={certNumber}
                    generatedDate={generatedDate}
                  />
                ) : (
                  /* Page 2 — Detailed SKU Appendix */
                  <Box>
                    <Typography sx={{ fontWeight: 800, color: '#0F172A', fontSize: '1.1rem', mb: 0.5 }}>
                      Appendix A — Detailed SKU Audit Log
                    </Typography>
                    <Typography sx={{ color: '#475569', fontSize: '0.82rem', mb: 3 }}>
                      Automated bounding-box analysis log for individual flagged gemological pieces.
                    </Typography>

                    <Box sx={{ border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden' }}>
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1.3fr 2fr 1.2fr 0.9fr',
                          backgroundColor: '#F8FAFC',
                          px: 1.5,
                          py: 1,
                          borderBottom: '1px solid #E2E8F0',
                        }}
                      >
                        {['SKU Code', 'Description', 'Item Name', 'Classification', 'Confidence'].map((h) => (
                          <Typography
                            key={h}
                            sx={{
                              fontSize: '0.67rem',
                              fontWeight: 700,
                              color: '#64748B',
                              textTransform: 'uppercase',
                              letterSpacing: '0.06em',
                            }}
                          >
                            {h}
                          </Typography>
                        ))}
                      </Box>
                      {[
                        'RNG-SOL-1042', 'RNG-EMR-2041', 'EAR-RUB-3309',
                        'BNC-SLV-0891', 'NKL-GLD-4412', 'RNG-DIA-5501',
                        'BRC-PLT-0022', 'EAR-SHP-7731',
                      ].map((sku, i) => (
                        <Box
                          key={sku}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1.3fr 2fr 1.2fr 0.9fr',
                            px: 1.5,
                            py: 0.85,
                            borderBottom: i < 7 ? '1px solid #F1F5F9' : 'none',
                            backgroundColor: i % 2 === 0 ? '#FFFFFF' : '#FAFBFC',
                            alignItems: 'center',
                          }}
                        >
                          <Typography sx={{ fontSize: '0.74rem', fontFamily: 'monospace', fontWeight: 700, color: '#334155' }}>
                            {sku}
                          </Typography>
                          <Typography sx={{ fontSize: '0.74rem', color: '#64748B' }}>
                            High Jewellery #{1001 + i}
                          </Typography>
                          <Typography sx={{ fontSize: '0.74rem', color: '#475569' }}>
                            Premium Inspection Item
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            {i % 3 === 0 ? (
                              <>
                                <XCircle size={11} style={{ color: '#EF4444' }} />
                                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#DC2626' }}>
                                  Missing Stone
                                </Typography>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={11} style={{ color: '#10B981' }} />
                                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#059669' }}>
                                  PASSED
                                </Typography>
                              </>
                            )}
                          </Box>
                          <Typography sx={{ fontSize: '0.74rem', fontFamily: 'monospace', color: '#475569' }}>
                            {(99.1 - i * 0.9).toFixed(1)}%
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>
    </motion.div>
  );
};

export default ReportPdfPreview;
