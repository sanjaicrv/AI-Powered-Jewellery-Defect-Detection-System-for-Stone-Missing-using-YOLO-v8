import React, { useState, useRef, useCallback, useEffect } from 'react';
import {ConfidenceSlider,useThreshold} from '../components/ConfidenceSlider'
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Video, Play, Pause, SkipBack, SkipForward, Maximize2,
  RefreshCw, Cpu, Clock, Target, Shield, Sparkles, X, ChevronRight,
  FileText, Download, FileSpreadsheet, AlertCircle, CheckCircle2,
  BarChart2, Layers, SplitSquareHorizontal, Eye, Film, Zap,
  Timer, Activity, Camera,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { SAMPLE_VIDEOS } from '../components/video/VideoUploader';

// ─── Constants ────────────────────────────────────────────────────────────────
const FONT = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
import {request,upload,report,evidence} from '../services/guard';

const PROCESS_STEPS = [
  { label: 'Loading video file...', pct: 8 },
  { label: 'Extracting frames...', pct: 22 },
  { label: 'Analyzing sampled frames...', pct: 45 },
  { label: 'Running AI detection...', pct: 68 },
  { label: 'Rendering detection overlay...', pct: 85 },
  { label: 'Generating processed video...', pct: 96 },
  { label: 'Processing complete.', pct: 100 },
];

type ViewMode = 'original' | 'overlay' | 'split';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const genId = () => `VID-${Date.now().toString(36).toUpperCase()}`;

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

// ─── PDF export ───────────────────────────────────────────────────────────────
function downloadCsv(p: {
  id: string; videoName: string; inspector: string;
  frames: { frame: number; ts: string; confidence: number; result: string; inferenceMs: number }[];
}) {
  const rows = [
    ['Inspection ID', 'Video Name', 'Frame Number', 'Timestamp', 'Confidence (%)', 'Detection Result', 'Inference Time (ms)', 'Inspector'],
    ...p.frames.map((f) => [p.id, p.videoName, f.frame, f.ts, f.confidence, f.result, f.inferenceMs, p.inspector]),
  ].map((r) => r.join(',')).join('\n');
  const blob = new Blob([rows], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${p.id}.csv`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const StatPill: React.FC<{ label: string; value: React.ReactNode; accent?: string }> = ({ label, value, accent = '#4F46E5' }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid #F1F5F9' }}>
    <span style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>{label}</span>
    <span style={{ fontSize: 13, fontWeight: 700, color: accent }}>{value}</span>
  </div>
);

const ActionBtn: React.FC<{
  icon: React.ReactNode; label: string; onClick: () => void;
  variant?: 'primary' | 'secondary' | 'ghost'; disabled?: boolean;
}> = ({ icon, label, onClick, variant = 'secondary', disabled }) => {
  const base: React.CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    height: 52, padding: '0 22px', borderRadius: 14, fontSize: 14, fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1,
    transition: 'all 0.15s ease', fontFamily: FONT, width: '100%',
  };
  const styles: Record<string, React.CSSProperties> = {
    primary: { background: 'linear-gradient(135deg,#4F46E5,#2563EB)', color: '#fff', border: 'none', boxShadow: '0 4px 14px rgba(79,70,229,0.3)' },
    secondary: { background: '#fff', color: '#374151', border: '1px solid rgba(15,23,42,0.1)' },
    ghost: { background: 'transparent', color: '#64748B', border: 'none' },
  };
  return (
    <motion.button
      onClick={onClick} disabled={disabled}
      whileHover={!disabled ? { y: -2, boxShadow: '0 8px 20px rgba(15,23,42,0.1)' } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      style={{ ...base, ...styles[variant] }}
    >
      {icon}{label}
    </motion.button>
  );
};

// Processing step overlay
const ProcessingOverlay: React.FC<{ step: number; framesDone: number; totalFrames: number }> = ({ step, framesDone, totalFrames }) => (
  <div style={{ position: 'absolute', inset: 0, zIndex: 15, pointerEvents: 'none', borderRadius: 20, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(3px)', background: 'rgba(15,23,42,0.6)' }} />
    {/* Scanning line */}
    <motion.div
      animate={{ top: ['5%', '95%', '5%'] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#06B6D4,#4F46E5,#06B6D4,transparent)', boxShadow: '0 0 14px 4px rgba(6,182,212,0.4)' }}
    />
    {/* Progress card */}
    <div style={{ position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)', background: 'rgba(15,23,42,0.92)', backdropFilter: 'blur(10px)', border: '1px solid rgba(79,70,229,0.35)', borderRadius: 16, padding: '18px 28px', minWidth: 320, textAlign: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}>
          <Cpu size={16} style={{ color: '#06B6D4' }} />
        </motion.div>
        <span style={{ color: '#94A3B8', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em' }}>
          VIDEO INSPECTION
        </span>
      </div>
      <p style={{ color: '#E2E8F0', fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>{PROCESS_STEPS[step]?.label}</p>
      {/* Live stats */}
      <div style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
        {[
          {label:'Samples processed',value:framesDone},
        ].map(({ label, value }) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <p style={{ color: '#06B6D4', fontSize: 13, fontWeight: 700, margin: 0 }}>{value}</p>
            <p style={{ color: '#64748B', fontSize: 10, margin: '2px 0 0', fontWeight: 500 }}>{label}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// View mode tab
const ViewTab: React.FC<{ active: boolean; icon: React.ReactNode; label: string; onClick: () => void }> = ({ active, icon, label, onClick }) => (
  <button onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 13px', borderRadius: 10, border: `1px solid ${active ? '#4F46E5' : 'transparent'}`, background: active ? '#EEF2FF' : 'transparent', color: active ? '#4F46E5' : '#64748B', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s ease', fontFamily: FONT }}>
    {icon} {label}
  </button>
);

// Detected frame gallery card

// ─── Main Page ────────────────────────────────────────────────────────────────
export const VideoDetectionPage: React.FC = () => {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [video, setVideo] = useState<{ url: string; name: string } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('original');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState(0);
  const [framesDone, setFramesDone] = useState(0);
  const [recentVideos, setRecentVideos] = useState<{ url: string; name: string }[]>([]);

  const [result, setResult] = useState<{
    id: string;
    frameCount: number;
    missingCount: number;
    confidence: number;
    inferenceMs: number;
    duration: string;
    timestamp: string;
    detectedFrames: { frame:number; ts:string; confidence:number; url:string }[];
  } | null>(null);

  const inspectorName = user?.name || 'GemsGuard Inspector';
  const companyName = (user as any)?.companyName || 'Local workstation';

  // ── Video control hooks ───────────────────────────────────────────────────
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const onTime = () => setCurrentTime(vid.currentTime);
    const onLoad = () => setDuration(vid.duration || 0);
    const onEnd = () => setIsPlaying(false);
    vid.addEventListener('timeupdate', onTime);
    vid.addEventListener('loadedmetadata', onLoad);
    vid.addEventListener('ended', onEnd);
    return () => { vid.removeEventListener('timeupdate', onTime); vid.removeEventListener('loadedmetadata', onLoad); vid.removeEventListener('ended', onEnd); };
  }, [video]);

  const allocated=useRef<string[]>([]);
  useEffect(()=>()=>{allocated.current.forEach(url=>URL.revokeObjectURL(url))},[]);
  const handleFile = useCallback((file: File) => {
    if (file.size>100*1024*1024){alert('Maximum video size is 100 MB');return}
    if (!file.type.startsWith('video/')) return;
    const url = URL.createObjectURL(file);
    allocated.current.push(url);
    const entry = { url, name: file.name };
    setVideo(entry);
    setResult(null);
    setViewMode('original');
    setIsPlaying(false);
    setRecentVideos((prev) => [entry, ...prev.filter((r) => r.name !== file.name)].slice(0, 3));
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isPlaying) { vid.pause(); setIsPlaying(false); }
    else { vid.play(); setIsPlaying(true); }
  };

  const seek = (delta: number) => {
    const vid = videoRef.current;
    if (vid) vid.currentTime = Math.max(0, Math.min(vid.duration, vid.currentTime + delta));
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vid = videoRef.current;
    if (vid) { vid.currentTime = Number(e.target.value); setCurrentTime(Number(e.target.value)); }
  };


  const threshold=useThreshold();
  const selected=useRef('');
  selected.current=video?.url||'';
  useEffect(()=>()=>{selected.current=''},[]);
  const runProcessing=async()=>{
    if(!video||isProcessing)return;
    setProcessStep(0);setIsProcessing(true);setFramesDone(0);setResult(null);setViewMode('original');
    try{
      const job=await upload('video?threshold='+threshold.current.current,video.url,video.name);
      setProcessStep(2);
      while(selected.current===video.url){
        const {inspection:r,detections,files}=await request('inspections/'+job.id);
        setFramesDone(r.frames);
        if(r.status==='FAILED')throw Error('Video processing failed. Check the format and engine status.');
        if(r.status==='COMPLETED'){
          if(selected.current!==video.url)return;
          setResult({id:String(r.id),frameCount:r.frames,missingCount:r.count,
            confidence:Math.round(100*detections.reduce((n,d)=>n+d.score,0)/(r.count||1)),
            inferenceMs:Math.round(r.ms/r.frames),duration:fmtTime(duration),
            timestamp:new Date(r.created).toLocaleString(),
            detectedFrames:detections.map(d=>({frame:d.frameNumber,ts:fmtTime(d.offsetMs/1000),
              confidence:Math.round(100*d.score),url:evidence(files.find(f=>f.kind==='ANNOTATED'&&f.frameNumber===d.frameNumber))}))});
          break;
        }
        await new Promise(resolve=>setTimeout(resolve,750));
      }
    }catch(e){alert(e.message)}
    finally{setIsProcessing(false)}
  };
  const totalFrames=framesDone;
  const preview=result?.detectedFrames[0]?.url;


  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', fontFamily: FONT, backgroundColor: '#F8FAFC', color: '#0F172A' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '28px 24px 48px' }}>

        {/* Page header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }} style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Film size={18} style={{ color: '#0EA5E9' }} />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Video Inspection Workstation</h1>
            <span style={{ padding: '3px 10px', borderRadius: 20, background: '#E0F2FE', color: '#0EA5E9', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>YOLOv8</span>
          </div>
          <p style={{ margin: 0, fontSize: 14, color: '#64748B', paddingLeft: 46 }}>
            Upload a quality assurance video to run sampled missing stone detection.
          </p>
        </motion.div>

        {/* 3-column layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 300px', gap: 20, alignItems: 'start' }}>

          {/* ══ LEFT PANEL ══════════════════════════════════════════════ */}
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: 'easeOut', delay: 0.05 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Upload zone */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 14px' }}>Upload Video</p>
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
                onClick={() => fileInputRef.current?.click()}
                style={{ border: `2px dashed ${isDragOver ? '#0EA5E9' : 'rgba(14,165,233,0.3)'}`, borderRadius: 16, padding: '28px 16px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s ease', background: isDragOver ? 'rgba(14,165,233,0.04)' : '#FAFBFD', boxShadow: isDragOver ? '0 0 0 4px rgba(14,165,233,0.08)' : 'none' }}
              >
                <input ref={fileInputRef} type="file" accept="video/mp4,video/webm,video/quicktime,video/avi" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                <motion.div animate={isDragOver ? { scale: 1.12 } : { scale: 1 }} transition={{ duration: 0.2 }} style={{ width: 48, height: 48, borderRadius: 14, background: '#E0F2FE', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <Upload size={22} style={{ color: '#0EA5E9' }} />
                </motion.div>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', margin: '0 0 4px' }}>Drop video here</p>
                <p style={{ fontSize: 12, color: '#94A3B8', margin: '0 0 12px' }}>or <span style={{ color: '#0EA5E9', fontWeight: 600 }}>browse files</span></p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 5, flexWrap: 'wrap' }}>
                  {['MP4', 'MOV', 'AVI', 'WEBM', 'max 100 MB'].map((f) => (
                    <span key={f} style={{ padding: '2px 7px', borderRadius: 6, background: '#F1F5F9', color: '#64748B', fontSize: 10, fontWeight: 700 }}>{f}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent uploads */}
            {recentVideos.length > 0 && (
              <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 12px' }}>Recent Uploads</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recentVideos.map((r) => (
                    <motion.div key={r.name} whileHover={{ x: 2 }}
                      onClick={() => { if(isProcessing)return;setVideo(r); setResult(null); setViewMode('original'); }}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 10, cursor: 'pointer', border: '1px solid rgba(15,23,42,0.06)', background: '#FAFBFD' }}
                    >
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: '#0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Film size={13} style={{ color: '#475569' }} />
                      </div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* ══ CENTER PANEL ════════════════════════════════════════════ */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: 'easeOut', delay: 0.1 }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

            {/* View mode toolbar */}
            {video && result && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#fff', borderRadius: 14, padding: '6px 8px', border: '1px solid rgba(15,23,42,0.07)', flexWrap: 'wrap' }}>
                <ViewTab active={viewMode === 'original'} icon={<Eye size={13} />} label="Original" onClick={() => setViewMode('original')} />
                <ViewTab active={viewMode === 'overlay'} icon={<Layers size={13} />} label="First defect" onClick={() => setViewMode('overlay')} />
                <ViewTab active={viewMode === 'split'} icon={<SplitSquareHorizontal size={13} />} label="Split View" onClick={() => setViewMode('split')} />
                <div style={{ flex: 1 }} />
                {result && <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>{result.missingCount} detections found</span>}
              </div>
            )}

            {/* Video player */}
            <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', background: '#0F172A', border: '1px solid #1E293B', minHeight: 460, display: 'flex', flexDirection: 'column', boxShadow: '0 4px 24px rgba(15,23,42,0.12)' }}>
              {!video ? (
                /* Empty state */
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, minHeight: 460 }}>
                  <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(14,165,233,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                    <Video size={36} style={{ color: '#0EA5E9' }} />
                  </motion.div>
                  <h3 style={{ color: '#E2E8F0', fontSize: 20, fontWeight: 700, margin: '0 0 8px', letterSpacing: '-0.01em' }}>Upload a video to begin inspection</h3>
                  <p style={{ color: '#64748B', fontSize: 14, margin: '0 0 24px', maxWidth: 320, textAlign: 'center' }}>Drop a quality assurance video to run sampled missing stone detection.</p>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => fileInputRef.current?.click()} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 22px', borderRadius: 12, background: 'linear-gradient(135deg,#0EA5E9,#2563EB)', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: FONT, boxShadow: '0 4px 14px rgba(14,165,233,0.35)' }}>
                      <Upload size={15} /> Upload Video
                    </button>
                  </div>
                </motion.div>
              ) : viewMode === 'split' && result ? (
                /* Split view */
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', flex: 1, minHeight: 460, gap: 2 }}>
                  <div style={{ position: 'relative' }}>
<video ref={videoRef} src={video.url} muted controls style={{width:"100%"}}/>
                    <span style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(15,23,42,0.75)', color: '#fff', padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>ORIGINAL</span>
                  </div>
                  <div style={{ position: 'relative' }}>
{preview?<img src={preview} style={{width:"100%"}}/>:<p>No defect evidence</p>}
                  </div>
                </div>
              ) : (
                /* Main player */
                <div style={{ position: 'relative', flex: 1, minHeight: 400 }}>
                  <video
                    ref={viewMode === 'split' ? undefined : videoRef}
                    src={video.url}
                    muted loop playsInline
                    style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', minHeight: 400 }}
                  />
{viewMode==='overlay'&&preview&&<img alt="First defect evidence" src={preview} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'contain',background:'#101828'}}/>}
                  {/* Processing overlay */}
                  {isProcessing && <ProcessingOverlay step={processStep} framesDone={framesDone} totalFrames={totalFrames} />}
                </div>
              )}

              {/* Player controls bar */}
              {video && (
                <div style={{ background: 'rgba(15,23,42,0.95)', borderTop: '1px solid rgba(255,255,255,0.06)', padding: '10px 16px' }}>
                  {/* Scrubber */}
                  <input
                    type="range" min={0} max={duration || 100} step={0.1} value={currentTime}
                    onChange={handleScrub}
                    style={{ width: '100%', height: 3, accentColor: '#0EA5E9', marginBottom: 10, cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button onClick={() => seek(-2)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: 6, borderRadius: 6, display: 'flex' }}>
                        <SkipBack size={16} />
                      </button>
                      <button
                        onClick={togglePlay}
                        style={{ width: 34, height: 34, borderRadius: 8, background: '#0EA5E9', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                      <button onClick={() => seek(2)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: 6, borderRadius: 6, display: 'flex' }}>
                        <SkipForward size={16} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 12, color: '#64748B', fontFamily: 'monospace' }}>
                        {fmtTime(currentTime)} / {fmtTime(duration)}
                      </span>
                      <span style={{ fontSize: 11, color: '#475569', fontFamily: 'monospace' }}>
{framesDone} samples
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Process button */}
            <div style={{ display: 'flex', gap: 12 }}>
              <motion.button
                onClick={runProcessing}
                disabled={!video || isProcessing}
                whileHover={video && !isProcessing ? { y: -2, boxShadow: '0 12px 28px rgba(14,165,233,0.35)' } : {}}
                whileTap={video && !isProcessing ? { scale: 0.98 } : {}}
                style={{ flex: 1, height: 52, borderRadius: 16, border: 'none', background: video && !isProcessing ? 'linear-gradient(135deg,#0EA5E9 0%,#2563EB 100%)' : '#E2E8F0', color: video && !isProcessing ? '#fff' : '#94A3B8', fontSize: 15, fontWeight: 700, cursor: video && !isProcessing ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'all 0.2s ease', fontFamily: FONT, boxShadow: video && !isProcessing ? '0 4px 16px rgba(14,165,233,0.28)' : 'none', letterSpacing: '-0.01em' }}
              >
                {isProcessing ? (
                  <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}><Cpu size={18} /></motion.div>{PROCESS_STEPS[processStep]?.label}</>
                ) : (
                  <><Activity size={18} /> Process Video — Sampled video Detection</>
                )}
              </motion.button>
              {video && !isProcessing && (
                <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { if(isProcessing)return;setVideo(null); setResult(null); setViewMode('original'); setIsPlaying(false); }}
                  style={{ height: 52, width: 52, borderRadius: 14, border: '1px solid rgba(15,23,42,0.1)', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8' }}
                >
                  <X size={16} />
                </motion.button>
              )}
            </div>

            {/* Detection gallery */}
            <AnimatePresence>
              {result && result.detectedFrames.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>Detection Gallery</p>
                      <span style={{ fontSize: 12, color: '#F43F5E', fontWeight: 700 }}>{result.missingCount} defects</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
{result.detectedFrames.map((f,index)=><a href={f.url} key={index} target="_blank" rel="noreferrer"><img src={f.url} style={{width:'100%',borderRadius:10}}/>{f.ts} · {f.confidence}%</a>)}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ══ RIGHT PANEL ═════════════════════════════════════════════ */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: 'easeOut', delay: 0.15 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          <ConfidenceSlider percent={threshold.percent} disabled={isProcessing}
            onChange={value=>{threshold.change(value);setResult(null);setViewMode('original');setFramesDone(0)}}
            hint="Select 1–100% before processing. One threshold applies to the entire video."/>
          {/* Results card */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 24, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>Inspection Result</p>
                {result && <span style={{ width: 8, height: 8, borderRadius: '50%', background: result.missingCount > 0 ? '#F43F5E' : '#10B981', display: 'inline-block' }} />}
              </div>

              <AnimatePresence mode="wait">
                {!result ? (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ textAlign: 'center', padding: '24px 0' }}>
                    <div style={{ width: 56, height: 56, borderRadius: 16, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                      <Film size={24} style={{ color: '#CBD5E1' }} />
                    </div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: '#CBD5E1', margin: 0 }}>Awaiting processing</p>
                    <p style={{ fontSize: 12, color: '#E2E8F0', margin: '6px 0 0' }}>Upload and process a video</p>
                  </motion.div>
                ) : (
                  <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                    {/* Status */}
                    <motion.div initial={{ scale: 0.88 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderRadius: 14, marginBottom: 18, background: result.missingCount > 0 ? '#FFF1F2' : '#F0FDF4', border: `1px solid ${result.missingCount > 0 ? '#FCA5A5' : '#86EFAC'}` }}>
                      {result.missingCount > 0 ? <AlertCircle size={22} style={{ color: '#F43F5E', flexShrink: 0 }} /> : <CheckCircle2 size={22} style={{ color: '#10B981', flexShrink: 0 }} />}
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 800, color: result.missingCount > 0 ? '#9F1239' : '#065F46', margin: 0 }}>
                          {result.missingCount > 0 ? `${result.missingCount} MISSING STONES` : 'NO DEFECTS FOUND'}
                        </p>
                        <p style={{ fontSize: 11, color: result.missingCount > 0 ? '#FB7185' : '#34D399', margin: '2px 0 0', fontWeight: 500 }}>
                          {result.missingCount > 0 ? 'Route to remediation' : 'No defects in sampled frames'}
                        </p>
                      </div>
                    </motion.div>

                    {/* Confidence meter */}
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Avg Confidence</span>
                        <span style={{ fontSize: 14, fontWeight: 800, color: '#4F46E5' }}>{result.missingCount?result.confidence+"%":"—"}</span>
                      </div>
                      <div style={{ height: 5, borderRadius: 4, background: '#F1F5F9', overflow: 'hidden' }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${result.missingCount?result.confidence+"%":"—"}` }} transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }} style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg,#4F46E5,#06B6D4)' }} />
                      </div>
                    </div>

                    {/* Stats */}
                    <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: 4 }}>
                      <StatPill label="Inspection ID" value={<span style={{ fontFamily: 'monospace', fontSize: 11 }}>{result.id}</span>} />
                      <StatPill label="Sampled frames" value={result.frameCount.toLocaleString()} />
                      <StatPill label="Missing Stones" value={result.missingCount} accent={result.missingCount > 0 ? '#F43F5E' : '#10B981'} />
                      <StatPill label="Avg Inference" value={`${result.inferenceMs}ms / frame`} />
                      <StatPill label="Video Duration" value={result.duration} />
                      <StatPill label="Processed At" value={<span style={{ fontSize: 11 }}>{result.timestamp}</span>} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Actions */}
            <AnimatePresence>
              {result && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <ActionBtn variant="primary" icon={<FileText size={15} />} label="Download PDF Report"
onClick={()=>report(result.id)} />
                  <ActionBtn icon={<FileSpreadsheet size={15} />} label="Export Excel / CSV"
                    onClick={() => downloadCsv({ id: result.id, videoName: video?.name || 'video.mp4', inspector: inspectorName, frames: result.detectedFrames.map((f) => ({ frame: f.frame, ts: f.ts, confidence: f.confidence, result: 'MISSING_STONE', inferenceMs: result.inferenceMs })) })} />
                  <div style={{ height: 1, background: 'rgba(15,23,42,0.06)', margin: '2px 0' }} />
                  <ActionBtn icon={<RefreshCw size={15} />} label="New Inspection" variant="ghost"
                    onClick={() => { if(isProcessing)return;setVideo(null); setResult(null); setViewMode('original'); setIsPlaying(false); }} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Session info */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 14px' }}>Session Info</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Inspector', value: inspectorName },
                  { label: 'AI Model', value: 'YOLOv8' },
                  { label: 'Processing', value: 'Sampled video' },
                  { label: 'Detection Class', value: 'Missing Stone Only' },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#94A3B8', fontWeight: 500 }}>{label}</span>
                    <span style={{ color: '#1E293B', fontWeight: 600, textAlign: 'right', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default VideoDetectionPage;
