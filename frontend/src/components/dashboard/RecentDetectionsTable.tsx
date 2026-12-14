import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import { Eye, ShieldAlert, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

interface InspectionRecord {
  id: string;
  sku: string;
  itemName: string;
  thumbnail: string;
  defectType: 'Missing Stone' | 'Prong Deformed' | 'Surface Scratch' | 'None (Passed)';
  status: 'PASSED' | 'FLAGGED' | 'REVIEW_NEEDED';
  confidence: number;
  inspector: string;
  timestamp: string;
  inspectionArea: string;
}

const MOCK_RECORDS: InspectionRecord[] = [
  {
    id: 'INS-9901',
    sku: 'RNG-SOL-1042',
    itemName: 'Diamond Solitaire Engagement Ring 18K',
    thumbnail: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=150',
    defectType: 'Missing Stone',
    status: 'FLAGGED',
    confidence: 98.6,
    inspector: 'Eleanor Vance',
    timestamp: '2 mins ago',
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
    timestamp: '14 mins ago',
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
    timestamp: '32 mins ago',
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
    timestamp: '1 hour ago',
    inspectionArea: 'Bail & Chain Loop',
  },
  {
    id: 'INS-9905',
    sku: 'EAR-RUB-3309',
    itemName: 'Ruby Stud Earrings Rose Gold',
    thumbnail: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=150',
    defectType: 'Surface Scratch',
    status: 'FLAGGED',
    confidence: 92.1,
    inspector: 'Eleanor Vance',
    timestamp: '2 hours ago',
    inspectionArea: 'Crown Surface Facet',
  },
];

export const RecentDetectionsTable: React.FC = () => {
  const [selectedRecord, setSelectedRecord] = useState<InspectionRecord | null>(null);

  const getStatusBadge = (status: InspectionRecord['status']) => {
    switch (status) {
      case 'PASSED':
        return <StatusBadge label="PASSED" type="success" dot />;
      case 'FLAGGED':
        return <StatusBadge label="DEFECT FLAGGED" type="error" dot />;
      case 'REVIEW_NEEDED':
        return <StatusBadge label="REVIEW NEEDED" type="warning" dot />;
      default:
        return <StatusBadge label={status} type="neutral" />;
    }
  };

  return (
    <Card
      sx={{
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        boxShadow: '0px 1px 3px 0px rgba(15, 23, 42, 0.05)',
      }}
    >
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
              Recent Detections & Scans
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
              Real-time audit log of inspection scans performed across workstations
            </Typography>
          </Box>
          <Chip
            label={`${MOCK_RECORDS.length} Scans Archived`}
            size="small"
            sx={{ fontWeight: 600, fontSize: '0.75rem', backgroundColor: 'neutral.100' }}
          />
        </Box>

        <TableContainer sx={{ borderRadius: 2, border: '1px solid #E2E8F0' }}>
          <Table sx={{ minWidth: 650 }} aria-label="recent detections table">
            <TableHead sx={{ backgroundColor: 'neutral.100' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Item & SKU</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Defect Classification</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Confidence %</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Inspector</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Time</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {MOCK_RECORDS.map((row) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{ '&:last-child td, &:last-child th': { border: 0 }, cursor: 'pointer' }}
                  onClick={() => setSelectedRecord(row)}
                >
                  <TableCell component="th" scope="row">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        src={row.thumbnail}
                        variant="rounded"
                        sx={{ width: 36, height: 36, borderRadius: 1.5, border: '1px solid #E2E8F0' }}
                      />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.85rem' }}>
                          {row.itemName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                          {row.sku}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        color: row.defectType.includes('Passed') ? 'success.main' : 'error.main',
                      }}
                    >
                      {row.defectType}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem' }}>
                      {row.confidence}%
                    </Typography>
                  </TableCell>

                  <TableCell>{getStatusBadge(row.status)}</TableCell>

                  <TableCell>
                    <Typography variant="body2" sx={{ fontSize: '0.8rem', color: 'text.primary' }}>
                      {row.inspector}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                      {row.timestamp}
                    </Typography>
                  </TableCell>

                  <TableCell align="right">
                    <Tooltip title="View Scan Details">
                      <IconButton size="small" onClick={() => setSelectedRecord(row)}>
                        <Eye size={16} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>

      {/* Record Details Modal */}
      <Dialog
        open={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        slotProps={{ paper: { sx: { borderRadius: 3, p: 1, maxWidth: 480, width: '100%' } } }}
      >
        {selectedRecord && (
          <>
            <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
              Inspection Log #{selectedRecord.id}
            </DialogTitle>
            <DialogContent dividers>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Avatar
                  src={selectedRecord.thumbnail}
                  variant="rounded"
                  sx={{ width: 80, height: 80, borderRadius: 2 }}
                />
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {selectedRecord.itemName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                    SKU: {selectedRecord.sku}
                  </Typography>
                  {getStatusBadge(selectedRecord.status)}
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, pt: 1 }}>
                <Box sx={{ p: 1.5, backgroundColor: 'neutral.100', borderRadius: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    Defect Classification
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {selectedRecord.defectType}
                  </Typography>
                </Box>

                <Box sx={{ p: 1.5, backgroundColor: 'neutral.100', borderRadius: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    YOLO Confidence Score
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', fontFamily: 'monospace' }}>
                    {selectedRecord.confidence}%
                  </Typography>
                </Box>

                <Box sx={{ p: 1.5, backgroundColor: 'neutral.100', borderRadius: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    Inspection Target Area
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {selectedRecord.inspectionArea}
                  </Typography>
                </Box>

                <Box sx={{ p: 1.5, backgroundColor: 'neutral.100', borderRadius: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    Quality Inspector
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {selectedRecord.inspector}
                  </Typography>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button onClick={() => setSelectedRecord(null)} color="inherit">
                Close
              </Button>
              <Button variant="contained" endIcon={<ExternalLink size={14} />}>
                Open Full Report
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Card>
  );
};

export default RecentDetectionsTable;
