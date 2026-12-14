import React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  Avatar,
  Chip,
  Button,
  Paper,
} from '@mui/material';
import { X, ExternalLink, Download, Flag, CheckCircle2, ShieldAlert, Award, FileText } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export interface AuditRecord {
  id: string;
  sku: string;
  itemName: string;
  thumbnail: string;
  defectType: string;
  status: 'PASSED' | 'FLAGGED' | 'REVIEW_NEEDED';
  confidence: number;
  inspector: string;
  timestamp: string;
  inspectionArea: string;
  resolution?: string;
}

interface InspectionDetailDrawerProps {
  record: AuditRecord | null;
  open: boolean;
  onClose: () => void;
  onDownloadCertificate?: () => void;
}

export const InspectionDetailDrawer: React.FC<InspectionDetailDrawerProps> = ({
  record,
  open,
  onClose,
  onDownloadCertificate,
}) => {
  if (!record) return null;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100%', sm: 460 },
            p: 0,
            backgroundColor: 'background.paper',
          },
        },
      }}
    >
      {/* Header */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', fontSize: '1.1rem' }}>
            Inspection Log #{record.id}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Archived Audit Record Metadata
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <X size={20} />
        </IconButton>
      </Box>

      {/* Content Body */}
      <Box sx={{ p: 3, overflowY: 'auto', flexGrow: 1 }}>
        {/* Macrograph Image Preview with Defect Bounding Highlights */}
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: 220,
            borderRadius: 2.5,
            overflow: 'hidden',
            backgroundColor: '#0F172A',
            mb: 3,
            border: '1px solid #E2E8F0',
          }}
        >
          <Box
            component="img"
            src={record.thumbnail}
            alt={record.itemName}
            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />

          <Chip
            label={record.status}
            size="small"
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              fontWeight: 800,
              fontSize: '0.65rem',
              backgroundColor: record.status === 'PASSED' ? '#10B981' : '#EF4444',
              color: '#FFFFFF',
            }}
          />
        </Box>

        {/* Item Information */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1rem', mb: 0.5 }}>
            {record.itemName}
          </Typography>
          <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'primary.main', fontWeight: 700, display: 'block', mb: 1.5 }}>
            SKU: {record.sku}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <StatusBadge
              label={record.status === 'PASSED' ? 'PASSED' : 'FLAGGED'}
              type={record.status === 'PASSED' ? 'success' : 'error'}
            />
            <Chip
              label={`YOLO ${record.confidence}%`}
              size="small"
              sx={{ fontWeight: 700, fontSize: '0.7rem', backgroundColor: 'rgba(79, 70, 229, 0.08)', color: 'primary.main' }}
            />
          </Box>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        {/* Metadata Details Grid */}
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1.5 }}>
          Inspection Audit Parameters
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, backgroundColor: 'neutral.100' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Defect Category
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', mt: 0.2 }}>
              {record.defectType}
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, backgroundColor: 'neutral.100' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Target Inspection Area
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.2 }}>
              {record.inspectionArea}
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, backgroundColor: 'neutral.100' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Quality Inspector
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.2 }}>
              {record.inspector}
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, backgroundColor: 'neutral.100' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Timestamp
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.2 }}>
              {record.timestamp}
            </Typography>
          </Paper>
        </Box>

        <Divider sx={{ my: 2.5 }} />

        {/* Certificate Sign-off Badge */}
        <Box sx={{ p: 2, borderRadius: 2.5, backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
          <Award size={24} style={{ color: '#4F46E5' }} />
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary', display: 'block' }}>
              ISO 9001:2026 Verified Entry
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
              Digitally sealed by GemsGuard Inspection Terminal #01
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Footer Action Bar */}
      <Box sx={{ p: 2.5, borderTop: '1px solid #E2E8F0', display: 'flex', gap: 1.5, backgroundColor: 'neutral.100' }}>
        <Button
          variant="contained"
          fullWidth
          startIcon={<Download size={16} />}
          onClick={onDownloadCertificate}
          sx={{ borderRadius: 2, fontWeight: 700, py: 1 }}
        >
          Download PDF Certificate
        </Button>
      </Box>
    </Drawer>
  );
};

export default InspectionDetailDrawer;
