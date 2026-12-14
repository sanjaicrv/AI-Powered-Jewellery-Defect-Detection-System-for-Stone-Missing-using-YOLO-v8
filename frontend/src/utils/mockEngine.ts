import { DetectionItem } from '../types';

let mockAngle = 0;

export const generateMockDetections = (
  canvasWidth: number = 1280,
  canvasHeight: number = 720,
  confidenceThreshold: number = 50
): DetectionItem[] => {
  mockAngle += 0.05;

  // Orbit center simulating ring / diamond position in camera center
  const centerX = canvasWidth * 0.5 + Math.cos(mockAngle) * 15;
  const centerY = canvasHeight * 0.48 + Math.sin(mockAngle) * 10;

  const mockItems: DetectionItem[] = [
    {
      id: `det_sim_missing_${Date.now()}`,
      className: 'Missing Stone (Main Solitaire)',
      defectType: 'missing_stone',
      confidence: 0.984,
      bbox: {
        x: centerX - 65,
        y: centerY - 65,
        width: 130,
        height: 130,
      },
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      status: 'FLAGGED',
      severity: 'HIGH',
      inspectionArea: 'Center Solitaire Mount',
    },
    {
      id: `det_sim_prong_${Date.now()}`,
      className: 'Deformed Prong #3',
      defectType: 'prong_defect',
      confidence: 0.912,
      bbox: {
        x: centerX + 75,
        y: centerY - 85,
        width: 55,
        height: 55,
      },
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      status: 'REVIEW_NEEDED',
      severity: 'MEDIUM',
      inspectionArea: 'Top-Right Crown Setting',
    },
  ];

  return mockItems.filter((item) => item.confidence * 100 >= confidenceThreshold);
};

export const INITIAL_MOCK_HISTORY: DetectionItem[] = [
  {
    id: 'det_hist_101',
    className: 'Missing Stone',
    defectType: 'missing_stone',
    confidence: 0.988,
    bbox: { x: 320, y: 180, width: 90, height: 90 },
    timestamp: '14:32:05',
    status: 'FLAGGED',
    severity: 'HIGH',
    inspectionArea: 'Main Crown Prong',
  },
  {
    id: 'det_hist_102',
    className: 'Surface Micro-Scratch',
    defectType: 'scratch',
    confidence: 0.942,
    bbox: { x: 500, y: 310, width: 60, height: 45 },
    timestamp: '14:28:44',
    status: 'REVIEW_NEEDED',
    severity: 'MEDIUM',
    inspectionArea: 'Inner Platinum Band',
  },
  {
    id: 'det_hist_103',
    className: 'Prong Misalignment',
    defectType: 'prong_defect',
    confidence: 0.895,
    bbox: { x: 410, y: 220, width: 40, height: 40 },
    timestamp: '14:15:10',
    status: 'REVIEW_NEEDED',
    severity: 'MEDIUM',
    inspectionArea: 'Bezel Setting East',
  },
  {
    id: 'det_hist_104',
    className: 'Missing Stone Accent',
    defectType: 'missing_stone',
    confidence: 0.976,
    bbox: { x: 290, y: 250, width: 35, height: 35 },
    timestamp: '13:58:22',
    status: 'FLAGGED',
    severity: 'HIGH',
    inspectionArea: 'Pavé Side Cluster #4',
  },
  {
    id: 'det_hist_105',
    className: 'Metal Discoloration',
    defectType: 'discoloration',
    confidence: 0.864,
    bbox: { x: 610, y: 400, width: 80, height: 50 },
    timestamp: '13:42:19',
    status: 'REVIEW_NEEDED',
    severity: 'LOW',
    inspectionArea: 'Shank Base',
  },
];
