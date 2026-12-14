import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {ConfidenceSlider,useThreshold} from '../components/ConfidenceSlider'
import {useCameraSource} from '../hooks/useCameraSource'
import {
  Camera, CameraOff, Video, VideoOff, Circle, Zap, Shield, Clock,
  Activity, Target, AlertCircle, CheckCircle2, Sliders, Eye,
  Download, FileText, FileSpreadsheet, RefreshCw, Maximize2,
  LayoutGrid, X, ChevronRight, Sparkles, Radio as RadioIcon, Cpu,
  Timer, BarChart2, Layers, MonitorSpeaker,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {request,report} from '../services/guard'

// ─── Design tokens ─────────────────────────────────────────────────────────
const FONT = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
const GREEN = '#10B981';
const RED = '#F43F5E';
const BLUE = '#4F46E5';
const CYAN = '#06B6D4';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const now = () => new Date().toLocaleTimeString('en-GB', { hour12: false });

type CameraState = 'idle' | 'connecting' | 'streaming' | 'stopping';

// ─── Timeline event ───────────────────────────────────────────────────────────
interface TimelineEvent { time: string; label: string; type: 'info' | 'alert' | 'success' | 'warn'; }

// ─── PDF Report ───────────────────────────────────────────────────────────────
const MetricCard: React.FC<{ label: string; value: React.ReactNode; icon: React.ReactNode; accent?: string; pulse?: boolean }> = ({
  label, value, icon, accent = BLUE, pulse
}) => (
  <motion.div
    whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(15,23,42,0.10)' }}
    style={{ background: '#fff', borderRadius: 16, border: '1px solid rgba(15,23,42,0.07)', padding: '14px 16px', flex: 1, minWidth: 100 }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
      <div style={{ width: 28, height: 28, borderRadius: 8, background: `${accent}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: accent }}>{icon}</div>
      </div>
      {pulse && <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ width: 6, height: 6, borderRadius: '50%', background: accent }} />}
    </div>
    <p style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', margin: '0 0 2px', letterSpacing: '-0.02em' }}>{value}</p>
    <p style={{ fontSize: 11, color: '#94A3B8', margin: 0, fontWeight: 500 }}>{label}</p>
  </motion.div>
);

/** Toggle switch row */
const ToggleRow: React.FC<{ label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }> = ({ label, checked, onChange, disabled }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0' }}>
    <span style={{ fontSize: 13, color: disabled ? '#CBD5E1' : '#374151', fontWeight: 500 }}>{label}</span>
    <button
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      style={{
        width: 40, height: 22, borderRadius: 11, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
        background: checked && !disabled ? '#4F46E5' : '#E2E8F0', position: 'relative', transition: 'all 0.2s ease', flexShrink: 0,
      }}
    >
      <motion.div
        animate={{ x: checked && !disabled ? 18 : 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, left: 2, boxShadow: '0 1px 4px rgba(0,0,0,0.15)' }}
      />
    </button>
  </div>
);

/** Action button */
const ActionBtn: React.FC<{
  icon: React.ReactNode; label: string; onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; disabled?: boolean; loading?: boolean;
}> = ({ icon, label, onClick, variant = 'secondary', disabled, loading }) => {
  const styles: Record<string, React.CSSProperties> = {
    primary: { background: 'linear-gradient(135deg,#4F46E5,#2563EB)', color: '#fff', border: 'none', boxShadow: '0 4px 14px rgba(79,70,229,0.3)' },
    secondary: { background: '#fff', color: '#374151', border: '1px solid rgba(15,23,42,0.1)' },
    danger: { background: 'linear-gradient(135deg,#F43F5E,#DC2626)', color: '#fff', border: 'none', boxShadow: '0 4px 14px rgba(244,63,94,0.3)' },
    ghost: { background: 'transparent', color: '#64748B', border: 'none' },
  };
  return (
    <motion.button
      onClick={onClick} disabled={disabled || loading}
      whileHover={!disabled ? { y: -2, boxShadow: '0 8px 20px rgba(15,23,42,0.12)' } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, padding: '0 22px', borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1, transition: 'all 0.15s ease', fontFamily: FONT, width: '100%', ...styles[variant] }}
    >
      {loading ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}><RefreshCw size={15} /></motion.div> : icon}
      {label}
    </motion.button>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────
export const LiveDetectionPage: React.FC = () => {
  const { user } = useAuth();
  const canvas=useRef<HTMLCanvasElement|null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // ── State ───────────────────────────────────────────────────────────────
  const [camState, setCamState] = useState<CameraState>('idle');
  const threshold=useThreshold()
  const [connectionError,setConnectionError]=useState('')
  const [showBoxes, setShowBoxes] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
const [activeDetections,setActiveDetections]=useState<any[]>([])
  const [fps, setFps] = useState(0);
  const [framesProcessed, setFramesProcessed] = useState(0);
  const [missingCount, setMissingCount] = useState(0);
  const [avgConfidence, setAvgConfidence] = useState(0);
  const [inferenceMs, setInferenceMs] = useState(0);
  const [sessionSec, setSessionSec] = useState(0);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [snapshot, setSnapshot] = useState<string | null>(null);
const [inspectionId,setId]=useState('')
  const [currentTime, setCurrentTime] = useState(now());

  const isStreaming = camState === 'streaming';
  const inspectorName = user?.name || 'GemsGuard Inspector';
  const companyName = (user as any)?.companyName || 'Local workstation';

  // ── Clock ────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(now()), 1000);
    return () => clearInterval(t);
  }, []);

  // ── Session timer ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!isStreaming) return;
    const t = setInterval(() => setSessionSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [isStreaming]);

  const fmtDuration = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;


  const socket=useRef<WebSocket|null>(null);
  const capture=useRef(false);
  const [overlay,setOverlay]=useState('');
  useEffect(()=>()=>{const ws=socket.current;socket.current=null;ws?.close(1000)},[]);
  const stopDetection=()=>{
    const ws=socket.current
    socket.current=null
    ws?.close(1000)
    if(ws)addEvent('Inspection ended','info')
    setCamState('idle');setActiveDetections([]);setFps(0);setOverlay('');setAvgConfidence(0)
  }
  const camera=useCameraSource(stopDetection)
  const startCamera=()=>camera.preview()
  const startDetection=()=>{
    if(!camera.ready || socket.current)return
    setConnectionError('')
    setCamState('connecting');setTimeline([]);setFramesProcessed(0);setMissingCount(0);
    setSnapshot(null);setOverlay('');setId('');setSessionSec(0);setAvgConfidence(0);setInferenceMs(0);
    capture.current=false;
    const ws=new WebSocket('ws://'+location.host+'/api/live');
    socket.current=ws;
    let last=performance.now(),count=0,manual=false;
    const send=()=>{
      if(ws!==socket.current||ws.readyState!==WebSocket.OPEN)return
      const video=camera.video.current
      if(!video||video.readyState<2||!video.videoWidth){setTimeout(send,120);return}
      const surface=canvas.current??=document.createElement('canvas')
      const scale=Math.min(1,1280/Math.max(video.videoWidth,video.videoHeight))
      surface.width=Math.round(video.videoWidth*scale)
      surface.height=Math.round(video.videoHeight*scale)
      surface.getContext('2d')!.drawImage(video,0,0,surface.width,surface.height)
      surface.toBlob(blob=>{
        if(socket.current!==ws||ws.readyState!==WebSocket.OPEN)return
        if(!blob){stopDetection();setConnectionError('Failed to capture a camera frame. Try restarting preview.');return}
        manual=capture.current;capture.current=false
        ws.send(new Blob([new Uint8Array([manual?3:2,threshold.current.current]),blob]))
      },'image/jpeg',.92)
    }
    ws.onopen=()=>{if(ws===socket.current){setCamState('streaming');send()}}
    ws.onmessage=event=>{
      if(ws!==socket.current)return
      const {inspection:r,frame:f}=JSON.parse(event.data);
      if(Math.round(r.confidence*100)!==threshold.current.current){send();return}
      const jpeg='data:image/jpeg;base64,'+f.annotated;
      setOverlay(jpeg);setId(String(r.id));setFramesProcessed(r.frames);setMissingCount(r.count);
      setActiveDetections(f.boxes);setInferenceMs(f.ms);
      setAvgConfidence(Math.round(100*f.boxes.reduce((n,b)=>n+b.score,0)/(f.boxes.length||1)));
      const t=performance.now();setFps(Math.round(10000/(t-last))/10);last=t;
      if(r.count>count)addEvent('New missing stones: '+(r.count-count),'alert');
      count=r.count;
      if(manual){setSnapshot(jpeg);addEvent('Snapshot saved','success')}
      setTimeout(send,40);
    };
    ws.onclose=e=>{
      if(ws!==socket.current)return;
      socket.current=null;setCamState('idle');setOverlay('');setActiveDetections([]);setAvgConfidence(0)
      if(e.code!==1000)setConnectionError('Detection disconnected. Check your login and AI engine, then retry.')
      addEvent(e.code===1000?'Inspection ended':'Connection failed. Check session and engine.',e.code===1000?'info':'warn');
    };
  };

  const addEvent = (label: string, type: TimelineEvent['type']) => {
    setTimeline((prev) => [{ time: now(), label, type }, ...prev].slice(0, 12));
  };

  // ── Snapshot ──────────────────────────────────────────────────────────
const captureSnapshot=()=>{capture.current=true;addEvent('Capture requested','info')}

  const downloadSnapshot = () => {
    if (!snapshot) return;
    const a = document.createElement('a'); a.href = snapshot; a.download = `snapshot_${inspectionId}.jpg`;
    a.click();
  };

  const hasMissing = activeDetections.length > 0;

  // ─────────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', fontFamily: FONT, backgroundColor: '#F8FAFC', color: '#0F172A' }}>
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '24px 24px 48px' }}>

        {/* ── Page header ──────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: isStreaming ? '#ECFDF5' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MonitorSpeaker size={18} style={{ color: isStreaming ? GREEN : '#94A3B8' }} />
            </div>
            <div>
              <h1 style={{ fontSize: 21, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Live Inspection Console</h1>
              <p style={{ margin: 0, fontSize: 13, color: '#64748B' }}>Real-time missing stone detection · YOLOv8</p>
            </div>
          </div>
          {/* Header right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AnimatePresence>
              {isStreaming && (
                <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 20, background: '#ECFDF5', border: '1px solid #A7F3D0' }}>
                  <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} style={{ width: 7, height: 7, borderRadius: '50%', background: GREEN }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#065F46' }}>LIVE</span>
                </motion.div>
              )}
            </AnimatePresence>
            <span style={{ fontSize: 12, color: '#94A3B8', fontFamily: 'monospace', fontWeight: 600 }}>{currentTime}</span>
            <span style={{ fontSize: 11, color: '#CBD5E1', padding: '4px 10px', borderRadius: 8, background: '#F1F5F9', fontWeight: 600 }}>{inspectionId}</span>
          </div>
        </motion.div>

        {/* ── Metric cards row ──────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}
          style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}
        >
          <MetricCard label="Live FPS" value={isStreaming ? fps : '—'} icon={<Activity size={14} />} accent={CYAN} pulse={isStreaming} />
          <MetricCard label="Inference" value={isStreaming ? `${inferenceMs}ms` : '—'} icon={<Cpu size={14} />} accent={BLUE} />
          <MetricCard label="Frames" value={framesProcessed.toLocaleString()} icon={<BarChart2 size={14} />} accent="#8B5CF6" />
          <MetricCard label="Current defects" value={overlay?activeDetections.length:"—"} icon={<AlertCircle size={14} />} accent={hasMissing ? RED : '#94A3B8'} pulse={missingCount > 0 && isStreaming} />
          <MetricCard label="Avg Confidence" value={avgConfidence ? `${avgConfidence}%` : '—'} icon={<Target size={14} />} accent={BLUE} />
          <MetricCard label="Session" value={fmtDuration(sessionSec)} icon={<Timer size={14} />} accent="#F59E0B" />
        </motion.div>

        {/* ── 3-column layout ───────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' }}>

          {/* ══ CENTER — Camera viewport ════════════════════════════ */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

            {/* Detection status bar */}
            <AnimatePresence mode="wait">
              {isStreaming && overlay && (
                <motion.div
                  key={hasMissing ? 'alert' : 'clear'}
                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 14, background: hasMissing ? '#FFF1F2' : '#F0FDF4', border: `1px solid ${hasMissing ? '#FCA5A5' : '#86EFAC'}` }}
                >
                  {hasMissing ? <AlertCircle size={18} style={{ color: RED, flexShrink: 0 }} /> : <CheckCircle2 size={18} style={{ color: GREEN, flexShrink: 0 }} />}
                  <span style={{ fontSize: 13, fontWeight: 700, color: hasMissing ? '#9F1239' : '#065F46' }}>
                    {hasMissing ? `⚠ Missing Stone Detected — Confidence ${avgConfidence}%` : '✓ No Missing Stone Detected — Feed Clear'}
                  </span>
                  <span style={{ marginLeft: 'auto', fontSize: 11, color: hasMissing ? '#FB7185' : '#34D399', fontFamily: 'monospace', fontWeight: 600 }}>
                    {currentTime}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Camera viewport */}
            <div
              ref={containerRef}
              style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', background: '#0A0F1E', border: `1px solid ${isStreaming ? 'rgba(16,185,129,0.2)' : '#1E293B'}`, minHeight: 480, display: 'flex', flexDirection: 'column', boxShadow: isStreaming ? '0 0 0 1px rgba(16,185,129,0.15), 0 8px 32px rgba(15,23,42,0.16)' : '0 4px 20px rgba(15,23,42,0.12)', transition: 'all 0.4s ease' }}
            >
              {/* Viewport header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(8px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <motion.div animate={isStreaming ? { opacity: [1, 0.3, 1] } : { opacity: 1 }} transition={{ duration: 1, repeat: Infinity }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: isStreaming ? '#10B981' : '#475569' }} />
                  </motion.div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.05em' }}>
                    {isStreaming?'LIVE DETECTION':camera.pending?'CONNECTING…':camera.ready?'CAMERA PREVIEW':'CAMERA OFFLINE'}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {isStreaming && (
                    <>
                      <span style={{ fontSize: 11, color: '#475569', fontFamily: 'monospace' }}>{camera.resolution}</span>
                      <span style={{ fontSize: 11, color: '#475569', fontFamily: 'monospace' }}>{fps} FPS</span>
                      <span style={{ fontSize: 11, color: '#475569', fontFamily: 'monospace' }}>{inferenceMs}ms</span>
                    </>
                  )}
                  <motion.div animate={isStreaming ? { opacity: [1, 0.2, 1] } : { opacity: 0 }} transition={{ duration: 0.9, repeat: Infinity }} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 6, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)' }}>
                    <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#EF4444' }} />
                    <span style={{ fontSize: 10, color: '#FCA5A5', fontWeight: 700 }}>REC</span>
                  </motion.div>
                </div>
              </div>

              {/* Main viewport */}
              <div style={{ flex: 1, position: 'relative', minHeight: 420 }}>
                <video ref={camera.video} autoPlay muted playsInline style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'contain'}}/>
                <AnimatePresence mode="wait">
                  {!camera.ready && !camera.pending ? (
                    /* ── Empty state ── */
                    <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, textAlign: 'center' }}>
                      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(79,70,229,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                        <Camera size={36} style={{ color: '#4F46E5' }} />
                      </motion.div>
                      <h3 style={{ color: '#E2E8F0', fontSize: 20, fontWeight: 700, margin: '0 0 8px', letterSpacing: '-0.01em' }}>Camera not connected</h3>
                      <p style={{ color: '#64748B', fontSize: 14, margin: '0 0 28px', maxWidth: 300 }}>Start the camera for a preview, then select Start Detection.</p>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button onClick={startCamera} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 12, background: 'linear-gradient(135deg,#4F46E5,#2563EB)', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: FONT, boxShadow: '0 4px 14px rgba(79,70,229,0.35)' }}>
                          <Video size={15} /> Start Camera
                        </button>
                      </div>
                    </motion.div>
                  ) : camera.pending ? (
                    /* ── Connecting state ── */
                    <motion.div key="connecting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}>
                        <div style={{ width: 56, height: 56, borderRadius: '50%', border: '3px solid rgba(79,70,229,0.15)', borderTopColor: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Cpu size={20} style={{ color: '#4F46E5' }} />
                        </div>
                      </motion.div>
                      <p style={{ color: '#94A3B8', fontSize: 14, fontWeight: 600, margin: 0 }}>
                        Opening camera…
                      </p>
                    </motion.div>
                  ) : (
                    /* ── Streaming state ── */
                    <motion.div key="streaming" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', inset: 0 }}>
                      {/* The preview stays mounted during live detection. */}
{showBoxes&&overlay&&<img src={overlay} alt="Live inference" style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'contain',background:'#101828'}}/>}
                      {/* Grid overlay */}
                      {showGrid && (
                        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none' }} />
                      )}
                      {/* Scanning line */}
                      <motion.div
                        animate={{ top: ['5%', '95%', '5%'] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                        style={{ position: 'absolute', left: 0, right: 0, height: 1, background: `linear-gradient(90deg,transparent,${CYAN},${BLUE},${CYAN},transparent)`, boxShadow: `0 0 10px 2px ${CYAN}40`, pointerEvents: 'none' }}
                      />
                      {/* HUD corner marks */}
                      {[{ t: 12, l: 12 }, { t: 12, r: 12 }, { b: 12, l: 12 }, { b: 12, r: 12 }].map((pos, i) => (
                        <div key={i} style={{ position: 'absolute', width: 20, height: 20, ...(pos.t !== undefined ? { top: pos.t } : { bottom: pos.b }), ...(pos.l !== undefined ? { left: pos.l } : { right: pos.r }), borderColor: 'rgba(6,182,212,0.6)', borderStyle: 'solid', borderWidth: pos.t !== undefined && pos.l !== undefined ? '2px 0 0 2px' : pos.t !== undefined ? '2px 2px 0 0' : pos.l !== undefined ? '0 0 2px 2px' : '0 2px 2px 0', pointerEvents: 'none' }} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Timeline */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 18, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>Detection Timeline</p>
                {timeline.length > 0 && (
                  <button onClick={() => setTimeline([])} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: 11, fontWeight: 600, fontFamily: FONT }}>Clear</button>
                )}
              </div>
              {timeline.length === 0 ? (
                <p style={{ fontSize: 13, color: '#CBD5E1', margin: 0, textAlign: 'center', padding: '12px 0' }}>No events yet. Start the camera to begin.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {timeline.map((e, i) => {
                    const colors: Record<TimelineEvent['type'], string> = { info: '#64748B', success: GREEN, alert: RED, warn: '#F59E0B' };
                    return (
                      <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}
                        style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '6px 0', borderBottom: i < timeline.length - 1 ? '1px solid #F8FAFC' : 'none' }}>
                        <span style={{ fontSize: 10, fontFamily: 'monospace', fontWeight: 700, color: '#94A3B8', paddingTop: 1, flexShrink: 0 }}>{e.time}</span>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: colors[e.type], marginTop: 4, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: '#374151', fontWeight: 500 }}>{e.label}</span>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Session summary */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 18, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 14px' }}>Inspection Summary</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                {[
                  { label: 'Session', value: fmtDuration(sessionSec) },
                  { label: 'Frames', value: framesProcessed.toLocaleString() },
                  { label: 'Session total', value: missingCount },
                  { label: 'Avg Conf.', value: avgConfidence ? `${avgConfidence}%` : '—' },
                ].map(({ label, value }) => (
                  <div key={label} style={{ textAlign: 'center', padding: '10px 8px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                    <p style={{ fontSize: 17, fontWeight: 800, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.01em' }}>{value}</p>
                    <p style={{ fontSize: 10, color: '#94A3B8', margin: 0, fontWeight: 600 }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ══ RIGHT PANEL — Controls ══════════════════════════════ */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.15 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Camera control */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 22, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, background: isStreaming ? '#ECFDF5' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Camera size={14} style={{ color: isStreaming ? GREEN : '#94A3B8' }} />
                </div>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>Camera Control</p>
              </div>

              <div className="space-y-3 text-sm text-slate-700">
                <label className="block font-semibold">Camera source
                  <select className="mt-2 w-full rounded-xl border p-2 font-normal" value={camera.selected}
                    onChange={e=>camera.select(e.target.value)}>
                    <option value="">Browser default</option>
                    {camera.devices.filter(d=>d.deviceId).map((d,i)=><option key={d.deviceId} value={d.deviceId}>{d.label||'Camera '+(i+1)}</option>)}
                  </select>
                </label>
                <button className="text-indigo-600 font-semibold" onClick={()=>camera.refresh()}>Refresh cameras</button>
                {!camera.devices.some(d=>d.label)&&<p>Start Camera to allow access and see available device names.</p>}
                {(camera.error||connectionError)&&<p role="alert" className="text-rose-700">{camera.error||connectionError}</p>}
                <details className="text-xs leading-relaxed">
                  <summary className="cursor-pointer font-semibold">Use a phone with Iriun</summary>
                  Install the <a className="underline" href="https://iriun.com/" target="_blank" rel="noreferrer">Iriun Windows driver</a> and phone app. Open both and connect via the same Wi-Fi network or supported USB mode. Once the desktop preview works, refresh cameras and select Iriun. Restart your browser if needed.
                </details>
                {isStreaming&&<p>Changing cameras ends this inspection and opens a new preview.</p>}
                {!camera.ready&&!camera.pending&&<ActionBtn variant="primary" icon={<Video size={15}/>} label="Start Camera" onClick={startCamera}/>}
                {camera.ready&&camState==='idle'&&<ActionBtn variant="primary" icon={<Zap size={15}/>} label="Start Detection" onClick={startDetection}/>}
                {camState!=='idle'&&<ActionBtn variant="danger" icon={<VideoOff size={15}/>} label={isStreaming?'Stop Detection':'Cancel detection'} onClick={stopDetection}/>}
                {(camera.pending||camera.ready)&&<ActionBtn variant="ghost" icon={<CameraOff size={15}/>} label={camera.pending?'Cancel':'Stop Camera'} onClick={()=>camera.stop()}/>}
              </div>

            </div>

            {/* Detection status */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 22, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 14px' }}>Detection Status</p>
              <motion.div
                key={hasMissing ? 'miss' : 'clear'}
                initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                style={{ padding: '14px 16px', borderRadius: 14, background: !isStreaming ? '#F8FAFC' : hasMissing ? '#FFF1F2' : '#F0FDF4', border: `1px solid ${!isStreaming ? '#F1F5F9' : hasMissing ? '#FCA5A5' : '#86EFAC'}` }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  {!isStreaming ? <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#CBD5E1' }} /> : hasMissing ? <AlertCircle size={16} style={{ color: RED }} /> : <CheckCircle2 size={16} style={{ color: GREEN }} />}
                  <span style={{ fontSize: 13, fontWeight: 700, color: !isStreaming ? '#94A3B8' : hasMissing ? '#9F1239' : '#065F46' }}>
                  {!isStreaming ? camera.ready?'Preview only':'Camera Offline' : !overlay?'Waiting for frame':hasMissing?'Missing Stone Detected':'No Defect Found'}
                  </span>
                </div>
                {isStreaming && (
                  <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.7 }}>
                    <div>Conf: <strong style={{ color: '#0F172A' }}>{hasMissing ? `${avgConfidence}%` : '—'}</strong></div>
                    <div>Frame: <strong style={{ color: '#0F172A' }}>#{framesProcessed}</strong></div>
                    <div>Time: <strong style={{ color: '#0F172A' }}>{currentTime}</strong></div>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Detection controls */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 22, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 14px' }}>Detection Controls</p>

              <ConfidenceSlider percent={threshold.percent} onChange={value=>{
                threshold.change(value);setOverlay('');setActiveDetections([]);setAvgConfidence(0)
              }} hint="Applies to the next frame. Session totals include earlier detections."/>

              <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 0 }}>
                <ToggleRow label="Bounding Box Overlays" checked={showBoxes} onChange={setShowBoxes} />
                <ToggleRow label="Grid Reference Lines" checked={showGrid} onChange={setShowGrid} />
              </div>
            </div>

            {/* Snapshot panel */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 22, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 14px' }}>Frame Capture</p>
              <ActionBtn icon={<Camera size={15} />} label="Capture Snapshot" onClick={captureSnapshot} disabled={!isStreaming} />
              <AnimatePresence>
                {snapshot && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ marginTop: 14 }}>
                    <img src={snapshot} alt="Snapshot" style={{ width: '100%', height: 100, objectFit: 'contain', borderRadius: 12, border: '1px solid rgba(15,23,42,0.08)', marginBottom: 10 }} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={downloadSnapshot} style={{ flex: 1, height: 36, borderRadius: 10, border: '1px solid rgba(15,23,42,0.1)', background: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontFamily: FONT }}>
                        <Download size={12} /> JPEG
                      </button>
                      <button onClick={() => setSnapshot(null)} style={{ flex: 1, height: 36, borderRadius: 10, border: '1px solid rgba(244,63,94,0.15)', background: '#FFF1F2', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#F43F5E', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontFamily: FONT }}>
                        <X size={12} /> Delete
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <ActionBtn variant="primary" icon={<FileText size={15} />} label="Generate PDF Report"
onClick={()=>report(inspectionId)} disabled={camState!=='idle'||!inspectionId}
              />
              <ActionBtn icon={<FileSpreadsheet size={15} />} label="Export CSV Log"
                onClick={() => {
                  const csv = ['Time,Event,Confidence'].join('\n') + '\n' + timeline.map((e) => `${e.time},${e.label},—`).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a'); a.href = url; a.download = `${inspectionId}.csv`; a.click(); URL.revokeObjectURL(url);
                }}
                disabled={timeline.length === 0}
              />
              {isStreaming && (
                <ActionBtn variant="danger" icon={<VideoOff size={15} />} label="End Inspection" onClick={stopDetection} />
              )}
            </div>

            {/* Session info */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(15,23,42,0.07)', padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 12px' }}>Session Info</p>
              {[
                { label: 'Inspector', value: inspectorName },
                { label: 'AI Model', value: 'YOLOv8' },
                { label: 'Detection Class', value: 'Missing Stone Only' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '5px 0', borderBottom: '1px solid #F8FAFC' }}>
                  <span style={{ color: '#94A3B8', fontWeight: 500 }}>{label}</span>
                  <span style={{ color: '#1E293B', fontWeight: 600, textAlign: 'right', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
                </div>
              ))}
            </div>

            {/* GPU status */}
            <div style={{ padding: '14px 16px', borderRadius: 16, background: isStreaming ? 'linear-gradient(135deg,#F0FDF4,#ECFDF5)' : '#F8FAFC', border: `1px solid ${isStreaming ? '#BBF7D0' : '#F1F5F9'}`, transition: 'all 0.3s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <motion.div animate={isStreaming ? { opacity: [1, 0.3, 1] } : {}} transition={{ duration: 1.2, repeat: Infinity }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: isStreaming ? GREEN : '#CBD5E1' }} />
                </motion.div>
                <span style={{ fontSize: 12, fontWeight: 700, color: isStreaming ? '#065F46' : '#94A3B8' }}>
                  {camera.ready?'Camera Active':'Camera Standby'}
                </span>
              </div>
              <p style={{ fontSize: 11, color: isStreaming ? '#047857' : '#94A3B8', margin: 0, lineHeight: 1.6 }}>
                {isStreaming ? `YOLOv8 · ${inferenceMs}ms/frame · ${fps} FPS` : camera.ready?'Preview only':'Start camera to preview'}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LiveDetectionPage;
