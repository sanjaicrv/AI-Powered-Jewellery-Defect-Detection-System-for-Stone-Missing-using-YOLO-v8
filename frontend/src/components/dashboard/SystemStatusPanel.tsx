import React from 'react';
import { Camera, Cpu, Zap, Activity, Wifi, CheckCircle2, AlertTriangle, Radio } from 'lucide-react';
import { useDetection } from '../../context/DetectionContext';
import { Badge } from '../common/Badge';

export const SystemStatusPanel: React.FC = () => {
  const { metrics, config } = useDetection();

  return (
    <div className="glass-panel rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
          <Activity className="w-4 h-4 text-amber-400" /> SYSTEM STATUS & TELEMETRY
        </h3>
        <Badge variant={metrics.modelOnline ? 'emerald' : 'amber'} pulse>
          {metrics.modelOnline ? 'ONLINE' : 'STANDBY'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Status Item 1: Camera Connected */}
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>CAMERA</span>
            <Camera className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-center gap-1.5 pt-1">
            <div className={`w-2 h-2 rounded-full ${metrics.cameraConnected ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
            <span className="text-sm font-extrabold text-slate-100 font-mono">
              {metrics.cameraConnected ? 'CONNECTED' : 'STANDBY'}
            </span>
          </div>
        </div>

        {/* Status Item 2: AI Model Status */}
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>MODEL</span>
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <p className="text-sm font-extrabold text-slate-100 font-mono pt-1">
            YOLOv8 Active
          </p>
        </div>

        {/* Status Item 3: Real-Time FPS */}
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>STREAM FPS</span>
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="text-xl font-extrabold text-emerald-400 font-mono pt-0.5">
            {metrics.fps} <span className="text-xs text-slate-400 font-normal">FPS</span>
          </p>
        </div>

        {/* Status Item 4: Latency */}
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>LATENCY</span>
            <Activity className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <p className="text-xl font-extrabold text-amber-400 font-mono pt-0.5">
            {metrics.latencyMs} <span className="text-xs text-slate-400 font-normal">ms</span>
          </p>
        </div>

        {/* Status Item 5: Connection Pipeline */}
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>PIPELINE</span>
            <Wifi className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <p className="text-xs font-bold text-slate-200 font-mono truncate pt-1">
            {config.useSimulatedEngine ? 'Client Sim Engine' : 'FastAPI REST Endpoint'}
          </p>
        </div>

        {/* Status Item 6: Weights File */}
        <div className="glass-card p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>WEIGHTS</span>
            <Radio className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <p className="text-xs font-bold text-purple-400 font-mono pt-1">
            best.pt Locked
          </p>
        </div>
      </div>
    </div>
  );
};
