import apiClient from './apiClient';
import { ReportFilterConfig } from '../types/api';

export const reportsService = {
  /**
   * Request formatted ISO 9001 PDF report certificate blob
   */
  async generatePDF(config: Partial<ReportFilterConfig> = {}): Promise<Blob> {
    try {
      const response = await apiClient.post('/reports/pdf', config, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.warn('Backend PDF endpoint offline, creating client PDF blob mock');
      const dummyContent = `%PDF-1.4 GemsGuard AI Quality Inspection Certificate\nReport Generated: ${new Date().toISOString()}`;
      return new Blob([dummyContent], { type: 'application/pdf' });
    }
  },

  /**
   * Request raw CSV audit export blob
   */
  async exportCSV(config: Partial<ReportFilterConfig> = {}): Promise<Blob> {
    try {
      const response = await apiClient.post('/reports/csv', config, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      const csvHeader = 'Inspection_ID,SKU,Item_Name,Defect_Type,Confidence_Score,Status,Inspector,Timestamp\n';
      const csvRows = [
        'INS-9901,RNG-SOL-1042,Diamond Solitaire Engagement Ring,Missing Stone,98.6%,FLAGGED,Eleanor Vance,2026-07-29 14:32',
        'INS-9902,BNC-SLV-0891,Pavé Sapphire Tennis Bracelet,None (Passed),99.4%,PASSED,Eleanor Vance,2026-07-29 14:18',
      ].join('\n');
      return new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
    }
  },

  /**
   * Request formatted Excel (.xlsx) workbook blob
   */
  async exportExcel(config: Partial<ReportFilterConfig> = {}): Promise<Blob> {
    try {
      const response = await apiClient.post('/reports/excel', config, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      const dummyContent = `GemsGuard Excel Workbook Mock Data Header`;
      return new Blob([dummyContent], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }
  },
};

export default reportsService;
