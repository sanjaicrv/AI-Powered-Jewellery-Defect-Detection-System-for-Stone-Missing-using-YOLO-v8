import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Snackbar,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  FileSpreadsheet,
  FileDown,
  Download,
  CheckCircle2,
  Loader2,
  Trash2,
  Eye,
  ClipboardList,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { ReportConfig } from './ReportConfigurator';

/* ─────────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────────── */
export interface RecentReport {
  id: string;
  filename: string;
  generatedAt: Date;
  reportType: string;
  format: 'pdf' | 'excel' | 'csv';
}

export interface ReportExportActionsProps {
  config: ReportConfig;
  recentReports: RecentReport[];
  onDeleteReport: (id: string) => void;
  onPreviewReport?: (report: RecentReport) => void;
}

type ButtonState = 'idle' | 'loading' | 'success';

/* ─────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────── */
const getRangeLabel = (dateRange: string): string => {
  switch (dateRange) {
    case 'today': return 'Today';
    case '30d': return 'Last 30 Days';
    case 'custom': return 'Custom Range';
    default: return 'Last 7 Days';
  }
};

const REPORT_ROWS = [
  { id: 'INS-9901', sku: 'RNG-SOL-1042', item: 'Diamond Solitaire Ring', result: 'Missing Stone', conf: '98.6%', inspector: 'Eleanor Vance', ts: '2026-07-29 14:32' },
  { id: 'INS-9902', sku: 'BNC-SLV-0891', item: 'Pavé Sapphire Bracelet', result: 'Passed', conf: '99.4%', inspector: 'Eleanor Vance', ts: '2026-07-29 14:18' },
  { id: 'INS-9903', sku: 'RNG-EMR-2041', item: 'Emerald Halo Ring', result: 'Passed', conf: '97.1%', inspector: 'Marcus Sterling', ts: '2026-07-29 14:00' },
  { id: 'INS-9904', sku: 'NKL-GLD-4412', item: 'Diamond Pendant Necklace', result: 'Passed', conf: '99.8%', inspector: 'Sophia Laurent', ts: '2026-07-29 13:30' },
  { id: 'INS-9905', sku: 'EAR-RUB-3309', item: 'Ruby Stud Earrings', result: 'Missing Stone', conf: '96.2%', inspector: 'Eleanor Vance', ts: '2026-07-29 12:45' },
];

const formatRelativeTime = (date: Date): string => {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const formatIcons: Record<string, React.ReactNode> = {
  pdf: <FileText size={16} style={{ color: '#EF4444' }} />,
  excel: <FileSpreadsheet size={16} style={{ color: '#10B981' }} />,
  csv: <FileDown size={16} style={{ color: '#0EA5E9' }} />,
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/* ─────────────────────────────────────────────────────────────
   Export action generators
───────────────────────────────────────────────────────────── */
const generatePdf = (config: ReportConfig) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const now = new Date();
  const certNo = 'QC-2026-8891';
  const range = getRangeLabel(config.dateRange);

  // Header bar
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 210, 22, 'F');
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('GemsGuard AI', 14, 10);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Quality Inspection Platform', 14, 16);
  doc.setFontSize(8);
  doc.text(`CERT #${certNo}`, 196, 10, { align: 'right' });
  doc.text(`Generated: ${now.toLocaleDateString()}`, 196, 16, { align: 'right' });

  // Title
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Executive AI Jewellery Inspection Report', 14, 36);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Scope: ${range}  ·  Inspector: Eleanor Vance  ·  Workspace: Flagship QC Lab`, 14, 44);

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(14, 48, 196, 48);

  // Summary boxes
  const boxes = [
    { label: 'Total Inspected', value: '14,280', x: 14 },
    { label: 'Passed', value: '13,221', x: 62 },
    { label: 'Missing Stone', value: '1,059', x: 110 },
    { label: 'Avg. Confidence', value: '96.8%', x: 158 },
  ];
  boxes.forEach(({ label, value, x }) => {
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, 54, 44, 20, 3, 3, 'F');
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(label, x + 4, 60);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(value, x + 4, 69);
  });

  // Inspection Summary
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Inspection Summary', 14, 88);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 92, 182, 22, 3, 3, 'F');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const summaryText = doc.splitTextToSize(
    `During the reporting period (${range}), GemsGuard AI Neural Vision Engine v8.4 conducted 14,280 gemological inspections across the Flagship Quality Control Lab workspace. The AI detection system identified 1,059 Missing Stone anomalies (7.4% detection rate), achieving an average confidence score of 96.8%. All inspections comply with ISO 9001:2026 quality management standards.`,
    174,
  );
  doc.text(summaryText, 18, 98);

  // Table header
  const tableY = 122;
  doc.setFillColor(248, 250, 252);
  doc.rect(14, tableY, 182, 7, 'F');
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('INSPECTION ID', 16, tableY + 5);
  doc.text('SKU', 50, tableY + 5);
  doc.text('DESCRIPTION', 82, tableY + 5);
  doc.text('RESULT', 148, tableY + 5);
  doc.text('CONFIDENCE', 172, tableY + 5);
  doc.setDrawColor(226, 232, 240);
  doc.line(14, tableY + 7, 196, tableY + 7);

  // Table rows
  REPORT_ROWS.forEach((row, i) => {
    const rowY = tableY + 13 + i * 8;
    if (i % 2 === 1) {
      doc.setFillColor(250, 251, 252);
      doc.rect(14, rowY - 5, 182, 8, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(row.id, 16, rowY);
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'bold');
    doc.text(row.sku, 50, rowY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(row.item, 82, rowY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(row.result === 'Missing Stone' ? 220 : 5, row.result === 'Missing Stone' ? 38 : 150, row.result === 'Missing Stone' ? 38 : 105);
    doc.text(row.result, 148, rowY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(row.conf, 172, rowY);
    doc.setDrawColor(241, 245, 249);
    doc.line(14, rowY + 2, 196, rowY + 2);
  });

  // Footer
  const footY = 270;
  doc.setDrawColor(203, 213, 225);
  doc.setLineDashPattern([3, 3], 0);
  doc.line(14, footY, 196, footY);
  doc.setLineDashPattern([], 0);

  doc.setFillColor(79, 70, 229);
  doc.circle(22, footY + 9, 7, 'F');
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Certified ISO 9001:2026 Audit', 32, footY + 7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Verified by GemsGuard Neural Vision Engine v8.4', 32, footY + 12);
  doc.setFontSize(6);
  doc.text(`SHA-256: a3f8c2d1e9b78891...  ·  CERT #${certNo}`, 32, footY + 17);

  // Signature
  doc.setFontSize(11);
  doc.setFont('times', 'bolditalic');
  doc.setTextColor(15, 23, 42);
  doc.text('Eleanor Vance', 155, footY + 10, { align: 'right' });
  doc.setDrawColor(15, 23, 42);
  doc.line(130, footY + 11, 165, footY + 11);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Lead Gemological Inspector', 155, footY + 15, { align: 'right' });

  const filename = `GemsGuard_Report_${certNo}_${Date.now()}.pdf`;
  doc.save(filename);
  return filename;
};

const generateCsv = (config: ReportConfig): string => {
  const range = getRangeLabel(config.dateRange);
  const header = 'Inspection_ID,SKU_Code,Item_Description,Result,Confidence_Score,Inspector,Timestamp,Date_Range\n';
  const rows = REPORT_ROWS.map(
    (r) =>
      `${r.id},${r.sku},"${r.item}",${r.result},${r.conf},${r.inspector},${r.ts},"${range}"`,
  ).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const filename = `GemsGuard_Defect_Report_${config.dateRange}_${Date.now()}.csv`;
  downloadBlob(blob, filename);
  return filename;
};

const generateExcel = (config: ReportConfig): string => {
  const range = getRangeLabel(config.dateRange);
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
  <head><meta charset="UTF-8"><style>
    body { font-family: Calibri, sans-serif; }
    h2 { color: #4F46E5; font-size: 16px; }
    p { font-size: 11px; color: #475569; }
    table { border-collapse: collapse; width: 100%; font-size: 11px; }
    th { background: #4F46E5; color: white; padding: 8px 12px; text-align: left; font-weight: 700; }
    td { padding: 6px 12px; border-bottom: 1px solid #E2E8F0; }
    tr:nth-child(even) td { background: #F8FAFC; }
    .passed { color: #059669; font-weight: 700; }
    .flagged { color: #DC2626; font-weight: 700; }
    .cert { background: #EEF2FF; padding: 12px; border-left: 4px solid #4F46E5; margin-top: 20px; font-size: 10px; color: #475569; }
  </style></head>
  <body>
    <h2>GemsGuard AI — Inspection Quality Report</h2>
    <p>Generated: ${new Date().toLocaleString()}  ·  Scope: ${range}  ·  Cert #QC-2026-8891</p>
    <table>
      <tr><th>Inspection ID</th><th>SKU Code</th><th>Item Description</th><th>Result</th><th>Confidence</th><th>Inspector</th><th>Timestamp</th></tr>
      ${REPORT_ROWS.map(
        (r) =>
          `<tr>
          <td>${r.id}</td><td><b>${r.sku}</b></td><td>${r.item}</td>
          <td class="${r.result === 'Missing Stone' ? 'flagged' : 'passed'}">${r.result}</td>
          <td>${r.conf}</td><td>${r.inspector}</td><td>${r.ts}</td>
        </tr>`,
      ).join('')}
    </table>
    <div class="cert">
      <b>Certificate of Inspection</b><br/>
      This report was generated by GemsGuard AI Neural Vision Engine v8.4.<br/>
      Compliant with ISO 9001:2026. Inspector: Eleanor Vance · SHA-256: a3f8c2d1e9b78891<br/>
      GemsGuard AI ·  CERT #QC-2026-8891
    </div>
  </body></html>`;
  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=UTF-8' });
  const filename = `GemsGuard_Audit_Summary_${Date.now()}.xls`;
  downloadBlob(blob, filename);
  return filename;
};

/* ─────────────────────────────────────────────────────────────
   Premium Export Button
───────────────────────────────────────────────────────────── */
interface ExportBtnProps {
  label: string;
  icon: React.ReactNode;
  successIcon?: React.ReactNode;
  color: string;
  hoverColor: string;
  borderColor: string;
  bgColor: string;
  textColor: string;
  state: ButtonState;
  onClick: () => void;
}

const ExportBtn: React.FC<ExportBtnProps> = ({
  label, icon, successIcon, color, hoverColor, borderColor, bgColor, textColor, state, onClick,
}) => (
  <motion.button
    onClick={onClick}
    disabled={state === 'loading'}
    whileHover={state === 'idle' ? { scale: 1.02, y: -2 } : {}}
    whileTap={state === 'idle' ? { scale: 0.97 } : {}}
    style={{
      flex: 1,
      minWidth: 140,
      height: 48,
      borderRadius: '12px',
      background: state === 'success' ? '#ECFDF5' : bgColor,
      color: state === 'success' ? '#059669' : textColor,
      border: `1.5px solid ${state === 'success' ? '#A7F3D0' : borderColor}`,
      fontSize: '0.85rem',
      fontWeight: 700,
      cursor: state === 'loading' ? 'not-allowed' : 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      fontFamily: 'inherit',
      transition: 'all 0.25s ease',
      boxShadow: state === 'idle' ? `0 2px 8px ${color}22` : 'none',
    }}
  >
    <AnimatePresence mode="wait" initial={false}>
      {state === 'loading' && (
        <motion.span key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
            <Loader2 size={16} />
          </motion.div>
          Processing...
        </motion.span>
      )}
      {state === 'success' && (
        <motion.span key="ok" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {successIcon || <CheckCircle2 size={16} />}
          Downloaded!
        </motion.span>
      )}
      {state === 'idle' && (
        <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {icon}
          {label}
        </motion.span>
      )}
    </AnimatePresence>
  </motion.button>
);

/* ─────────────────────────────────────────────────────────────
   Empty State
───────────────────────────────────────────────────────────── */
const EmptyReports: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
  >
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 6,
        px: 3,
        textAlign: 'center',
      }}
    >
      <Box
        sx={{
          width: 80,
          height: 80,
          borderRadius: '24px',
          backgroundColor: 'rgba(79, 70, 229, 0.06)',
          border: '1.5px dashed rgba(79, 70, 229, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2.5,
          color: 'rgba(79, 70, 229, 0.5)',
        }}
      >
        <ClipboardList size={36} />
      </Box>
      <Typography sx={{ fontWeight: 700, color: '#0F172A', fontSize: '1rem', mb: 0.75 }}>
        No Reports Generated
      </Typography>
      <Typography sx={{ color: '#64748B', fontSize: '0.875rem', maxWidth: 380, lineHeight: 1.6 }}>
        Generate your first AI inspection report to begin maintaining your quality compliance archive.
      </Typography>
    </Box>
  </motion.div>
);

/* ─────────────────────────────────────────────────────────────
   Main Component
───────────────────────────────────────────────────────────── */
export const ReportExportActions: React.FC<ReportExportActionsProps> = ({
  config,
  recentReports,
  onDeleteReport,
}) => {
  const [pdfState, setPdfState] = useState<ButtonState>('idle');
  const [xlsState, setXlsState] = useState<ButtonState>('idle');
  const [csvState, setCsvState] = useState<ButtonState>('idle');
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const triggerState = useCallback(
    (setter: React.Dispatch<React.SetStateAction<ButtonState>>, action: () => void) => {
      setter('loading');
      setTimeout(() => {
        try {
          action();
          setter('success');
          setTimeout(() => setter('idle'), 2200);
        } catch {
          setter('idle');
        }
      }, 900);
    },
    [],
  );

  const handleDownloadPdf = () => {
    triggerState(setPdfState, () => {
      const filename = generatePdf(config);
      setToast({ open: true, message: `PDF downloaded: ${filename}`, severity: 'success' });
    });
  };

  const handleExportExcel = () => {
    triggerState(setXlsState, () => {
      const filename = generateExcel(config);
      setToast({ open: true, message: `Excel exported: ${filename}`, severity: 'success' });
    });
  };

  const handleExportCsv = () => {
    triggerState(setCsvState, () => {
      const filename = generateCsv(config);
      setToast({ open: true, message: `CSV downloaded: ${filename}`, severity: 'success' });
    });
  };

  const getTypeLabel = (reportType: string) => {
    const map: Record<string, string> = {
      executive: 'Executive Report',
      certificate: 'Inspection Certificate',
      daily: 'Daily Summary',
      weekly: 'Weekly Summary',
      monthly: 'Monthly Summary',
      custom: 'Custom Report',
    };
    return map[reportType] ?? 'Inspection Report';
  };

  return (
    <>
      {/* ── Export Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
      >
        <Box
          sx={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '20px',
            boxShadow: '0 4px 24px rgba(15, 23, 42, 0.06)',
            p: 3,
            mb: 3,
          }}
        >
          <Box sx={{ mb: 2.5 }}>
            <Typography sx={{ fontWeight: 700, color: '#0F172A', fontSize: '1rem', mb: 0.5 }}>
              Export &amp; Download
            </Typography>
            <Typography sx={{ color: '#64748B', fontSize: '0.83rem' }}>
              Export formatted certificates or raw audit records for external ERP &amp; quality compliance systems.
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              flexWrap: 'wrap',
            }}
          >
            <ExportBtn
              label="Download PDF"
              icon={<FileText size={16} />}
              color="#EF4444"
              hoverColor="#DC2626"
              borderColor="#FECACA"
              bgColor="#FEF2F2"
              textColor="#DC2626"
              state={pdfState}
              onClick={handleDownloadPdf}
            />
            <ExportBtn
              label="Export Excel"
              icon={<FileSpreadsheet size={16} />}
              color="#10B981"
              hoverColor="#059669"
              borderColor="#A7F3D0"
              bgColor="#ECFDF5"
              textColor="#059669"
              state={xlsState}
              onClick={handleExportExcel}
            />
            <ExportBtn
              label="Export CSV"
              icon={<FileDown size={16} />}
              color="#0EA5E9"
              hoverColor="#0284C7"
              borderColor="#BAE6FD"
              bgColor="#F0F9FF"
              textColor="#0284C7"
              state={csvState}
              onClick={handleExportCsv}
            />
          </Box>
        </Box>
      </motion.div>

      {/* ── Recent Reports ── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
      >
        <Box
          sx={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '20px',
            boxShadow: '0 4px 24px rgba(15, 23, 42, 0.06)',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 2,
              borderBottom: recentReports.length > 0 ? '1px solid #F1F5F9' : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.95rem' }}>
                Recent Generated Reports
              </Typography>
              <Typography sx={{ color: '#64748B', fontSize: '0.78rem', mt: 0.25 }}>
                {recentReports.length} report{recentReports.length !== 1 ? 's' : ''} in archive
              </Typography>
            </Box>
          </Box>

          {recentReports.length === 0 ? (
            <EmptyReports />
          ) : (
            <Box>
              <AnimatePresence initial={false}>
                {recentReports.map((report, i) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, height: 0, y: -8 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                  >
                    <Box
                      sx={{
                        px: 3,
                        py: 1.75,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        borderBottom: i < recentReports.length - 1 ? '1px solid #F8FAFC' : 'none',
                        transition: 'background 0.18s ease',
                        '&:hover': { backgroundColor: '#FAFBFC' },
                      }}
                    >
                      {/* Format icon */}
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '10px',
                          backgroundColor:
                            report.format === 'pdf'
                              ? '#FEF2F2'
                              : report.format === 'excel'
                              ? '#ECFDF5'
                              : '#F0F9FF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          border: '1px solid',
                          borderColor:
                            report.format === 'pdf'
                              ? '#FECACA'
                              : report.format === 'excel'
                              ? '#A7F3D0'
                              : '#BAE6FD',
                        }}
                      >
                        {formatIcons[report.format]}
                      </Box>

                      {/* Filename + meta */}
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontWeight: 600,
                            color: '#0F172A',
                            fontSize: '0.84rem',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {report.filename}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.25 }}>
                          <Typography sx={{ color: '#94A3B8', fontSize: '0.72rem' }}>
                            {formatRelativeTime(report.generatedAt)}
                          </Typography>
                          <Box
                            sx={{
                              width: 3,
                              height: 3,
                              borderRadius: '50%',
                              backgroundColor: '#CBD5E1',
                            }}
                          />
                          <Typography sx={{ color: '#94A3B8', fontSize: '0.72rem' }}>
                            {getTypeLabel(report.reportType)}
                          </Typography>
                          <Box
                            sx={{
                              px: 0.75,
                              py: 0.15,
                              borderRadius: '5px',
                              backgroundColor:
                                report.format === 'pdf'
                                  ? '#FEF2F2'
                                  : report.format === 'excel'
                                  ? '#ECFDF5'
                                  : '#F0F9FF',
                              color:
                                report.format === 'pdf'
                                  ? '#DC2626'
                                  : report.format === 'excel'
                                  ? '#059669'
                                  : '#0284C7',
                              fontSize: '0.62rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                            }}
                          >
                            {report.format}
                          </Box>
                        </Box>
                      </Box>

                      {/* Actions */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                        <Tooltip title="Open Preview">
                          <IconButton
                            size="small"
                            sx={{
                              color: '#64748B',
                              borderRadius: '8px',
                              '&:hover': { backgroundColor: '#F1F5F9', color: '#4F46E5' },
                            }}
                          >
                            <Eye size={15} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Download">
                          <IconButton
                            size="small"
                            sx={{
                              color: '#64748B',
                              borderRadius: '8px',
                              '&:hover': { backgroundColor: '#F1F5F9', color: '#0F172A' },
                            }}
                          >
                            <Download size={15} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() => onDeleteReport(report.id)}
                            sx={{
                              color: '#94A3B8',
                              borderRadius: '8px',
                              '&:hover': { backgroundColor: '#FEF2F2', color: '#EF4444' },
                            }}
                          >
                            <Trash2 size={15} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </motion.div>
                ))}
              </AnimatePresence>
            </Box>
          )}
        </Box>
      </motion.div>

      {/* Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          severity={toast.severity}
          icon={<CheckCircle2 size={18} />}
          sx={{ width: '100%', borderRadius: '12px', fontWeight: 600 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ReportExportActions;
