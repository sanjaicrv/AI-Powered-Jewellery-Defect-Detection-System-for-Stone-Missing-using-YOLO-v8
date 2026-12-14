import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, ArrowUpDown, Download, FileText, FileSpreadsheet,
  Trash2, Eye, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight,
  X, Gem, ScanLine, ChevronDown, Clock, Target, Shield, BarChart2,
  Image as ImageIcon, ExternalLink, RefreshCw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {request,report,useRemote,evidence} from '../services/guard';
import {useRecords} from '../services/records';
type DetectionRecord=any;
function EvidencePanel({id}){
 const {user}=useAuth();
 const {value,error,reload}=useRemote<any>('inspections/'+id,null);
 if(!value)return <p>{error||'Loading evidence…'}</p>;
 const {inspection:r,detections,files}=value;
 return <section className="space-y-3 py-4 text-sm">
  <b>{r.count} missing stones · {r.frames} frames · {r.type==='LIVE'?'Final threshold':'Threshold'} {Math.round(r.confidence*100)}%</b>
  {detections.map(d=><p key={d.id}>#{d.frameNumber} · {d.label} · {(100*d.score).toFixed(1)}% · threshold {Math.round(100*d.threshold)}% · {[d.x1,d.y1,d.x2,d.y2].map(Math.round).join(', ')}</p>)}
  <div className="grid grid-cols-2 gap-3">{files.map(f=><a key={f.id} href={evidence(f)} target="_blank" rel="noreferrer" className="text-indigo-600">
   {f.kind} #{f.frameNumber}{f.kind!=='REPORT'&&<img loading="lazy" src={evidence(f)} className="w-full rounded-lg"/>}
  </a>)}</div>
  {r.verified?<b>Verified by admin</b>:user.role==='Admin'&&r.count>0&&r.status==='COMPLETED'?<button className="rounded-xl bg-indigo-600 text-white px-4 py-2" onClick={()=>request('admin/verify/'+id,'PUT').then(reload).catch(e=>alert(e.message))}>Verify defects</button>:null}
 </section>
}

import { exportCsvReport, exportExcelReport } from '../utils/exportUtils';
import { useNavigate } from 'react-router-dom';

// ─── Design tokens ─────────────────────────────────────────────────────────
const FONT = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

// ─── Helpers ─────────────────────────────────────────────────────────────────
const confColor = (c: number) => c >= 90 ? '#10B981' : c >= 80 ? '#F59E0B' : '#F43F5E';
const confBg    = (c: number) => c >= 90 ? '#F0FDF4' : c >= 80 ? '#FFFBEB' : '#FFF1F2';
const relDate   = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// ─── Quick-filter chip config ──────────────────────────────────────────────
type Chip = 'ALL' | 'MISSING_STONE' | 'QUALITY_PASSED' | 'HIGH_CONF' | 'RECENT';
const CHIPS: { id: Chip; label: string }[] = [
  { id: 'ALL',           label: 'All' },
  { id: 'MISSING_STONE', label: '⚠ Missing Stone' },
  { id: 'QUALITY_PASSED',label: '✓ Passed' },
  { id: 'HIGH_CONF',     label: 'High Confidence' },
  { id: 'RECENT',        label: 'Last 24h' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Summary stat card */
const StatCard: React.FC<{ label: string; value: React.ReactNode; icon: React.ReactNode; accent?: string }> = ({ label, value, icon, accent = '#4F46E5' }) => (
  <motion.div whileHover={{ y: -3, boxShadow: '0 12px 28px rgba(15,23,42,0.09)' }} style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: '20px 22px', flex: 1, minWidth: 140, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
      <div style={{ width: 32, height: 32, borderRadius: 9, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: accent }}>{icon}</div>
      </div>
    </div>
    <p style={{ fontSize: 26, fontWeight: 900, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.03em', fontFamily: FONT }}>{value}</p>
    <p style={{ fontSize: 12, color: '#94A3B8', margin: 0, fontWeight: 500 }}>{label}</p>
  </motion.div>
);

/** Confidence bar pill */
const ConfBar: React.FC<{ value: number }> = ({ value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <div style={{ width: 60, height: 5, borderRadius: 4, background: '#F1F5F9', overflow: 'hidden' }}>
      <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} style={{ height: '100%', borderRadius: 4, background: confColor(value) }} />
    </div>
    <span style={{ fontSize: 13, fontWeight: 700, color: confColor(value), fontFamily: 'monospace' }}>{value}%</span>
  </div>
);

/** Result pill */
const ResultPill: React.FC<{ result: DetectionRecord['result'] }> = ({ result }) => {
  const isMissing = result === 'MISSING_STONE';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, fontFamily: FONT, background: isMissing ? '#FFF1F2' : '#F0FDF4', color: isMissing ? '#F43F5E' : '#10B981', border: `1px solid ${isMissing ? '#FCA5A5' : '#86EFAC'}` }}>
      {isMissing ? <AlertCircle size={11} /> : <CheckCircle2 size={11} />}
      {isMissing ? 'Missing Stone' : 'Passed'}
    </span>
  );
};

/** Icon action button with tooltip */
const IconBtn: React.FC<{ icon: React.ReactNode; tip: string; onClick: () => void; variant?: 'default' | 'danger' | 'primary'; disabled?: boolean }> = ({ icon, tip, onClick, variant = 'default', disabled }) => {
  const [hover, setHover] = useState(false);
  const colors = { default: { bg: '#F1F5F9', color: '#475569', hover: '#E2E8F0' }, danger: { bg: '#FFF1F2', color: '#F43F5E', hover: '#FFE4E6' }, primary: { bg: '#EEF2FF', color: '#4F46E5', hover: '#E0E7FF' } };
  const c = colors[variant];
  return (
    <div style={{ position: 'relative' }}>
      <motion.button
        whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onClick={onClick} disabled={disabled} aria-label={tip}
        style={{ width: 32, height: 32, borderRadius: 9, border: 'none', background: hover ? c.hover : c.bg, color: c.color, cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s ease', opacity: disabled ? 0.4 : 1 }}
      >
        {icon}
      </motion.button>
      <AnimatePresence>
        {hover && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
            style={{ position: 'absolute', bottom: 'calc(100% + 6px)', left: '50%', transform: 'translateX(-50%)', background: '#0F172A', color: '#fff', fontSize: 10, fontWeight: 600, padding: '4px 8px', borderRadius: 6, whiteSpace: 'nowrap', zIndex: 50, pointerEvents: 'none', fontFamily: FONT }}>
            {tip}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Detail Drawer ────────────────────────────────────────────────────────────
const DetailDrawer: React.FC<{ scan: DetectionRecord | null; onClose: () => void; onDownloadPdf: (s: DetectionRecord) => void; onDownloadExcel: (s: DetectionRecord) => void; userName: string }> = ({ scan, onClose, onDownloadPdf, onDownloadExcel, userName }) => (
  <AnimatePresence>
    {scan && (
      <>
        {/* Backdrop */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(4px)', zIndex: 100 }} />
        {/* Drawer */}
        <motion.div
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 420, background: '#fff', zIndex: 101, display: 'flex', flexDirection: 'column', boxShadow: '-8px 0 48px rgba(15,23,42,0.12)', overflowY: 'auto' }}
        >
          {/* Drawer header */}
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
            <div>
              <p style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.01em', fontFamily: FONT }}>Inspection Detail</p>
              <p style={{ fontSize: 11, color: '#94A3B8', margin: '2px 0 0', fontFamily: 'monospace' }}>{scan.id}</p>
            </div>
            <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} onClick={onClose}
              style={{ width: 32, height: 32, borderRadius: 9, border: 'none', background: '#F1F5F9', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <X size={15} />
            </motion.button>
          </div>

          {/* Image preview */}
          <div style={{ padding: '20px 24px 0' }}>
            <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(15,23,42,0.07)', background: '#0F172A', height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {scan.originalImage ? (
                <img src={scan.originalImage} alt={scan.filename} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <ImageIcon size={40} style={{ color: '#334155' }} />
              )}
            </div>
          </div>

          {/* Metadata */}
          <div style={{ padding: '20px 24px', flex: 1 }}>
            {/* Result badge */}
{scan.status!=='COMPLETED'?<strong>{scan.status}</strong>:<><div style={{padding:12}}>
              {scan.result === 'MISSING_STONE' ? <AlertCircle size={20} style={{ color: '#F43F5E' }} /> : <CheckCircle2 size={20} style={{ color: '#10B981' }} />}
              <div>
                <p style={{ fontSize: 13, fontWeight: 800, color: scan.result === 'MISSING_STONE' ? '#9F1239' : '#065F46', margin: 0, fontFamily: FONT }}>
                  {scan.result === 'MISSING_STONE' ? 'Missing Stone Detected' : 'Quality Passed'}
                </p>
                <p style={{ fontSize: 11, color: scan.result === 'MISSING_STONE' ? '#FB7185' : '#34D399', margin: '2px 0 0', fontWeight: 500 }}>
                  {scan.result === 'MISSING_STONE' ? 'Route to remediation' : 'No missing stone detected'}
                </p>
              </div>
            </div>

            {/* Confidence bar */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Average detection confidence</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: confColor(scan.confidence), fontFamily: 'monospace' }}>{scan.confidence}%</span>
              </div>
              <div style={{ height: 6, borderRadius: 4, background: '#F1F5F9', overflow: 'hidden' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${scan.confidence}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} style={{ height: '100%', borderRadius: 4, background: `linear-gradient(90deg, ${confColor(scan.confidence)}, ${confColor(scan.confidence)}cc)` }} />
              </div>
            </div>

</>}
            {[
              { label: 'Inspection', value: scan.filename },
              { label: 'Inspection ID', value: <span style={{ fontFamily: 'monospace', fontSize: 11 }}>{scan.id}</span> },
              { label: 'Status', value: <span style={{ fontWeight: 700, color: scan.status === 'FLAGGED' ? '#F43F5E' : '#10B981' }}>{scan.status}</span> },
{label:'Inspector',value:scan.inspector},{label:'AI model',value:scan.model},{label:'Total inference',value:Math.round(scan.ms)+' ms'},
              { label: 'Date', value: new Date(scan.createdAt).toLocaleString() },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid #F8FAFC', fontSize: 13 }}>
                <span style={{ color: '#94A3B8', fontWeight: 500 }}>{label}</span>
                <span style={{ color: '#1E293B', fontWeight: 600, textAlign: 'right', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: FONT }}>{value}</span>
              </div>
            ))}

<EvidencePanel key={scan.id} id={scan.id}/>
          </div>

          {/* Drawer actions */}
          <div style={{ padding: '16px 24px', borderTop: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', gap: 10, position: 'sticky', bottom: 0, background: '#fff' }}>
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} onClick={() => onDownloadPdf(scan)}
              style={{ height: 48, borderRadius: 14, border: 'none', background: 'linear-gradient(135deg,#4F46E5,#2563EB)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: FONT, boxShadow: '0 4px 14px rgba(79,70,229,0.3)' }}>
              <FileText size={15} /> Download PDF Report
            </motion.button>
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} onClick={() => onDownloadExcel(scan)}
              style={{ height: 48, borderRadius: 14, border: '1px solid rgba(15,23,42,0.1)', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: FONT }}>
              <FileSpreadsheet size={15} /> Export Excel
            </motion.button>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

// ─── Delete confirmation modal ────────────────────────────────────────────────
const DeleteModal: React.FC<{ scan: DetectionRecord | null; onConfirm: () => void; onCancel: () => void }> = ({ scan, onConfirm, onCancel }) => (
  <AnimatePresence>
    {scan && (
      <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(4px)', zIndex: 200 }} />
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 340, damping: 28 }}
          style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', background: '#fff', borderRadius: 24, padding: 28, zIndex: 201, width: 400, boxShadow: '0 24px 64px rgba(15,23,42,0.18)', fontFamily: FONT }}
        >
          <div style={{ width: 48, height: 48, borderRadius: 14, background: '#FFF1F2', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
            <Trash2 size={22} style={{ color: '#F43F5E' }} />
          </div>
          <p style={{ fontSize: 17, fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>Delete Inspection Record?</p>
          <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 24px', lineHeight: 1.6 }}>
            Are you sure you want to permanently delete record <strong style={{ color: '#0F172A' }}>{scan.filename}</strong>? This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={onCancel} style={{ flex: 1, height: 44, borderRadius: 12, border: '1px solid rgba(15,23,42,0.1)', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: FONT }}>Cancel</button>
            <button onClick={onConfirm} style={{ flex: 1, height: 44, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#F43F5E,#DC2626)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: FONT, boxShadow: '0 4px 14px rgba(244,63,94,0.3)' }}>Delete Permanently</button>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast: React.FC<{ message: string; open: boolean; onClose: () => void }> = ({ message, open, onClose }) => (
  <AnimatePresence>
    {open && (
      <motion.div initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.3 }}
        style={{ position: 'fixed', bottom: 28, right: 28, background: '#0F172A', color: '#fff', padding: '13px 18px', borderRadius: 14, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10, zIndex: 300, boxShadow: '0 8px 28px rgba(15,23,42,0.2)', fontFamily: FONT, maxWidth: 340 }}>
        <CheckCircle2 size={16} style={{ color: '#10B981', flexShrink: 0 }} />
        {message}
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 0, display: 'flex', marginLeft: 4 }}><X size={14} /></button>
      </motion.div>
    )}
  </AnimatePresence>
);

// ─── Export dropdown ──────────────────────────────────────────────────────────
const ExportDropdown: React.FC<{ onCsv: () => void; onExcel: () => void; disabled: boolean }> = ({ onCsv, onExcel, disabled }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} onClick={() => !disabled && setOpen((p) => !p)} disabled={disabled}
        style={{ height: 40, padding: '0 16px', borderRadius: 12, border: '1px solid rgba(15,23,42,0.1)', background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 7, opacity: disabled ? 0.45 : 1, fontFamily: FONT, boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}>
        <Download size={14} style={{ color: '#4F46E5' }} /> Export All <ChevronDown size={13} />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.15 }}
            style={{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, background: '#fff', borderRadius: 14, border: '1px solid rgba(15,23,42,0.08)', boxShadow: '0 8px 28px rgba(15,23,42,0.12)', zIndex: 50, minWidth: 180, overflow: 'hidden' }}>
            {[
              { icon: <FileText size={14} style={{ color: '#4F46E5' }} />, label: 'Export CSV', action: () => { onCsv(); setOpen(false); } },
              { icon: <FileSpreadsheet size={14} style={{ color: '#10B981' }} />, label: 'Export Excel', action: () => { onExcel(); setOpen(false); } },
            ].map(({ icon, label, action }) => (
              <button key={label} onClick={action} style={{ display: 'flex', alignItems: 'center', gap: 9, width: '100%', padding: '11px 16px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#374151', fontFamily: FONT, transition: 'background 0.1s' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#F8FAFC')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
              >
                {icon} {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Use useEffect for dropdown outside click
function useEffect(fn: () => (() => void) | void, deps: any[]) {
  return React.useEffect(fn, deps);
}

// ─── Main page ────────────────────────────────────────────────────────────────
export const HistoryPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const admin = user.role === 'Admin';
  const [mineOnly, setMineOnly] = useState(false);

  const [searchTerm, setSearchTerm]         = useState('');
  const [statusFilter, setStatusFilter]     = useState<string>('ALL');
  const [confidenceFilter, setConfFilter]   = useState<string>('ALL');
  const [sortBy, setSortBy]                 = useState('NEWEST');
  const [chip, setChip]                     = useState<Chip>('ALL');
  const [page, setPage]                     = useState(1);
  const [rowsPerPage, setRowsPerPage]       = useState(10);

  const [selectedScan, setSelectedScan]     = useState<DetectionRecord | null>(null);
  const [deleteTarget, setDeleteTarget]     = useState<DetectionRecord | null>(null);
  const [toast, setToast]                   = useState({ open: false, msg: '' });

  const showToast = (msg: string) => setToast({ open: true, msg });

  const {rows, reload, error} = useRecords();
  // Spring already restricts the rows to the account's permissions. Narrow
  // the same list for the table, totals and both export formats.
  const userScans = useMemo(
    () => admin && !mineOnly ? rows : rows.filter(row => row.userId === user.id),
    [rows, admin, mineOnly, user.id]
  );
  const handleDelete=async()=>{
    if (!deleteTarget) return;
    try{await request('admin/inspections/'+deleteTarget.id,'DELETE')}catch(e){showToast(e.message);return}
    reload();
    showToast(`Record ${deleteTarget.id} deleted.`);
    setDeleteTarget(null);
    if (selectedScan?.id === deleteTarget.id) setSelectedScan(null);
  };

const handlePdf=(scan)=>scan.status==='COMPLETED'?report(scan.id):showToast('Only completed inspections can be reported.');

  const handleExcel = (scan: DetectionRecord) => {
    const f = exportExcelReport([scan]);
    showToast(`Exported: ${f}`);
  };

  const handleExportAllCsv   = () => { showToast(`Exported ${userScans.length} records as CSV.`); exportCsvReport(userScans); };
  const handleExportAllExcel = () => { showToast(`Exported ${userScans.length} records as Excel.`); exportExcelReport(userScans); };

  // Summary stats
  const stats = useMemo(() => {
    const total    = userScans.length;
    const missing  = userScans.filter((s) => s.result === 'MISSING_STONE').length;
    const withBoxes=userScans.filter(s=>s.count&&s.status==='COMPLETED');
    const n=withBoxes.reduce((n,s)=>n+s.count,0);
    return {total,missing,avgConf:n?Math.round(withBoxes.reduce((n,s)=>n+s.count*s.confidence,0)/n):0,reports:userScans.reduce((n,s)=>n+Number(s.reports),0)};
  }, [userScans]);

  // Filter + sort
  const filtered = useMemo(() => {
    const now = Date.now();
    return userScans
      .filter((s) => {
        const matchSearch = !searchTerm || s.filename.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || s.result === statusFilter;
        let matchConf = true;
        if (confidenceFilter === 'HIGH') matchConf = s.confidence >= 90;
        if (confidenceFilter === 'MID')  matchConf = s.confidence >= 80 && s.confidence < 90;
        if (confidenceFilter === 'LOW')  matchConf = s.confidence < 80;
        let matchChip = true;
        if (chip === 'MISSING_STONE')  matchChip = s.result === 'MISSING_STONE';
        if (chip === 'QUALITY_PASSED') matchChip = s.result === 'QUALITY_PASSED';
        if (chip === 'HIGH_CONF')      matchChip = s.confidence >= 90;
        if (chip === 'RECENT')         matchChip = now - new Date(s.createdAt).getTime() < 86400000;
        return matchSearch && matchStatus && matchConf && matchChip;
      })
      .sort((a, b) => {
        if (sortBy === 'NEWEST')    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sortBy === 'OLDEST')    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (sortBy === 'CONF_HIGH') return b.confidence - a.confidence;
        if (sortBy === 'CONF_LOW')  return a.confidence - b.confidence;
        if (sortBy === 'NAME_AZ')   return a.filename.localeCompare(b.filename);
        return 0;
      });
  }, [userScans, searchTerm, statusFilter, confidenceFilter, sortBy, chip]);

  const totalPages    = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const paginated     = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const firstItem     = filtered.length === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const lastItem      = Math.min(page * rowsPerPage, filtered.length);

  const resetFilters = () => { setSearchTerm(''); setStatusFilter('ALL'); setConfFilter('ALL'); setChip('ALL'); setPage(1); };

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', fontFamily: FONT, backgroundColor: '#F8FAFC', color: '#0F172A', padding: '28px 24px 64px' }}>
      <div style={{ maxWidth: 1360, margin: '0 auto' }}>

        {/* ── Page header ──────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ScanLine size={18} style={{ color: '#4F46E5' }} />
              </div>
              <h1 style={{ fontSize: 23, fontWeight: 900, margin: 0, letterSpacing: '-0.025em', color: '#0F172A' }}>Inspection History</h1>
              <span style={{ padding: '3px 10px', borderRadius: 20, background: '#EEF2FF', color: '#4F46E5', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>Workspace Records</span>
            </div>
            {admin ? (
              <div role="group" aria-label="Inspection scope" className="mt-3 inline-flex rounded-xl bg-slate-200/70 p-1">
                {['All inspections', 'My inspections'].map((label, index) => {
                  const mine = index === 1;
                  return (
                    <button key={label} type="button" aria-pressed={mineOnly === mine}
                      onClick={() => { setMineOnly(mine); resetFilters(); }}
                      className={'rounded-lg px-4 py-2 text-sm font-semibold ' +
                        (mineOnly === mine ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900')}>
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : <p className="ml-11 text-sm text-slate-500">Your inspections</p>}
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
          </div>
          <ExportDropdown onCsv={handleExportAllCsv} onExcel={handleExportAllExcel} disabled={userScans.length === 0} />
        </motion.div>

        {/* ── Summary stat cards ───────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }} style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
          <StatCard label="Total Inspections" value={stats.total} icon={<BarChart2 size={16} />} accent="#4F46E5" />
          <StatCard label="Missing Stone Detected" value={stats.missing} icon={<AlertCircle size={16} />} accent="#F43F5E" />
          <StatCard label="Average Confidence" value={stats.avgConf ? `${stats.avgConf}%` : '—'} icon={<Target size={16} />} accent="#10B981" />
          <StatCard label="Reports Generated" value={stats.reports} icon={<FileText size={16} />} accent="#8B5CF6" />
        </motion.div>

        {/* ── Search & filter bar ──────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 }}
          style={{ background: '#fff', borderRadius: 18, border: '1px solid rgba(15,23,42,0.07)', padding: '14px 18px', marginBottom: 12, boxShadow: '0 1px 4px rgba(15,23,42,0.04)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 280px', minWidth: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none' }} />
            <input
              value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
              placeholder="Search by filename, inspection ID..."
              style={{ width: '100%', height: 38, paddingLeft: 34, paddingRight: 14, borderRadius: 10, border: '1px solid rgba(15,23,42,0.09)', background: '#F8FAFC', fontSize: 13, fontWeight: 500, color: '#0F172A', outline: 'none', fontFamily: FONT, boxSizing: 'border-box', transition: 'border 0.15s' }}
              onFocus={(e) => (e.target.style.borderColor = '#4F46E5')}
              onBlur={(e)  => (e.target.style.borderColor = 'rgba(15,23,42,0.09)')}
            />
          </div>

          {/* Dropdowns */}
          {[
            { value: statusFilter, onChange: (v: string) => { setStatusFilter(v); setPage(1); }, options: [['ALL','All Results'],['MISSING_STONE','Missing Stone'],['QUALITY_PASSED','Passed']] },
            { value: confidenceFilter, onChange: (v: string) => { setConfFilter(v); setPage(1); }, options: [['ALL','All Confidence'],['HIGH','High (≥90%)'],['MID','Medium (80–89%)'],['LOW','Low (<80%)']] },
            { value: sortBy, onChange: (v: string) => setSortBy(v), options: [['NEWEST','Newest First'],['OLDEST','Oldest First'],['CONF_HIGH','Confidence ↓'],['CONF_LOW','Confidence ↑'],['NAME_AZ','Inspection A–Z']] },
          ].map(({ value, onChange, options }, i) => (
            <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', height: 38, borderRadius: 10, border: '1px solid rgba(15,23,42,0.09)', background: '#F8FAFC', cursor: 'pointer' }}>
              <Filter size={12} style={{ color: '#94A3B8', flexShrink: 0 }} />
              <select value={value} onChange={(e) => onChange(e.target.value)} style={{ background: 'transparent', border: 'none', fontSize: 12, fontWeight: 600, color: '#374151', outline: 'none', cursor: 'pointer', fontFamily: FONT }}>
                {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          ))}

          {/* Reset */}
          {(searchTerm || statusFilter !== 'ALL' || confidenceFilter !== 'ALL' || chip !== 'ALL') && (
            <button onClick={resetFilters} style={{ height: 38, padding: '0 12px', borderRadius: 10, border: '1px solid rgba(244,63,94,0.2)', background: '#FFF1F2', color: '#F43F5E', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontFamily: FONT }}>
              <X size={12} /> Reset
            </button>
          )}
        </motion.div>

        {/* ── Quick filter chips ──────────────────────────────── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.1 }} style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {CHIPS.map((c) => (
            <motion.button key={c.id} whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} onClick={() => { setChip(c.id); setPage(1); }}
              style={{ height: 32, padding: '0 14px', borderRadius: 20, border: `1px solid ${chip === c.id ? '#4F46E5' : 'rgba(15,23,42,0.08)'}`, background: chip === c.id ? '#EEF2FF' : '#fff', color: chip === c.id ? '#4F46E5' : '#64748B', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s ease', fontFamily: FONT }}>
              {c.label}
            </motion.button>
          ))}
          <span style={{ marginLeft: 'auto', alignSelf: 'center', fontSize: 12, color: '#94A3B8', fontWeight: 500 }}>
            {filtered.length} record{filtered.length !== 1 ? 's' : ''}
          </span>
        </motion.div>

        {/* ── Content area ─────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {userScans.length === 0 ? (
            /* ── Empty state (no records) ── */
            <motion.div key="empty" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ background: '#fff', borderRadius: 24, border: '1px solid rgba(15,23,42,0.07)', padding: '72px 40px', textAlign: 'center', boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} style={{ width: 72, height: 72, borderRadius: 22, background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Gem size={32} style={{ color: '#4F46E5' }} />
              </motion.div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: '0 0 10px', letterSpacing: '-0.01em' }}>No Inspection History Yet</h3>
              <p style={{ fontSize: 14, color: '#64748B', margin: '0 0 28px', maxWidth: 380, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.7 }}>
                Start an image, video or live inspection to see results here.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} onClick={() => navigate('/image')}
                  style={{ height: 44, padding: '0 22px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#4F46E5,#2563EB)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: FONT, boxShadow: '0 4px 14px rgba(79,70,229,0.3)', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <ScanLine size={15} /> Go to Image Detection
                </motion.button>
                <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} onClick={() => navigate('/live')}
                  style={{ height: 44, padding: '0 22px', borderRadius: 12, border: '1px solid rgba(15,23,42,0.1)', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 7 }}>
                  Go to Live Detection
                </motion.button>
              </div>
            </motion.div>
          ) : filtered.length === 0 ? (
            /* ── No filter results ── */
            <motion.div key="noresults" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ background: '#fff', borderRadius: 24, border: '1px solid rgba(15,23,42,0.07)', padding: '48px 40px', textAlign: 'center', boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Search size={24} style={{ color: '#CBD5E1' }} />
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', margin: '0 0 8px' }}>No Records Match Filters</h3>
              <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 20px' }}>Try adjusting your search or filter criteria.</p>
              <button onClick={resetFilters} style={{ height: 38, padding: '0 18px', borderRadius: 10, border: 'none', background: '#EEF2FF', color: '#4F46E5', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: FONT }}>Clear Filters</button>
            </motion.div>
          ) : (
            /* ── Data table ── */
            <motion.div key="table" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ background: '#fff', borderRadius: 24, border: '1px solid rgba(15,23,42,0.07)', overflow: 'hidden', boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>

              {/* Table header */}
              <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 130px 140px 160px 120px', gap: 0, padding: '12px 24px', borderBottom: '1px solid #F1F5F9', background: '#FAFBFD' }}>
                {['Image', 'Inspection / ID', 'Result', 'Confidence', 'Date', 'Actions'].map((h, i) => (
                  <span key={h} style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.07em', textTransform: 'uppercase', textAlign: i === 5 ? 'right' : 'left' }}>{h}</span>
                ))}
              </div>

              {/* Rows */}
              <div>
                {paginated.map((scan, idx) => (
                  <motion.div
                    key={scan.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    whileHover={{ backgroundColor: '#FAFBFD', boxShadow: 'inset 0 0 0 1px rgba(79,70,229,0.06)' }}
                    style={{ display: 'grid', gridTemplateColumns: '60px 1fr 130px 140px 160px 120px', alignItems: 'center', gap: 0, padding: '0 24px', minHeight: 72, borderBottom: idx < paginated.length - 1 ? '1px solid #F8FAFC' : 'none', cursor: 'pointer', transition: 'all 0.15s ease' }}
                    onClick={() => setSelectedScan(scan)}
                  >
                    {/* Thumbnail */}
                    <div>
                      <div style={{ width: 44, height: 44, borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(15,23,42,0.07)', background: '#F1F5F9' }}>
                        {scan.originalImage
                          ? <img src={scan.originalImage} alt={scan.filename} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ImageIcon size={16} style={{ color: '#CBD5E1' }} /></div>
                        }
                      </div>
                    </div>

                    {/* Inspection */}
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>{scan.filename}</p>
                      <p style={{ fontSize: 11, color: '#94A3B8', margin: 0, fontFamily: 'monospace' }}>{scan.id}</p>
                    </div>

                    {/* Result */}
<div>{scan.status==='COMPLETED'?<ResultPill result={scan.result}/>:scan.status}</div>

                    {/* Confidence */}
                    <div onClick={(e) => e.stopPropagation()}>
{scan.count?<ConfBar value={scan.confidence}/>:'—'}
                    </div>

                    {/* Date */}
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: '0 0 1px' }}>{relDate(scan.createdAt)}</p>
                      <p style={{ fontSize: 11, color: '#94A3B8', margin: 0, fontFamily: 'monospace' }}>{new Date(scan.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
                      <IconBtn icon={<Eye size={13} />}          tip="View Details"   onClick={() => setSelectedScan(scan)} variant="primary" />
                      <IconBtn icon={<FileText size={13} />}     tip="Download PDF"   onClick={() => handlePdf(scan)} variant="default" />
                      <IconBtn icon={<FileSpreadsheet size={13} />} tip="Export Excel" onClick={() => handleExcel(scan)} variant="default" />
                      {admin && scan.status !== 'RUNNING' && (
                        <IconBtn icon={<Trash2 size={13}/>} tip="Delete Record" onClick={() => setDeleteTarget(scan)} variant="danger"/>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderTop: '1px solid #F1F5F9', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#64748B' }}>
                  <span>Showing {firstItem}–{lastItem} of {filtered.length} inspections</span>
                  <span style={{ color: '#E2E8F0' }}>·</span>
                  <select value={rowsPerPage} onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); }} style={{ border: '1px solid rgba(15,23,42,0.09)', borderRadius: 8, padding: '4px 8px', fontSize: 12, fontWeight: 600, color: '#374151', background: '#F8FAFC', outline: 'none', fontFamily: FONT, cursor: 'pointer' }}>
                    {[5, 10, 25, 50].map((n) => <option key={n} value={n}>{n} per page</option>)}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button onClick={() => setPage(1)} disabled={page === 1} style={{ height: 32, width: 32, borderRadius: 9, border: '1px solid rgba(15,23,42,0.09)', background: '#fff', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ChevronLeft size={13} />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    const p = totalPages <= 5 ? i + 1 : page <= 3 ? i + 1 : page >= totalPages - 2 ? totalPages - 4 + i : page - 2 + i;
                    return (
                      <button key={p} onClick={() => setPage(p)} style={{ height: 32, minWidth: 32, padding: '0 8px', borderRadius: 9, border: `1px solid ${page === p ? '#4F46E5' : 'rgba(15,23,42,0.09)'}`, background: page === p ? '#4F46E5' : '#fff', color: page === p ? '#fff' : '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: FONT }}>
                        {p}
                      </button>
                    );
                  })}
                  <button onClick={() => setPage(totalPages)} disabled={page === totalPages} style={{ height: 32, width: 32, borderRadius: 9, border: '1px solid rgba(15,23,42,0.09)', background: '#fff', cursor: page === totalPages ? 'not-allowed' : 'pointer', opacity: page === totalPages ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Detail drawer ─────────────────────────────────────── */}
      <DetailDrawer
        scan={selectedScan}
        onClose={() => setSelectedScan(null)}
        onDownloadPdf={handlePdf}
        onDownloadExcel={handleExcel}
        userName={user?.name || 'Inspector'}
      />

      {/* ── Delete modal ──────────────────────────────────────── */}
      <DeleteModal
        scan={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* ── Toast ─────────────────────────────────────────────── */}
      <Toast message={toast.msg} open={toast.open} onClose={() => setToast({ open: false, msg: '' })} />
    </div>
  );
};

export default HistoryPage;
