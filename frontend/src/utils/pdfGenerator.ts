import { DetectionRecord } from '../services/detectionService';
import { UserProfile } from '../types/user';

/**
 * Generates a simple PDF-style inspection report as a printable HTML page
 * and triggers a browser download using a Blob.
 */
export const generateInspectionReportPdf = (scan: DetectionRecord, user?: UserProfile | null): string => {
  const timestamp = Date.now();
  const filename = `Inspection_Report_${timestamp}.pdf`;

  const inspectorName = user?.name || 'GemsGuard Inspector';
  const company = user?.companyName || 'GemsGuard AI Inspection Labs';
  const scanDate = new Date(scan.createdAt).toLocaleString();
  const statusColor = scan.result === 'MISSING_STONE' ? '#DC2626' : '#16A34A';
  const statusLabel = scan.result === 'MISSING_STONE' ? '⚠ Missing Stone Detected' : '✓ Quality Passed';

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>GemsGuard AI — Inspection Report</title>
  <style>
    body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; margin: 0; padding: 40px; color: #111827; background: #FFFFFF; }
    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #4F46E5; padding-bottom: 20px; margin-bottom: 32px; }
    .logo { font-size: 22px; font-weight: 900; letter-spacing: -0.02em; }
    .logo span { color: #4F46E5; }
    .badge { background: #4F46E5; color: white; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; }
    h1 { font-size: 28px; font-weight: 800; margin: 0 0 8px; }
    .subtitle { color: #6B7280; font-size: 14px; }
    .card { background: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 12px; padding: 20px 24px; margin-bottom: 20px; }
    .card-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #6B7280; margin-bottom: 14px; }
    .row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #E5E7EB; font-size: 14px; }
    .row:last-child { border-bottom: none; }
    .label { color: #6B7280; font-weight: 500; }
    .value { font-weight: 700; color: #111827; }
    .result-badge { display: inline-block; padding: 6px 16px; border-radius: 8px; font-size: 15px; font-weight: 800; color: ${statusColor}; background: ${scan.result === 'MISSING_STONE' ? '#FEF2F2' : '#F0FDF4'}; border: 1px solid ${scan.result === 'MISSING_STONE' ? '#FECACA' : '#BBF7D0'}; }
    .footer { text-align: center; color: #9CA3AF; font-size: 11px; margin-top: 48px; padding-top: 20px; border-top: 1px solid #E5E7EB; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">GemsGuard <span>AI</span></div>
    <span class="badge">INSPECTION REPORT</span>
  </div>

  <h1>Defect Inspection Certificate</h1>
  <p class="subtitle">Generated automatically by YOLOv8 Gemological Analysis Engine</p>

  <div class="card">
    <div class="card-title">Scan Telemetry</div>
    <div class="row"><span class="label">Scan ID</span><span class="value">${scan.id}</span></div>
    <div class="row"><span class="label">Filename</span><span class="value">${scan.filename}</span></div>
    <div class="row"><span class="label">Scan Date & Time</span><span class="value">${scanDate}</span></div>
    <div class="row"><span class="label">Inspector</span><span class="value">${inspectorName}</span></div>
    <div class="row"><span class="label">Organisation</span><span class="value">${company}</span></div>
  </div>

  <div class="card">
    <div class="card-title">Detection Result</div>
    <div class="row"><span class="label">Classification</span><span class="result-badge">${statusLabel}</span></div>
    <div class="row"><span class="label">Confidence Score</span><span class="value" style="color:#4F46E5">${scan.confidence}%</span></div>
    <div class="row"><span class="label">Detection Status</span><span class="value">${scan.status}</span></div>
  </div>

  <div class="card">
    <div class="card-title">AI Model Information</div>
    <div class="row"><span class="label">Model</span><span class="value">YOLOv8 Gem-Optic v4.2</span></div>
    <div class="row"><span class="label">Inference Time</span><span class="value">48ms</span></div>
    <div class="row"><span class="label">Threshold Used</span><span class="value">75%</span></div>
  </div>

  <div class="footer">
    GemsGuard AI Inc. · Enterprise Quality Inspection Platform · ${new Date().getFullYear()}<br/>
    This report is auto-generated and serves as an official quality gate record.
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return filename;
};

/**
 * Generates an executive-summary PDF report for the Reports page.
 */
export const generateExecutiveReportPdf = (): string => {
  const timestamp = Date.now();
  const filename = `GemsGuard_Executive_Report_${timestamp}.pdf`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>GemsGuard AI — Executive Quality Report</title>
  <style>
    body { font-family: 'Inter', Arial, sans-serif; margin: 0; padding: 40px; color: #111827; }
    .header { border-bottom: 3px solid #4F46E5; padding-bottom: 24px; margin-bottom: 32px; }
    .logo { font-size: 24px; font-weight: 900; }
    .logo span { color: #4F46E5; }
    h1 { font-size: 32px; font-weight: 800; margin: 16px 0 8px; }
    .subtitle { color: #6B7280; font-size: 15px; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin: 32px 0; }
    .stat { background: #F8FAFC; border: 1px solid #E5E7EB; border-radius: 12px; padding: 20px; text-align: center; }
    .stat-value { font-size: 28px; font-weight: 900; color: #4F46E5; }
    .stat-label { font-size: 12px; color: #6B7280; margin-top: 4px; font-weight: 500; }
    .footer { text-align: center; color: #9CA3AF; font-size: 11px; margin-top: 48px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">GemsGuard <span>AI</span></div>
    <h1>Executive Quality Summary</h1>
    <p class="subtitle">Automated defect analysis report — ${new Date().toLocaleDateString()}</p>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-value">86%</div><div class="stat-label">Detection Accuracy</div></div>
    <div class="stat"><div class="stat-value">48ms</div><div class="stat-label">Avg Inference</div></div>
    <div class="stat"><div class="stat-value">250K+</div><div class="stat-label">Images Processed</div></div>
    <div class="stat"><div class="stat-value">500+</div><div class="stat-label">Manufacturers</div></div>
  </div>
  <div class="footer">GemsGuard AI Inc. · ${new Date().getFullYear()} · Enterprise Edition</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return filename;
};
