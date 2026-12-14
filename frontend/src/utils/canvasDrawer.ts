import { DetectionItem } from '../types';

export const drawDetectionOverlay = (
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  detections: DetectionItem[],
  showBoundingBoxes: boolean = true,
  showConfidenceLabel: boolean = true
) => {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  if (!showBoundingBoxes) return;

  // Draw Subtle Cybernetic HUD Overlay Grid Lines
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);

  // Center crosshair
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy);
  ctx.lineTo(cx + 40, cy);
  ctx.moveTo(cx, cy - 40);
  ctx.lineTo(cx, cy + 40);
  ctx.stroke();
  ctx.restore();

  // Draw Bounding Boxes for Each Detection
  detections.forEach((det) => {
    const { x, y, width, height } = det.bbox;

    const isHighSeverity = det.severity === 'HIGH';
    const mainColor = isHighSeverity ? '#ef4444' : '#f59e0b';
    const glowColor = isHighSeverity ? 'rgba(239, 68, 68, 0.4)' : 'rgba(245, 158, 11, 0.4)';
    const bgColor = isHighSeverity ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)';

    ctx.save();

    // Fill Box Tint
    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, width, height);

    // Glowing Box Border
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 2;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12;
    ctx.strokeRect(x, y, width, height);

    // Futuristic Corner Brackets HUD effect
    const cornerLen = Math.min(width, height) * 0.25;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 0;

    // Top-Left Corner
    ctx.beginPath();
    ctx.moveTo(x, y + cornerLen);
    ctx.lineTo(x, y);
    ctx.lineTo(x + cornerLen, y);
    ctx.stroke();

    // Top-Right Corner
    ctx.beginPath();
    ctx.moveTo(x + width - cornerLen, y);
    ctx.lineTo(x + width, y);
    ctx.lineTo(x + width, y + cornerLen);
    ctx.stroke();

    // Bottom-Left Corner
    ctx.beginPath();
    ctx.moveTo(x, y + height - cornerLen);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x + cornerLen, y + height);
    ctx.stroke();

    // Bottom-Right Corner
    ctx.beginPath();
    ctx.moveTo(x + width - cornerLen, y + height);
    ctx.lineTo(x + width, y + height);
    ctx.lineTo(x + width, y + height - cornerLen);
    ctx.stroke();

    // Draw Label Badge if enabled
    if (showConfidenceLabel) {
      const confPercent = Math.round(det.confidence * 100);
      const labelText = `⚠️ ${det.className.toUpperCase()} (${confPercent}%)`;

      ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
      const textMetrics = ctx.measureText(labelText);
      const paddingX = 10;
      const badgeHeight = 26;
      const badgeWidth = textMetrics.width + paddingX * 2;

      // Position label above box or inside if too close to top
      const badgeY = y - badgeHeight - 6 < 0 ? y + 6 : y - badgeHeight - 6;

      // Label background box with rounded corners
      ctx.fillStyle = isHighSeverity ? 'rgba(220, 38, 38, 0.92)' : 'rgba(217, 119, 6, 0.92)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 8;

      ctx.beginPath();
      ctx.roundRect(x, badgeY, badgeWidth, badgeHeight, 6);
      ctx.fill();

      // Label Text
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(labelText, x + paddingX, badgeY + 17);
    }

    ctx.restore();
  });
};
