import React, { useState } from 'react';
import {
  Box,
  Typography,
  FormControl,
  Select,
  MenuItem,
  Slider,
  Switch,
  Divider,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, FileText, Loader2 } from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   Interface — extended, backward-compatible
───────────────────────────────────────────────────────────── */
export interface ReportConfig {
  dateRange: string;
  inspector: string;
  reportType: string;
  inspectionResult: 'all' | 'passed' | 'missing_stone';
  minConfidence: number;
  outputFormat: 'pdf' | 'excel' | 'csv';
  includeImages: boolean;
  includeConfidence: boolean;
  includeInspectorInfo: boolean;
  includeSummaryCharts: boolean;
  defects: {
    missingStone: boolean;
  };
}

interface ReportConfiguratorProps {
  onGenerate: (config: ReportConfig) => void;
  isGenerating?: boolean;
}

/* ─────────────────────────────────────────────────────────────
   Static option lists
───────────────────────────────────────────────────────────── */
const REPORT_TYPES = [
  { value: 'executive', label: 'Executive Inspection Report' },
  { value: 'certificate', label: 'Inspection Certificate' },
  { value: 'daily', label: 'Daily Summary' },
  { value: 'weekly', label: 'Weekly Summary' },
  { value: 'monthly', label: 'Monthly Summary' },
  { value: 'custom', label: 'Custom Report' },
];

const DATE_RANGES = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'custom', label: 'Custom Range' },
];

const INSPECTION_RESULTS = [
  { value: 'all', label: 'All Inspections' },
  { value: 'passed', label: 'Passed Only' },
  { value: 'missing_stone', label: 'Missing Stone Only' },
];

const OUTPUT_FORMATS: { value: 'pdf' | 'excel' | 'csv'; label: string }[] = [
  { value: 'pdf', label: 'PDF' },
  { value: 'excel', label: 'Excel' },
  { value: 'csv', label: 'CSV' },
];

type ToggleKey = 'includeImages' | 'includeConfidence' | 'includeInspectorInfo' | 'includeSummaryCharts';

const TOGGLE_OPTIONS: { key: ToggleKey; label: string }[] = [
  { key: 'includeImages', label: 'Include Images' },
  { key: 'includeConfidence', label: 'Confidence Scores' },
  { key: 'includeInspectorInfo', label: 'Inspector Info' },
  { key: 'includeSummaryCharts', label: 'Summary Charts' },
];

/* ─────────────────────────────────────────────────────────────
   Shared style snippets
───────────────────────────────────────────────────────────── */
const LABEL_SX = {
  fontSize: '0.67rem',
  fontWeight: 700,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.09em',
  color: '#94A3B8',
  mb: 0.75,
  display: 'block',
};

const SELECT_SX = {
  borderRadius: '12px',
  fontSize: '0.875rem',
  fontWeight: 500,
  backgroundColor: '#F8FAFC',
  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#E2E8F0' },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#CBD5E1' },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#4F46E5',
    borderWidth: '1.5px',
  },
};

/* ─────────────────────────────────────────────────────────────
   Component
───────────────────────────────────────────────────────────── */
export const ReportConfigurator: React.FC<ReportConfiguratorProps> = ({
  onGenerate,
  isGenerating = false,
}) => {
  const [reportType, setReportType] = useState('executive');
  const [dateRange, setDateRange] = useState('7d');
  const [inspector] = useState('all');
  const [inspectionResult, setInspectionResult] = useState<ReportConfig['inspectionResult']>('all');
  const [minConfidence, setMinConfidence] = useState(85);
  const [outputFormat, setOutputFormat] = useState<ReportConfig['outputFormat']>('pdf');
  const [toggles, setToggles] = useState<Record<ToggleKey, boolean>>({
    includeImages: true,
    includeConfidence: true,
    includeInspectorInfo: true,
    includeSummaryCharts: true,
  });

  const handleToggle = (key: ToggleKey) =>
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({
      dateRange,
      inspector,
      reportType,
      inspectionResult,
      minConfidence,
      outputFormat,
      ...toggles,
      defects: { missingStone: true },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <Box
        sx={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '20px',
          boxShadow:
            '0 4px 24px rgba(15, 23, 42, 0.07), 0 1px 2px rgba(15, 23, 42, 0.04)',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* ── Gradient Header ── */}
        <Box
          sx={{
            px: 3,
            py: 2.5,
            background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Decorative circles */}
          <Box
            sx={{
              position: 'absolute', top: -28, right: -28,
              width: 90, height: 90, borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              pointerEvents: 'none',
            }}
          />
          <Box
            sx={{
              position: 'absolute', bottom: -36, right: 20,
              width: 60, height: 60, borderRadius: '50%',
              background: 'rgba(255,255,255,0.05)',
              pointerEvents: 'none',
            }}
          />
          <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 38, height: 38, borderRadius: '11px',
                backgroundColor: 'rgba(255,255,255,0.18)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#FFFFFF',
                backdropFilter: 'blur(6px)',
              }}
            >
              <SlidersHorizontal size={18} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, color: '#FFFFFF', fontSize: '0.95rem', lineHeight: 1.2 }}>
                Report Configuration
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.74rem', fontWeight: 500 }}>
                Configure scope parameters &amp; filters
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* ── Form Body ── */}
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            p: 2.5,
            flexGrow: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
          }}
        >
          {/* Report Type */}
          <Box>
            <Typography sx={LABEL_SX}>Report Type</Typography>
            <FormControl fullWidth size="small">
              <Select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                sx={SELECT_SX}
              >
                {REPORT_TYPES.map((t) => (
                  <MenuItem key={t.value} value={t.value} sx={{ fontSize: '0.875rem' }}>
                    {t.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Date Range */}
          <Box>
            <Typography sx={LABEL_SX}>Date Range</Typography>
            <FormControl fullWidth size="small">
              <Select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                sx={SELECT_SX}
              >
                {DATE_RANGES.map((d) => (
                  <MenuItem key={d.value} value={d.value} sx={{ fontSize: '0.875rem' }}>
                    {d.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Inspection Result */}
          <Box>
            <Typography sx={LABEL_SX}>Inspection Result</Typography>
            <FormControl fullWidth size="small">
              <Select
                value={inspectionResult}
                onChange={(e) =>
                  setInspectionResult(e.target.value as ReportConfig['inspectionResult'])
                }
                sx={SELECT_SX}
              >
                {INSPECTION_RESULTS.map((r) => (
                  <MenuItem key={r.value} value={r.value} sx={{ fontSize: '0.875rem' }}>
                    {r.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Minimum Confidence Slider */}
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
              <Typography sx={LABEL_SX}>Minimum Confidence</Typography>
              <Box
                sx={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#4F46E5',
                  backgroundColor: 'rgba(79, 70, 229, 0.08)',
                  px: 1,
                  py: 0.25,
                  borderRadius: '8px',
                }}
              >
                {minConfidence}%
              </Box>
            </Box>
            <Slider
              value={minConfidence}
              onChange={(_, v) => setMinConfidence(v as number)}
              min={70}
              max={100}
              step={1}
              size="small"
              sx={{
                color: '#4F46E5',
                '& .MuiSlider-thumb': {
                  width: 16,
                  height: 16,
                  boxShadow: '0 0 0 4px rgba(79, 70, 229, 0.12)',
                  '&:hover': { boxShadow: '0 0 0 7px rgba(79, 70, 229, 0.18)' },
                },
                '& .MuiSlider-track': {
                  background: 'linear-gradient(90deg, #4F46E5, #2563EB)',
                  border: 'none',
                },
                '& .MuiSlider-rail': { backgroundColor: '#E2E8F0' },
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: -0.75 }}>
              <Typography sx={{ fontSize: '0.67rem', color: '#94A3B8' }}>70%</Typography>
              <Typography sx={{ fontSize: '0.67rem', color: '#94A3B8' }}>100%</Typography>
            </Box>
          </Box>

          {/* Output Format */}
          <Box>
            <Typography sx={LABEL_SX}>Output Format</Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {OUTPUT_FORMATS.map((fmt) => {
                const selected = outputFormat === fmt.value;
                return (
                  <Box
                    key={fmt.value}
                    onClick={() => setOutputFormat(fmt.value)}
                    sx={{
                      flex: 1,
                      textAlign: 'center',
                      py: 0.9,
                      borderRadius: '10px',
                      border: '1.5px solid',
                      borderColor: selected ? '#4F46E5' : '#E2E8F0',
                      backgroundColor: selected ? 'rgba(79, 70, 229, 0.07)' : '#F8FAFC',
                      color: selected ? '#4F46E5' : '#64748B',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      userSelect: 'none',
                      transition: 'all 0.18s ease',
                      '&:hover': {
                        borderColor: selected ? '#4F46E5' : '#CBD5E1',
                        backgroundColor: selected ? 'rgba(79, 70, 229, 0.1)' : '#F1F5F9',
                      },
                    }}
                  >
                    {fmt.label}
                  </Box>
                );
              })}
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#F1F5F9' }} />

          {/* Include Toggles */}
          <Box>
            <Typography sx={LABEL_SX}>Include in Report</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {TOGGLE_OPTIONS.map(({ key, label }) => {
                const active = toggles[key];
                return (
                  <Box
                    key={key}
                    onClick={() => handleToggle(key)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      py: 0.75,
                      px: 1.5,
                      borderRadius: '10px',
                      backgroundColor: active ? 'rgba(79, 70, 229, 0.04)' : '#F8FAFC',
                      border: '1px solid',
                      borderColor: active ? 'rgba(79, 70, 229, 0.15)' : '#F1F5F9',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.84rem',
                        fontWeight: 500,
                        color: active ? '#334155' : '#64748B',
                        userSelect: 'none',
                        transition: 'color 0.2s',
                      }}
                    >
                      {label}
                    </Typography>
                    <Switch
                      checked={active}
                      size="small"
                      onChange={() => handleToggle(key)}
                      onClick={(e) => e.stopPropagation()}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': { color: '#4F46E5' },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: '#4F46E5',
                        },
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* ── Generate Button ── */}
          <motion.button
            type="submit"
            disabled={isGenerating}
            whileHover={!isGenerating ? { scale: 1.015, y: -1 } : {}}
            whileTap={!isGenerating ? { scale: 0.985 } : {}}
            style={{
              marginTop: 4,
              width: '100%',
              height: 52,
              borderRadius: '14px',
              background: isGenerating
                ? 'linear-gradient(135deg, #818CF8, #6366F1)'
                : 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '0.92rem',
              fontWeight: 700,
              cursor: isGenerating ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 4px 16px rgba(79, 70, 229, 0.35)',
              letterSpacing: '0.01em',
              fontFamily: 'inherit',
              transition: 'background 0.3s ease, box-shadow 0.3s ease',
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isGenerating ? (
                <motion.span
                  key="generating"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Loader2 size={18} />
                  </motion.div>
                  Compiling Report...
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <FileText size={18} />
                  Generate Report
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </Box>
      </Box>
    </motion.div>
  );
};

export default ReportConfigurator;
