import { strToU8, zipSync } from 'fflate';

interface InspectionSummary {
  id: string;
  userId: string;
  filename: string;
  result: string;
  count: number;
  confidence: number;
  status: string;
  createdAt: string;
}

// The history page supplies either a single record or its permission-scoped list.
function table(scans: InspectionSummary[]) {
  return [
    ['Inspection ID', 'Inspector ID', 'Inspection', 'Result', 'Missing stones', 'Confidence', 'Status', 'Timestamp'],
    ...scans.map(s => [
      s.id, s.userId, s.filename, s.result, String(s.count),
      s.count ? s.confidence + '%' : '', s.status, s.createdAt,
    ]),
  ];
}

function download(blob: Blob, filename: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
  return filename;
}

export function exportCsvReport(scans: InspectionSummary[], filename = 'GemsGuard_Inspections_' + Date.now() + '.csv') {
  const csv = table(scans).map(row => row.map(value => {
    const safe = /^[=+@\-\t\r]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  return download(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'}), filename);
}

function escapeXml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function exportExcelReport(scans: InspectionSummary[], filename = 'GemsGuard_Inspections_' + Date.now() + '.xlsx') {
  // A single-sheet Office Open XML workbook. Inline strings preserve IDs and avoid formulas.
  const rows = table(scans).map(row =>
    '<row>' + row.map(value => '<c t="inlineStr"><is><t>' + escapeXml(value) + '</t></is></c>').join('') + '</row>'
  ).join('');
  const sheetNs = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const relNs = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const rel = (type: string, target: string) => strToU8(`
    <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Id="rId1" Type="${relNs}/${type}" Target="${target}"/>
    </Relationships>`);
  const archive = zipSync({
    '[Content_Types].xml': strToU8(`
      <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
        <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
        <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
        <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
      </Types>`),
    '_rels/.rels': rel('officeDocument', 'xl/workbook.xml'),
    'xl/workbook.xml': strToU8(`
      <workbook xmlns="${sheetNs}" xmlns:r="${relNs}">
        <sheets><sheet name="Inspections" sheetId="1" r:id="rId1"/></sheets>
      </workbook>`),
    'xl/_rels/workbook.xml.rels': rel('worksheet', 'worksheets/sheet1.xml'),
    'xl/worksheets/sheet1.xml': strToU8(`
      <worksheet xmlns="${sheetNs}">
        <cols><col min="1" max="8" width="27" customWidth="1"/></cols>
        <sheetData>${rows}</sheetData>
      </worksheet>`),
  });
  return download(new Blob([new Uint8Array(archive)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  }), filename);
}
