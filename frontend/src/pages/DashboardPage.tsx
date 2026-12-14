import React from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, AlertCircle, CheckCircle2, FileText, ArrowRight,
  Gem, ScanLine, Video, Activity, BarChart3, Settings,
  TrendingUp, TrendingDown, Camera, Clock, Zap, Shield,
  ChevronRight, Download, Eye, Trash2, Image, Play,
  Target, CircleDot, Sparkles, Bell, Calendar,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {useRemote,report} from '../services/guard';
import {useRecords} from '../services/records';
type DetectionRecord=any;

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION VARIANTS
// ─────────────────────────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.065 } },
};

const cardHover = {
  rest: { y: 0, scale: 1 },
  hover: { y: -3, scale: 1.005, transition: { duration: 0.2, ease: 'easeOut' as const } },
};

// ─────────────────────────────────────────────────────────────────────────────
// SPARKLINE MINI-CHART
// ─────────────────────────────────────────────────────────────────────────────
const Sparkline: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 64, h = 28;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
      <polyline points={pts} stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// STAT CARD
// ─────────────────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  sub: string;
  icon: React.ReactNode;
  iconBg: string;
  trend?: number;
  sparkData?: number[];
  sparkColor?: string;
  delay?: number;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, sub, icon, iconBg, trend, sparkData, sparkColor = '#4F46E5', delay = 0 }) => (
  <motion.div
    variants={fadeUp}
    initial="hidden"
    animate="show"
    transition={{ delay }}
  >
    <motion.div
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      className="relative bg-white rounded-2xl p-5 overflow-hidden cursor-default h-full shadow-sm hover:shadow-lg transition-shadow"
      style={{ border: '1px solid rgba(15,23,42,0.07)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: iconBg }}
        >
          {icon}
        </div>
        {sparkData && sparkData.length > 1 && (
          <Sparkline data={sparkData} color={sparkColor} />
        )}
      </div>

      <div className="space-y-1">
        <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="text-[32px] font-bold text-slate-900 leading-none tracking-tight">{value}</p>
        <div className="flex items-center gap-2 pt-1">
          {trend !== undefined && (
            <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${trend >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
              {trend >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {Math.abs(trend)}%
            </span>
          )}
          <span className="text-[12px] text-slate-400">{sub}</span>
        </div>
      </div>
    </motion.div>
  </motion.div>
);

// ─────────────────────────────────────────────────────────────────────────────
// SCAN ROW (in Recent Scans table)
// ─────────────────────────────────────────────────────────────────────────────
const ScanRow: React.FC<{ scan: DetectionRecord; delay?: number }> = ({ scan, delay = 0 }) => {
  const isMissing = scan.result === 'MISSING_STONE';
  const date = new Date(scan.createdAt);
  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="show"
      transition={{ delay }}
      whileHover={{ backgroundColor: '#F8FAFC' }}
      className="group flex items-center gap-4 p-3 rounded-xl transition-colors cursor-default"
    >
      {/* Thumbnail */}
      <div className="relative flex-shrink-0">
{scan.originalImage?<img src={scan.originalImage} alt={scan.filename} className="w-12 h-12 rounded-xl object-contain"/>:<ScanLine size={32}/>}
        <div
          className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center ${isMissing ? 'bg-rose-500' : 'bg-emerald-500'}`}
        >
          {isMissing
            ? <AlertCircle size={8} className="text-white" />
            : <CheckCircle2 size={8} className="text-white" />}
        </div>
      </div>

      {/* Filename */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-slate-900 truncate">{scan.filename}</p>
        <p className="text-[11px] text-slate-400 font-mono">{dateStr} · {timeStr}</p>
      </div>

      {/* Result badge */}
      <div className="flex-shrink-0 hidden sm:block">
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
            isMissing
              ? 'bg-rose-50 text-rose-700 border border-rose-100'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
          }`}
        >
          {isMissing ? <AlertCircle size={9} /> : <CheckCircle2 size={9} />}
{scan.status!=='COMPLETED'?scan.status:isMissing?'Missing Stone':'No defect'}
        </span>
      </div>

      {/* Confidence */}
      <div className="flex-shrink-0 hidden md:block text-right">
<p className="text-sm font-bold">{scan.count?scan.confidence+'%':'—'}</p>
        <p className="text-[10px] text-slate-400">confidence</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <Link
to="/history"
          title="View Report"
          className="p-2 rounded-lg hover:bg-indigo-50 text-slate-400 hover:text-[#4F46E5] transition-colors"
        >
          <Eye size={13} />
        </Link>
{scan.status==='COMPLETED'&&<button title="Download PDF" onClick={()=>report(scan.id)}><Download size={14}/></button>}
      </div>
    </motion.div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// QUICK ACTION CARD
// ─────────────────────────────────────────────────────────────────────────────
const QuickAction: React.FC<{
  to: string;
  icon: React.ReactNode;
  label: string;
  sub: string;
  accent: string;
  accentBg: string;
  delay?: number;
}> = ({ to, icon, label, sub, accent, accentBg, delay = 0 }) => (
  <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{ delay }}>
    <motion.div whileHover={{ y: -4, boxShadow: '0 16px 40px rgba(15,23,42,0.10)' }} transition={{ duration: 0.2, ease: 'easeOut' }}>
      <Link
        to={to}
        className="group flex flex-col gap-3 p-5 rounded-2xl bg-white h-full"
        style={{ border: '1px solid rgba(15,23,42,0.07)' }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: accentBg }}
        >
          <span style={{ color: accent }}>{icon}</span>
        </div>
        <div>
          <p className="text-[14px] font-semibold text-slate-900 group-hover:text-[#4F46E5] transition-colors">{label}</p>
          <p className="text-[12px] text-slate-400 mt-0.5">{sub}</p>
        </div>
        <div className="mt-auto">
          <ChevronRight size={14} className="text-slate-300 group-hover:text-[#4F46E5] group-hover:translate-x-0.5 transition-all" />
        </div>
      </Link>
    </motion.div>
  </motion.div>
);

// ─────────────────────────────────────────────────────────────────────────────
// EMPTY STATE
// ─────────────────────────────────────────────────────────────────────────────
const EmptyState: React.FC<{ firstName: string }> = ({ firstName }) => (
  <motion.div
    variants={fadeUp}
    initial="hidden"
    animate="show"
    className="flex flex-col items-center justify-center py-16 px-8 text-center"
  >
    {/* Illustration */}
    <div className="relative mb-8">
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-50 to-indigo-100 flex items-center justify-center">
        <Gem size={40} className="text-[#4F46E5]" />
      </div>
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.2, 0.4] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-3xl bg-indigo-100"
        style={{ zIndex: -1 }}
      />
      <div className="absolute -top-2 -right-2 w-8 h-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm">
        <Sparkles size={14} className="text-amber-400" />
      </div>
    </div>

    <h3 className="text-[22px] font-bold text-slate-900 tracking-tight mb-2">
      Your workspace is ready, {firstName}.
    </h3>
    <p className="text-[15px] text-slate-500 max-w-sm leading-relaxed mb-8">
      Upload your first macro jewellery image to run YOLOv8 missing stone detection. Your results will appear here instantly.
    </p>

    <div className="flex flex-col sm:flex-row items-center gap-3">
      <Link
        to="/image"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-semibold text-white transition-all hover:shadow-lg hover:-translate-y-0.5"
        style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)', boxShadow: '0 4px 14px rgba(79,70,229,0.25)' }}
      >
        <Upload size={16} /> Upload First Image
      </Link>
      <Link
        to="/live"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors"
        style={{ border: '1px solid rgba(15,23,42,0.1)' }}
      >
        <Camera size={16} /> Open Live Camera
      </Link>
    </div>

    {/* Steps preview */}
    <div className="mt-12 grid grid-cols-3 gap-4 w-full max-w-md">
      {[
        { n: '01', label: 'Upload Image', icon: <Image size={14} /> },
        { n: '02', label: 'AI Detection', icon: <Target size={14} /> },
        { n: '03', label: 'Get Report', icon: <FileText size={14} /> },
      ].map(({ n, label, icon }) => (
        <div key={n} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-50">
          <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#4F46E5]">
            {icon}
          </div>
          <span className="text-[10px] font-mono text-slate-400">{n}</span>
          <span className="text-[11px] font-semibold text-slate-600 text-center">{label}</span>
        </div>
      ))}
    </div>
  </motion.div>
);

// ─────────────────────────────────────────────────────────────────────────────
// ACTIVITY TIMELINE ITEM
// ─────────────────────────────────────────────────────────────────────────────
const ActivityItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  last?: boolean;
}> = ({ icon, label, value, color, last }) => (
  <div className="flex items-start gap-3">
    <div className="flex flex-col items-center">
      <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: color + '18', color }}>
        {icon}
      </div>
      {!last && <div className="w-px flex-1 bg-slate-100 mt-2 mb-0" style={{ minHeight: 20 }} />}
    </div>
    <div className="pb-4">
      <p className="text-[12px] font-medium text-slate-500">{label}</p>
      <p className="text-[13px] font-semibold text-slate-900 mt-0.5">{value}</p>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// MAIN DASHBOARD PAGE
// ─────────────────────────────────────────────────────────────────────────────
export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const admin = user?.role === 'Admin';
  const firstName = user?.name ? user.name.split(' ')[0] : 'Inspector';


  const {rows,error}=useRecords();
  const {value:stats,error:statsError}=useRemote<any>('analytics',null,15000);
  const {value:engine,error:offline}=useRemote<any>('health',{},15000);
  if(error||statsError)return <p role="alert">{error||statsError}</p>;
  if(!stats)return <p>Loading inspections…</p>;
  const status=offline?'Unavailable':engine.status||'Connecting';
  const recentDetections=rows.slice(0,6);
  const frames=rows.reduce((n,r)=>n+r.frames,0);
  const latency=frames?Math.round(rows.reduce((n,r)=>n+r.ms,0)/frames)+' ms / frame':'No frames yet';

  const lastDetection = recentDetections[0];

  const isNewUser = stats.totalScans === 0;

  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });


  return (
    <div
      className="min-h-screen font-sans antialiased"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", backgroundColor: '#F8FAFC' }}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">

        {/* ── WELCOME HERO ─────────────────────────────────── */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative overflow-hidden rounded-3xl p-7 sm:p-9"
          style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 60%, #1E3A5F 100%)',
          }}
        >
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-[0.04]" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }} />
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10" style={{
            background: 'radial-gradient(circle, #4F46E5 0%, transparent 70%)',
            transform: 'translate(30%, -30%)',
          }} />

          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            {/* Left */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[12px] font-semibold text-emerald-400 tracking-wide">AI {status} · {timeLabel}</span>
              </div>
              <motion.div variants={fadeUp}>
                <h1 className="text-[32px] sm:text-[38px] font-bold text-white tracking-tight leading-tight">
                  Welcome back, {firstName}.
                </h1>
              </motion.div>
              <motion.div variants={fadeUp}>
                <p className="text-[15px] text-slate-400 max-w-md leading-relaxed">
                  {isNewUser
                    ? 'Your workspace is ready. Upload your first jewellery image to begin AI defect inspection.'
                    : `${stats.totalScans} inspections recorded · ${stats.missingStones} defects flagged · ${stats.reportsGenerated} reports generated.`}
                </p>
              </motion.div>

              {/* Meta pills */}
              <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-2 pt-1">
                {[
                  { icon: <Calendar size={11} />, label: dateLabel },
                  { icon: <Shield size={11} />, label: admin ? 'Admin · All inspectors' : 'Inspector · My inspections' },
                  { icon: <Zap size={11} />, label: 'YOLOv8 · '+status },
                ].map(({ icon, label }) => (
                  <div
                    key={label}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-400"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    {icon} {label}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right — CTA */}
            <motion.div variants={fadeUp} className="flex flex-col gap-3 sm:flex-shrink-0">
              <Link
                to="/image"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-[15px] font-semibold text-white transition-all hover:-translate-y-0.5"
                style={{
                  background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
                  boxShadow: '0 8px 24px rgba(79,70,229,0.40)',
                }}
              >
                <Upload size={16} /> Upload New Scan
              </Link>
              <Link
                to="/history"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-[14px] font-medium transition-all text-slate-300 hover:text-white"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.10)' }}
              >
                <Activity size={15} /> {admin ? 'All inspections' : 'My history'}
              </Link>
              {admin && (
                <Link to="/settings" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-indigo-300/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
                  <Settings size={15} /> Manage inspectors
                </Link>
              )}
            </motion.div>
          </div>
        </motion.div>

        {/* ── STAT CARDS ───────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Scans"
            value={stats.totalScans}
            sub={admin ? 'all inspectors' : 'your inspections'}
            icon={<ScanLine size={18} className="text-[#4F46E5]" />}
            iconBg="#EEF2FF"
            sparkColor="#4F46E5"
            delay={0}
          />
          <StatCard
            label="Missing Stones"
            value={stats.missingStones}
            sub="flagged defects"
            icon={<AlertCircle size={18} className="text-rose-600" />}
            iconBg="#FFF1F2"
            sparkColor="#F43F5E"
            delay={0.06}
          />
          <StatCard
            label="Avg Confidence"
            value={stats.missingStones > 0 ? `${stats.averageConfidence}%` : '—'}
            sub="detected stones"
            icon={<Target size={18} className="text-[#4F46E5]" />}
            iconBg="#EEF2FF"
            sparkColor="#4F46E5"
            delay={0.12}
          />
          <StatCard
            label="Reports Generated"
            value={stats.reportsGenerated}
            sub="audit PDFs saved"
            icon={<FileText size={18} className="text-emerald-600" />}
            iconBg="#ECFDF5"
            sparkColor="#10B981"
            delay={0.18}
          />
        </div>

        {/* ── MAIN CONTENT: Scans + Activity ───────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

          {/* ── RECENT SCANS (spans 2 cols on xl) ─────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="xl:col-span-2 bg-white rounded-3xl overflow-hidden"
            style={{ border: '1px solid rgba(15,23,42,0.07)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div>
                <h2 className="text-[16px] font-bold text-slate-900">Recent Inspections</h2>
                <p className="text-[12px] text-slate-400 mt-0.5">
                  {isNewUser ? 'No scans yet' : `Showing ${recentDetections.length} of ${stats.totalScans} scans`}
                </p>
              </div>
              {!isNewUser && (
                <Link
                  to="/history"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] font-semibold text-[#4F46E5] hover:bg-indigo-50 transition-colors"
                >
                  View All <ArrowRight size={13} />
                </Link>
              )}
            </div>

            {/* Body */}
            <div className="p-3">
              {isNewUser ? (
                <EmptyState firstName={firstName} />
              ) : (
                <div className="space-y-1">
                  {recentDetections.map((scan, i) => (
                    <ScanRow key={scan.id} scan={scan} delay={i * 0.04} />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {!isNewUser && (
              <div className="px-6 py-4 border-t border-slate-50 bg-slate-50/60 flex items-center justify-between">
                <p className="text-[12px] text-slate-400">
                  Last updated · {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <Link
                  to="/history"
                  className="text-[12px] font-semibold text-[#4F46E5] hover:underline flex items-center gap-1"
                >
                  Full History <ChevronRight size={12} />
                </Link>
              </div>
            )}
          </motion.div>

          {/* ── ACTIVITY PANEL ────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl overflow-hidden flex flex-col"
            style={{ border: '1px solid rgba(15,23,42,0.07)' }}
          >
            <div className="px-6 py-5 border-b border-slate-100">
              <h2 className="text-[16px] font-bold text-slate-900">Activity</h2>
              <p className="text-[12px] text-slate-400 mt-0.5">Today's workspace events</p>
            </div>

            <div className="flex-1 p-5 space-y-0">
              <ActivityItem
                icon={<Clock size={13} />}
label="Local time"
                value={`Today · ${timeLabel}`}
                color="#4F46E5"
              />
              <ActivityItem
                icon={<ScanLine size={13} />}
                label="Last Detection"
                value={lastDetection ? `${lastDetection.filename.slice(0, 18)}…` : 'No scans yet'}
                color="#F43F5E"
              />
              <ActivityItem
                icon={<FileText size={13} />}
label="Failed inspections" value={String(stats.failed)}
                color="#10B981"
              />
              <ActivityItem
                icon={<Upload size={13} />}
label="Completed inspections" value={String(stats.completed)}
                color="#F59E0B"
              />
              <ActivityItem
                icon={<BarChart3 size={13} />}
                label="AI Model Status"
value={status}
                color="#4F46E5"
                last
              />
            </div>

            {/* AI Health Pill */}
            <div className="m-5 mt-0 p-4 rounded-2xl" style={{ background: 'linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%)', border: '1px solid #BBF7D0' }}>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[12px] font-bold text-emerald-800">Engine · {status}</span>
              </div>
              <p className="text-[11px] text-emerald-700 leading-relaxed">
{engine.model} · {latency}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── QUICK ACTIONS ─────────────────────────────────── */}
        <div>
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="mb-4">
            <h2 className="text-[16px] font-bold text-slate-900">Quick Actions</h2>
            <p className="text-[13px] text-slate-400 mt-0.5">Jump to any part of your workspace</p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <QuickAction
              to="/image"
              icon={<Image size={18} />}
              label="Upload Image"
              sub="Run AI detection"
              accent="#4F46E5"
              accentBg="#EEF2FF"
              delay={0}
            />
            <QuickAction
              to="/video"
              icon={<Video size={18} />}
              label="Video Detection"
              sub="Process video files"
              accent="#2563EB"
              accentBg="#EFF6FF"
              delay={0.05}
            />
            <QuickAction
              to="/live"
              icon={<Play size={18} />}
              label="Live Camera"
              sub="Real-time stream"
              accent="#D97706"
              accentBg="#FFFBEB"
              delay={0.1}
            />
            <QuickAction
              to="/history"
              icon={<Activity size={18} />}
              label="History"
              sub="Past inspections"
              accent="#16A34A"
              accentBg="#F0FDF4"
              delay={0.15}
            />
            <QuickAction
              to="/reports"
              icon={<FileText size={18} />}
              label="Reports"
              sub="Download PDFs"
              accent="#E11D48"
              accentBg="#FFF1F2"
              delay={0.2}
            />
          </div>
        </div>

        {/* ── SYSTEM STATUS FOOTER ─────────────────────────── */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          transition={{ delay: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {[
            {
              icon: <Zap size={14} className="text-amber-500" />,
              bg: '#FFFBEB',
              border: '#FDE68A',
              label: 'Inference Engine',
value:engine.device||status,
              dot: 'bg-amber-400',
            },
            {
              icon: <CircleDot size={14} className="text-emerald-600" />,
              bg: '#ECFDF5',
              border: '#BBF7D0',
              label: 'AI Model Status',
value:status,
              dot: 'bg-emerald-500',
            },
            {
              icon: <Clock size={14} className="text-[#4F46E5]" />,
              bg: '#EEF2FF',
              border: '#C7D2FE',
              label: 'Avg Processing',
value:latency,
              dot: 'bg-[#4F46E5]',
            },
          ].map(({ icon, bg, border, label, value, dot }) => (
            <div
              key={label}
              className="flex items-center gap-3 px-5 py-4 rounded-2xl"
              style={{ backgroundColor: bg, border: `1px solid ${border}` }}
            >
              <div className="w-8 h-8 rounded-xl bg-white/80 flex items-center justify-center flex-shrink-0 shadow-sm">
                {icon}
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500">{label}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                  <p className="text-[13px] font-semibold text-slate-800">{value}</p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

      </div>
    </div>
  );
};

export default DashboardPage;
