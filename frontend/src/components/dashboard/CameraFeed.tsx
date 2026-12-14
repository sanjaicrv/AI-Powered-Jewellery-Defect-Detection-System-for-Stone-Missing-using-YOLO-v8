import React, { useRef } from 'react';
import { Camera, AlertCircle, RefreshCw, Eye, Sparkles, VideoOff } from 'lucide-react';
import { useWebcam } from '../../hooks/useWebcam';
import { useYoloInference } from '../../hooks/useYoloInference';
import { useDetection } from '../../context/DetectionContext';
import { Badge } from '../common/Badge';

export const CameraFeed: React.FC = () => {
  const { videoRef, error, isLoading, isStreaming, startWebcam } = useWebcam();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { config, metrics } = useDetection();

  // Attach continuous YOLO inference frame capture loop
  useYoloInference(videoRef, canvasRef, isStreaming);

  return (
    <div className="relative glass-panel rounded-3xl p-4 sm:p-6 border border-slate-800 shadow-2xl overflow-hidden bg-slate-950/90">
      {/* Feed Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <Camera className="w-4 h-4 text-amber-400" /> AUTOMATED LIVE INSPECTION FEED
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {config.useSimulatedEngine ? (
            <Badge variant="amber" pulse size="sm">
              SIMULATED DEMO MODE
            </Badge>
          ) : (
            <Badge variant="emerald" pulse size="sm">
              FASTAPI LIVE CONNECTED
            </Badge>
          )}
          <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
            FPS: <strong className="text-emerald-400">{metrics.fps}</strong>
          </span>
        </div>
      </div>

      {/* Main Video & Canvas Viewport */}
      <div className="relative aspect-video w-full rounded-2xl bg-slate-950 overflow-hidden border border-slate-800/80 shadow-inner flex items-center justify-center">
        {/* Loading Spinner */}
        {isLoading && (
          <div className="absolute inset-0 bg-slate-950/90 z-20 flex flex-col items-center justify-center space-y-4">
            <RefreshCw className="w-10 h-10 text-amber-400 animate-spin" />
            <p className="text-sm font-medium text-slate-300">Requesting Camera Hardware Access...</p>
          </div>
        )}

        {/* Camera Permission / Error Fallback */}
        {error && !config.useSimulatedEngine && (
          <div className="absolute inset-0 bg-slate-950/95 z-20 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
              <VideoOff className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-200">Webcam Feed Unavailable</h3>
              <p className="text-xs text-slate-400 max-w-md mt-1">{error}</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={startWebcam}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry Camera
              </button>
            </div>
          </div>
        )}

        {/* Laser Scanning Line */}
        <div className="laser-line z-10 pointer-events-none" />

        {/* Live HTML5 Video Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            isStreaming ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Simulated Diamond Animation Fallback if physical camera is blocked */}
        {(!isStreaming || config.useSimulatedEngine) && (
          <div className="absolute inset-0 flex items-center justify-center bg-grid-pattern pointer-events-none opacity-40">
            <div className="w-48 h-48 border border-amber-500/20 rounded-full animate-ping opacity-25" />
          </div>
        )}

        {/* Zero-Flicker Canvas Overlay for Drawing YOLO Bounding Boxes */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        />

        {/* Watermark Tag */}
        <div className="absolute bottom-4 left-4 z-10 font-mono text-[11px] text-slate-400/80 bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded-xl backdrop-blur-md flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          MODEL: YOLOv8-jewel-best.pt
        </div>
      </div>
    </div>
  );
};
