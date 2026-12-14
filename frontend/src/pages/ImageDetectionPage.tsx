import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, ImageIcon, ScanLine, CheckCircle2, AlertCircle, FileText,
  Download, RotateCw, ZoomIn, ZoomOut, Maximize2, RefreshCw,
  Layers, Eye, SplitSquareHorizontal, Box as BoxIcon, Cpu,
  Clock, Target, Shield, Sparkles, X, ChevronRight, Play,
  BarChart2, FileSpreadsheet, Camera,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {upload,report,request} from '../services/guard';
import {ConfidenceSlider,useThreshold} from '../components/ConfidenceSlider'

// ─── Typography & Design tokens ──────────────────────────────────────────────
const FONT = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

// ─── Detection steps ─────────────────────────────────────────────────────────
const STEPS = [
  { label: 'Running inspection…', pct: 10 },
  { label: 'Preprocessing macrograph...', pct: 32 },
  { label: 'Running YOLOv8 detection...', pct: 58 },
  { label: 'Analyzing confidence scores...', pct: 82 },
  { label: 'Detection complete.', pct: 100 },
];

// ─── View modes ──────────────────────────────────────────────────────────────
type ViewMode = 'original' | 'overlay' | 'split';

// ─── Helpers ─────────────────────────────────────────────────────────────────
function downloadCsv(params: {
  id: string; filename: string; inspector: string;
  result: string; confidence: number; inferenceMs: number; timestamp: string;
}) {
  const csv = [
    ['Inspection ID', 'File Name', 'Date', 'Confidence (%)', 'Detection Result', 'Inference Time (ms)', 'Inspector'],
    [params.id, params.filename, params.timestamp, params.confidence, params.result, params.inferenceMs, params.inspector],
  ].map((r) => r.map(v=>'"'+String(v).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${params.id}.csv`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Scanning line animation over the image */
const ScanningOverlay: React.FC<{ step: number }> = ({ step }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 10, pointerEvents: 'none', overflow: 'hidden', borderRadius: 20 }}>
    {/* Blur overlay */}
    <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(1.5px)', background: 'rgba(15,23,42,0.28)' }} />
    {/* Scanning line */}
    <motion.div
      animate={{ top: ['8%', '92%', '8%'] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{
        position: 'absolute', left: 0, right: 0, height: 2,
        background: 'linear-gradient(90deg, transparent, #4F46E5, #06B6D4, #4F46E5, transparent)',
        boxShadow: '0 0 12px 3px rgba(79,70,229,0.5)',
      }}
    />
    {/* Step label */}
    <div style={{
      position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)',
      background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)',
      border: '1px solid rgba(79,70,229,0.4)', borderRadius: 12,
      padding: '10px 20px', textAlign: 'center',
    }}>
<strong style={{color:"white"}}>Running YOLOv8…</strong>
    </div>
  </div>
);

const ViewBtn: React.FC<{ active: boolean; icon: React.ReactNode; label: string; onClick: () => void }> = ({ active, icon, label, onClick }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '7px 14px', borderRadius: 10,
      border: `1px solid ${active ? '#4F46E5' : 'transparent'}`,
      background: active ? '#EEF2FF' : 'transparent',
      color: active ? '#4F46E5' : '#64748B',
      fontSize: 13, fontWeight: 600, cursor: 'pointer',
      transition: 'all 0.15s ease', fontFamily: FONT,
    }}
  >
    {icon} {label}
  </button>
);

/** Action button */
const ActionBtn: React.FC<{
  icon: React.ReactNode; label: string; onClick: () => void;
  variant?: 'primary' | 'secondary' | 'ghost'; disabled?: boolean; loading?: boolean;
}> = ({ icon, label, onClick, variant = 'secondary', disabled, loading }) => {
  const styles: Record<string, React.CSSProperties> = {
    primary: {
      background: 'linear-gradient(135deg, #4F46E5, #2563EB)',
      color: '#fff', border: 'none',
      boxShadow: '0 4px 14px rgba(79,70,229,0.3)',
    },
    secondary: {
      background: '#fff', color: '#374151',
      border: '1px solid rgba(15,23,42,0.1)',
    },
    ghost: {
      background: 'transparent', color: '#64748B', border: 'none',
    },
  };
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={!disabled ? { y: -2, boxShadow: '0 8px 20px rgba(15,23,42,0.12)' } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        height: 52, padding: '0 24px', borderRadius: 14,
        fontSize: 14, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'all 0.15s ease', fontFamily: FONT,
        ...styles[variant],
      }}
    >
      {loading ? (
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
          <RefreshCw size={15} />
        </motion.div>
      ) : icon}
      {label}
    </motion.button>
  );
};

/** Result stat row */
const StatRow: React.FC<{ label: string; value: React.ReactNode; icon?: React.ReactNode }> = ({ label, value, icon }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #F1F5F9' }}>
    <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, color: '#64748B', fontWeight: 500 }}>
      {icon}{label}
    </span>
    <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{value}</span>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
export const ImageDetectionPage: React.FC = () => {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // ── State ──────────────────────────────────────────────────────────────────
  const [image, setImage] = useState<{ url: string; name: string } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('original');
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectStep, setDetectStep] = useState(0);
  const [result, setResult] = useState<{
    id: string;
    outcome: 'MISSING_STONE' | 'QUALITY_PASSED';
    confidence: number;
    inferenceMs: number;
    timestamp: string;
    bboxCount: number;
  } | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [recentImages, setRecentImages] = useState<{ url: string; name: string }[]>([]);

  const inspectorName = user?.name || 'GemsGuard Inspector';
  const companyName = (user as any)?.companyName || 'Local workstation';

  // ── Handlers ───────────────────────────────────────────────────────────────
  const selected=useRef('');
  selected.current=image?.url||'';
  const allocated=useRef<string[]>([]);
  useEffect(()=>()=>{allocated.current.forEach(url=>URL.revokeObjectURL(url))},[]);
  const handleFile = useCallback((file: File) => {
    if (file.size>12*1024*1024){alert('Maximum image size is 12 MB');return}
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    allocated.current.push(url);
    const entry = { url, name: file.name };
    setImage(entry);
    setResult(null);
    setShowReport(false);
    setViewMode('original');
    setRecentImages((prev) => [entry, ...prev.filter((r) => r.name !== file.name)].slice(0, 4));
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handlePaste = useCallback((e: ClipboardEvent) => {
    const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
    if (item) { const f = item.getAsFile(); if (f) handleFile(f); }
  }, [handleFile]);

  useEffect(() => {
    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [handlePaste]);


  const threshold=useThreshold();
  const source=useRef({url:'',id:0});
  const [annotated,setAnnotated]=useState('');
  const runDetection=async()=>{
    if(!image || isDetecting)return;
    setIsDetecting(true);setResult(null);setViewMode('original');
    try{
      const query='?threshold='+threshold.current.current;
      const send=()=>upload('image'+query,image.url,image.name);
      const {inspection:r,frame}=source.current.url===image.url
        ? await request('image/'+source.current.id+'/rerun'+query,'POST').catch(error=>{
            if(error.message==='Request failed (410)')return send();
            throw error;
          })
        : await send();
      source.current={url:image.url,id:r.id};
      if(selected.current!==image.url)return;
      setAnnotated('data:image/jpeg;base64,'+frame.annotated);
      setResult({id:String(r.id),outcome:r.count?'MISSING_STONE':'QUALITY_PASSED',
        confidence: Math.round(100*Math.max(0,...frame.boxes.map(b=>b.score))),
        inferenceMs:frame.ms,timestamp:new Date(r.created).toLocaleString(),bboxCount:r.count});
      setViewMode('overlay');
    }catch(e){alert(e.message)}
    finally{setIsDetecting(false)}
  };


  const handleDownloadAnnotated = () => {
    const a = document.createElement('a');
    a.href=annotated; a.download='annotated.jpg';
    a.click();
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: '100vh', fontFamily: FONT,
        backgroundColor: '#F8FAFC', color: '#0F172A',
      }}
    >
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '28px 24px 48px' }}>

        {/* ── Page Header ───────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{ marginBottom: 28 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ScanLine size={18} style={{ color: '#4F46E5' }} />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em', color: '#0F172A' }}>
              Image Inspection Workstation
            </h1>
            <span style={{ marginLeft: 4, padding: '3px 10px', borderRadius: 20, background: '#EEF2FF', color: '#4F46E5', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>
              YOLOv8
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 14, color: '#64748B', paddingLeft: 46 }}>
            Upload a macro jewellery image to run automated missing stone detection.
          </p>
        </motion.div>

        {/* ── 3-Column Layout ────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr 320px', gap: 20, alignItems: 'start' }}>

          {/* ══════════════════ LEFT PANEL ══════════════════════════ */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.05 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            {/* Upload card */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 14px' }}>
                Upload Image
              </p>

              {/* Drop zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${isDragOver ? '#4F46E5' : 'rgba(99,102,241,0.3)'}`,
                  borderRadius: 16, padding: '28px 16px', textAlign: 'center',
                  cursor: 'pointer', transition: 'all 0.2s ease',
                  background: isDragOver ? 'rgba(79,70,229,0.04)' : '#FAFBFD',
                  boxShadow: isDragOver ? '0 0 0 4px rgba(79,70,229,0.08)' : 'none',
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: 'none' }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                />
                <motion.div
                  animate={isDragOver ? { scale: 1.12 } : { scale: 1 }}
                  transition={{ duration: 0.2 }}
                  style={{ width: 48, height: 48, borderRadius: 14, background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}
                >
                  <Upload size={22} style={{ color: '#4F46E5' }} />
                </motion.div>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', margin: '0 0 4px' }}>
                  Drop image here
                </p>
                <p style={{ fontSize: 12, color: '#94A3B8', margin: '0 0 12px' }}>
                  or <span style={{ color: '#4F46E5', fontWeight: 600 }}>browse files</span>
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {['PNG', 'JPG', 'WEBP'].map((f) => (
                    <span key={f} style={{ padding: '2px 8px', borderRadius: 6, background: '#F1F5F9', color: '#64748B', fontSize: 10, fontWeight: 700 }}>{f}</span>
                  ))}
                  <span style={{ padding: '2px 8px', borderRadius: 6, background: '#F1F5F9', color: '#64748B', fontSize: 10, fontWeight: 700 }}>max 12 MB</span>
                </div>
              </div>

              {/* Paste hint */}
              <p style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', margin: '10px 0 0', fontWeight: 500 }}>
                💡 You can also <strong style={{ color: '#64748B' }}>paste</strong> an image (Ctrl+V)
              </p>
            </div>

            {/* Recent uploads */}
            {recentImages.length > 0 && (
              <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 12px' }}>
                  Recent Uploads
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recentImages.map((r) => (
                    <motion.div
                      key={r.name}
                      whileHover={{ x: 2 }}
                      onClick={() => { if(isDetecting)return;setImage(r); setResult(null); setShowReport(false); setViewMode('original'); }}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px', borderRadius: 10, cursor: 'pointer', border: '1px solid rgba(15,23,42,0.06)', background: '#FAFBFD' }}
                    >
                      <img src={r.url} alt={r.name} style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'contain', flexShrink: 0 }} />
                      <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* ══════════════════ CENTER PANEL ════════════════════════ */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.1 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            {/* View mode toolbar */}
            {image && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#fff', borderRadius: 14, padding: '6px 8px', border: '1px solid rgba(15,23,42,0.07)', flexWrap: 'wrap' }}>
                <ViewBtn active={viewMode === 'original'} icon={<Eye size={13} />} label="Original" onClick={() => setViewMode('original')} />
                <ViewBtn active={viewMode === 'overlay'} icon={<BoxIcon size={13} />} label="Detection Overlay" onClick={() => setViewMode('overlay')} />
                <ViewBtn active={viewMode === 'split'} icon={<SplitSquareHorizontal size={13} />} label="Split View" onClick={() => setViewMode('split')} />
                <div style={{ flex: 1 }} />
                <span style={{ fontSize: 12, color: '#94A3B8', fontWeight: 500 }}>{image.name}</span>
              </div>
            )}

            {/* Image canvas */}
            <div
              style={{
                position: 'relative', borderRadius: 20, overflow: 'hidden',
                background: '#0F172A', border: '1px solid #1E293B',
                minHeight: 480, display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 24px rgba(15,23,42,0.1)',
              }}
            >
              {!image ? (
                /* Empty state */
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ textAlign: 'center', padding: 48 }}
                >
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(79,70,229,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}
                  >
                    <ImageIcon size={36} style={{ color: '#4F46E5' }} />
                  </motion.div>
                  <h3 style={{ color: '#E2E8F0', fontSize: 20, fontWeight: 700, margin: '0 0 8px', letterSpacing: '-0.01em' }}>
                    Upload an image to begin inspection
                  </h3>
                  <p style={{ color: '#64748B', fontSize: 14, margin: '0 0 24px', maxWidth: 320 }}>
                    Drop a macro jewellery photo to run YOLOv8 missing stone detection.
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '12px 22px', borderRadius: 12,
                        background: 'linear-gradient(135deg, #4F46E5, #2563EB)',
                        color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                        fontFamily: FONT, boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
                      }}
                    >
                      <Upload size={15} /> Upload Image
                    </button>
                  </div>
                </motion.div>
              ) : viewMode === 'split' ? (
                /* Split view */
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', width: '100%', height: '100%', minHeight: 480, gap: 2 }}>
                  <div style={{ position: 'relative' }}>
                    <img src={image.url} alt="Original" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', minHeight: 480 }} />
                    <span style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(15,23,42,0.7)', color: '#fff', padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                      ORIGINAL
                    </span>
                  </div>
                  <div style={{ position: 'relative' }}>
<img src={result?annotated:image.url} alt="Annotated" style={{width:"100%",objectFit:"contain"}}/>
                    <span style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(79,70,229,0.85)', color: '#fff', padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                      YOLOv8 OVERLAY
                    </span>
                  </div>
                </div>
              ) : (
                /* Main image view */
                <div style={{ position: 'relative', width: '100%', minHeight: 480 }}>
                  <AnimatePresence>
                    <motion.img
                      key={image.url}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
src={viewMode==='overlay' && result?annotated:image.url}
                      alt={image.name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', minHeight: 480 }}
                    />
                  </AnimatePresence>
                  {/* Scanning animation */}
                  {isDetecting && <ScanningOverlay step={detectStep} />}
                </div>
              )}
            </div>

            {/* Detect button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <motion.button
                onClick={runDetection}
                disabled={!image || isDetecting}
                whileHover={image && !isDetecting ? { y: -2, boxShadow: '0 12px 28px rgba(79,70,229,0.35)' } : {}}
                whileTap={image && !isDetecting ? { scale: 0.98 } : {}}
                style={{
                  flex: 1, height: 52, borderRadius: 16, border: 'none',
                  background: image && !isDetecting
                    ? 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)'
                    : '#E2E8F0',
                  color: image && !isDetecting ? '#fff' : '#94A3B8',
                  fontSize: 15, fontWeight: 700, cursor: image && !isDetecting ? 'pointer' : 'not-allowed',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                  transition: 'all 0.2s ease', fontFamily: FONT,
                  boxShadow: image && !isDetecting ? '0 4px 16px rgba(79,70,229,0.25)' : 'none',
                  letterSpacing: '-0.01em',
                }}
              >
                {isDetecting ? (
                  <>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}>
                      <Cpu size={18} />
                    </motion.div>
                    {STEPS[detectStep]?.label}
                  </>
                ) : (
                  <>
                    <Target size={18} />
                    Detect Missing Stone
                  </>
                )}
              </motion.button>

              {image && !isDetecting && (
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => { if(isDetecting)return;setImage(null); setResult(null); setShowReport(false); }}
                  style={{
                    height: 52, width: 52, borderRadius: 14, border: '1px solid rgba(15,23,42,0.1)',
                    background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#94A3B8', transition: 'all 0.15s ease',
                  }}
                >
                  <X size={16} />
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* ══════════════════ RIGHT PANEL ═════════════════════════ */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.15 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
          <ConfidenceSlider percent={threshold.percent} disabled={isDetecting}
            onChange={value=>{threshold.change(value);setResult(null);setShowReport(false);setViewMode('original')}}
            hint="Select 1–100%, then click Detect Missing Stone. Each run saves a new inspection."/>
          {/* Result card */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 24, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
                  Inspection Result
                </p>
                {result && (
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: result.outcome === 'MISSING_STONE' ? '#F43F5E' : '#10B981', display: 'inline-block' }} />
                )}
              </div>

              <AnimatePresence mode="wait">
                {!result ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ textAlign: 'center', padding: '24px 0' }}
                  >
                    <div style={{ width: 56, height: 56, borderRadius: 16, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                      <ScanLine size={24} style={{ color: '#CBD5E1' }} />
                    </div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: '#CBD5E1', margin: 0 }}>
                      Awaiting detection
                    </p>
                    <p style={{ fontSize: 12, color: '#E2E8F0', margin: '6px 0 0' }}>
                      Upload an image and run detection
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  >
                    {/* Status badge */}
                    <motion.div
                      initial={{ scale: 0.85 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderRadius: 14, marginBottom: 20,
                        background: result.outcome === 'MISSING_STONE' ? '#FFF1F2' : '#F0FDF4',
                        border: `1px solid ${result.outcome === 'MISSING_STONE' ? '#FCA5A5' : '#86EFAC'}`,
                      }}
                    >
                      {result.outcome === 'MISSING_STONE'
                        ? <AlertCircle size={22} style={{ color: '#F43F5E', flexShrink: 0 }} />
                        : <CheckCircle2 size={22} style={{ color: '#10B981', flexShrink: 0 }} />
                      }
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 800, color: result.outcome === 'MISSING_STONE' ? '#9F1239' : '#065F46', margin: 0 }}>
                          {result.outcome === 'MISSING_STONE' ? 'MISSING STONE DETECTED' : 'NO MISSING STONE DETECTED'}
                        </p>
                        <p style={{ fontSize: 11, color: result.outcome === 'MISSING_STONE' ? '#FB7185' : '#34D399', margin: '2px 0 0', fontWeight: 500 }}>
                          {result.outcome === 'MISSING_STONE' ? 'Route to remediation' : 'No missing stone detected'}
                        </p>
                      </div>
                    </motion.div>

                    {/* Confidence meter */}
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Confidence</span>
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 }}
                          style={{ fontSize: 15, fontWeight: 800, color: '#4F46E5' }}
                        >
                          {result.bboxCount?result.confidence+"%":"—"}
                        </motion.span>
                      </div>
                      <div style={{ height: 6, borderRadius: 4, background: '#F1F5F9', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${result.bboxCount?result.confidence+"%":"—"}` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                          style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, #4F46E5, #06B6D4)' }}
                        />
                      </div>
                    </div>

                    {/* Stats */}
                    <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: 4 }}>
                      <StatRow label="Inspection ID" value={<span style={{ fontFamily: 'monospace', fontSize: 11 }}>{result.id}</span>} icon={<Shield size={12} style={{ color: '#94A3B8' }} />} />
                      <StatRow label="Detected Class" value={result.outcome === 'MISSING_STONE' ? 'Missing Stone' : 'None'} icon={<Target size={12} style={{ color: '#94A3B8' }} />} />
                      <StatRow label="Bounding Boxes" value={`${result.bboxCount} region${result.bboxCount !== 1 ? 's' : ''}`} icon={<BoxIcon size={12} style={{ color: '#94A3B8' }} />} />
                      <StatRow label="Inference Time" value={`${result.inferenceMs}ms`} icon={<Clock size={12} style={{ color: '#94A3B8' }} />} />
                      <StatRow label="Timestamp" value={<span style={{ fontSize: 11 }}>{result.timestamp}</span>} icon={<BarChart2 size={12} style={{ color: '#94A3B8' }} />} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action buttons */}
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <ActionBtn
                    variant="primary"
                    icon={<FileText size={15} />}
                    label="Download PDF Report"
onClick={()=>report(result.id)}
                  />
                  <ActionBtn
                    icon={<FileSpreadsheet size={15} />}
                    label="Export Excel / CSV"
                    onClick={() => {
                      downloadCsv({
                        id: result.id, filename: image?.name || 'image.jpg',
                        inspector: inspectorName,
                        result: result.outcome, confidence: result.confidence,
                        inferenceMs: result.inferenceMs, timestamp: result.timestamp,
                      });
                    }}
                  />
                  <ActionBtn
                    icon={<Download size={15} />}
                    label="Download Annotated Image"
                    onClick={handleDownloadAnnotated}
                  />
                  <div style={{ height: 1, background: 'rgba(15,23,42,0.06)', margin: '4px 0' }} />
                  <ActionBtn
                    icon={<Play size={15} />}
                    label="New Inspection"
                    onClick={() => {
                      if(isDetecting)return;setImage(null); setResult(null);
                      setShowReport(false); setViewMode('original');
                    }}
                    variant="ghost"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Report preview card */}
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: 'easeOut', delay: 0.15 }}
                  style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}
                >
                  {/* Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
                      Report Preview
                    </p>
                    <span style={{ padding: '2px 8px', borderRadius: 6, background: '#EEF2FF', color: '#4F46E5', fontSize: 10, fontWeight: 700 }}>PREVIEW</span>
                  </div>

                  {/* Branding */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid #F1F5F9' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Sparkles size={14} style={{ color: '#fff' }} />
                    </div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', margin: 0 }}>GemsGuard AI</p>
                      <p style={{ fontSize: 11, color: '#94A3B8', margin: 0 }}>Inspection Certificate</p>
                    </div>
                  </div>

                  {/* Image thumbnail */}
                  {image && (
                    <img
src={annotated}
                      alt="Thumbnail"
                      style={{ width: '100%', height: 100, objectFit: 'contain', borderRadius: 10, marginBottom: 14, border: '1px solid rgba(15,23,42,0.06)' }}
                    />
                  )}

                  {/* Meta */}
                  <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Inspector</span><strong style={{ color: '#1E293B' }}>{inspectorName}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Result</span>
                      <strong style={{ color: result.outcome === 'MISSING_STONE' ? '#F43F5E' : '#10B981' }}>
                        {result.outcome === 'MISSING_STONE' ? 'Missing Stone' : 'Passed'}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Confidence</span><strong style={{ color: '#4F46E5' }}>{result.bboxCount?result.confidence+"%":"—"}</strong>
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div style={{
                    marginTop: 12, padding: '10px 12px', borderRadius: 10,
                    background: result.outcome === 'MISSING_STONE' ? '#FFF8F0' : '#F0FDF4',
                    border: `1px solid ${result.outcome === 'MISSING_STONE' ? '#FCD34D' : '#86EFAC'}`,
                    fontSize: 11, fontWeight: 600,
                    color: result.outcome === 'MISSING_STONE' ? '#92400E' : '#065F46',
                  }}>
                    {result.outcome === 'MISSING_STONE'
                      ? '⚠ Route to remediation immediately.'
                      : '✓ Check the image before final approval.'}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Inspector info card */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 14px' }}>
                Session Info
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Inspector', value: inspectorName },
                  { label: 'AI Model', value: 'YOLOv8' },
                  { label: 'Detection Class', value: 'Missing Stone Only' },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#94A3B8', fontWeight: 500 }}>{label}</span>
                    <span style={{ color: '#1E293B', fontWeight: 600, textAlign: 'right', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

        </div>{/* end 3-col grid */}
      </div>
    </div>
  );
};

export default ImageDetectionPage;
