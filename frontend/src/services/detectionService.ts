export interface DetectionRecord {
  id: string;
  userId: string;
  filename: string;
  originalImage: string;
  annotatedImage: string;
  result: 'MISSING_STONE' | 'QUALITY_PASSED';
  confidence: number;
  status: 'COMPLETED' | 'FLAGGED';
  createdAt: string;
}

export interface UserDashboardStats {
  totalScans: number;
  missingStones: number;
  averageConfidence: number;
  reportsGenerated: number;
}

const DETECTIONS_STORAGE_KEY = 'gemsguard_detections_db';

// Initial pre-seeded detections for Alexander Vance (user_alexander)
const INITIAL_DEMO_DETECTIONS: DetectionRecord[] = [
  {
    id: 'det-001',
    userId: 'user_alexander',
    filename: 'solitaire_ring_01.jpg',
    originalImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80',
    annotatedImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=400&q=80',
    result: 'MISSING_STONE',
    confidence: 89.7,
    status: 'FLAGGED',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'det-002',
    userId: 'user_alexander',
    filename: 'wedding_band_02.jpg',
    originalImage: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=400&q=80',
    annotatedImage: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=400&q=80',
    result: 'QUALITY_PASSED',
    confidence: 94.2,
    status: 'COMPLETED',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
];

const loadAllDetections = (): DetectionRecord[] => {
  try {
    const raw = localStorage.getItem(DETECTIONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DETECTIONS_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DETECTIONS));
      return INITIAL_DEMO_DETECTIONS;
    }
    return JSON.parse(raw);
  } catch (err) {
    return INITIAL_DEMO_DETECTIONS;
  }
};

const saveAllDetections = (detections: DetectionRecord[]) => {
  localStorage.setItem(DETECTIONS_STORAGE_KEY, JSON.stringify(detections));
};

export const detectionService = {
  /**
   * Returns ONLY detections belonging to the specified userId.
   */
  getUserDetections(userId: string): DetectionRecord[] {
    const all = loadAllDetections();
    return all.filter((d) => d.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  /**
   * Computes dynamic real-time dashboard statistics calculated strictly from the user's detections.
   */
  getUserStats(userId: string): UserDashboardStats {
    const userDetections = this.getUserDetections(userId);

    if (userDetections.length === 0) {
      return {
        totalScans: 0,
        missingStones: 0,
        averageConfidence: 0,
        reportsGenerated: 0,
      };
    }

    const totalScans = userDetections.length;
    const missingStones = userDetections.filter((d) => d.result === 'MISSING_STONE').length;
    const sumConfidence = userDetections.reduce((acc, curr) => acc + curr.confidence, 0);
    const averageConfidence = Number((sumConfidence / totalScans).toFixed(1));
    const reportsGenerated = totalScans;

    return {
      totalScans,
      missingStones,
      averageConfidence,
      reportsGenerated,
    };
  },

  /**
   * Saves a new detection scan belonging strictly to the currently logged in userId.
   */
  saveDetection(userId: string, data: Omit<DetectionRecord, 'id' | 'userId' | 'createdAt'>): DetectionRecord {
    const all = loadAllDetections();
    const newRecord: DetectionRecord = {
      id: `det-${Date.now()}`,
      userId,
      ...data,
      createdAt: new Date().toISOString(),
    };

    all.push(newRecord);
    saveAllDetections(all);
    return newRecord;
  },

  /**
   * Deletes a single detection record belonging to the given userId.
   * Returns true if a record was found and deleted, false otherwise.
   */
  deleteDetection(userId: string, detectionId: string): boolean {
    const all = loadAllDetections();
    const idx = all.findIndex((d) => d.id === detectionId && d.userId === userId);
    if (idx === -1) return false;
    all.splice(idx, 1);
    saveAllDetections(all);
    return true;
  },

  /**
   * Live frame prediction helper for webcam stream.
   */
  async predictLiveFrame(_base64Image: string, confidenceThreshold: number = 75) {
    return Promise.resolve({
      processing_time_ms: 48,
      predictions: [
        {
          class_name: 'Missing Stone',
          confidence: Math.max(confidenceThreshold, 89.4),
          box: [120, 80, 240, 200] as [number, number, number, number],
        },
      ],
    });
  },
};

export default detectionService;
