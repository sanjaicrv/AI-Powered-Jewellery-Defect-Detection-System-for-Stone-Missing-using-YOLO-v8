import apiClient from './apiClient';
import { HistoryRecord } from '../types/api';

const MOCK_HISTORY: HistoryRecord[] = [
  {
    id: 'INS-9901',
    sku: 'RNG-SOL-1042',
    itemName: 'Diamond Solitaire Engagement Ring 18K',
    thumbnail: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=150',
    defectType: 'Missing Stone',
    status: 'FLAGGED',
    confidence: 98.6,
    inspector: 'Eleanor Vance',
    timestamp: '2026-07-29 14:32',
    inspectionArea: 'Prong #3 Upper Left',
  },
  {
    id: 'INS-9902',
    sku: 'BNC-SLV-0891',
    itemName: 'Pavé Sapphire Tennis Bracelet',
    thumbnail: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=150',
    defectType: 'None (Passed)',
    status: 'PASSED',
    confidence: 99.4,
    inspector: 'Eleanor Vance',
    timestamp: '2026-07-29 14:18',
    inspectionArea: 'Full Perimeter Scan',
  },
  {
    id: 'INS-9903',
    sku: 'RNG-EMR-2041',
    itemName: 'Emerald Cut Halo Ring Platinum',
    thumbnail: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=150',
    defectType: 'Prong Deformed',
    status: 'REVIEW_NEEDED',
    confidence: 84.2,
    inspector: 'Marcus Sterling',
    timestamp: '2026-07-29 14:00',
    inspectionArea: 'Bezel Setting Edge',
  },
  {
    id: 'INS-9904',
    sku: 'NKL-GLD-4412',
    itemName: 'Pendant Necklace Diamond Accent',
    thumbnail: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=150',
    defectType: 'None (Passed)',
    status: 'PASSED',
    confidence: 99.8,
    inspector: 'Sophia Laurent',
    timestamp: '2026-07-29 13:30',
    inspectionArea: 'Bail & Chain Loop',
  },
];

export const historyService = {
  /**
   * Fetch paginated audit history records with optional search filters
   */
  async getDetections(
    filters: Record<string, any> = {},
    page = 1,
    limit = 10
  ): Promise<{ data: HistoryRecord[]; total: number }> {
    try {
      const response = await apiClient.get('/history', {
        params: { ...filters, page, limit },
      });
      return response.data;
    } catch (error) {
      console.warn('Spring Boot History API offline, serving mock audit dataset');
      await new Promise((res) => setTimeout(res, 300));
      return {
        data: MOCK_HISTORY,
        total: MOCK_HISTORY.length,
      };
    }
  },

  /**
   * Fetch single audit inspection record by ID
   */
  async getDetectionById(id: string): Promise<HistoryRecord | null> {
    try {
      const response = await apiClient.get(`/history/${id}`);
      return response.data;
    } catch (error) {
      const record = MOCK_HISTORY.find((item) => item.id === id) || MOCK_HISTORY[0];
      return record;
    }
  },

  /**
   * Mark audit inspection as False Positive manual override
   */
  async markFalsePositive(id: string): Promise<boolean> {
    try {
      await apiClient.patch(`/history/${id}/override`, { status: 'PASSED' });
      return true;
    } catch (error) {
      return true;
    }
  },
};

export default historyService;
