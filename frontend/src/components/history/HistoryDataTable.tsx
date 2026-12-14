import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Avatar,
  Box,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Eye, ExternalLink } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { TableSkeleton } from '../common/TableSkeleton';
import { AuditRecord } from './InspectionDetailDrawer';

interface HistoryDataTableProps {
  records: AuditRecord[];
  isLoading?: boolean;
  onSelectRecord: (record: AuditRecord) => void;
}

export const HistoryDataTable: React.FC<HistoryDataTableProps> = ({
  records,
  isLoading = false,
  onSelectRecord,
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedRecords = records.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const getStatusBadge = (status: AuditRecord['status']) => {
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
      <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
        <TableContainer>
          <Table sx={{ minWidth: 700 }} aria-label="history audit table">
            <TableHead sx={{ backgroundColor: 'neutral.100' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Timestamp</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Inspection ID</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Item & SKU</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Defect Category</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Confidence</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Inspector</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableSkeleton rows={rowsPerPage} cols={8} />
              ) : paginatedRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    No audit records match your search filter criteria.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRecords.map((row) => (
                  <TableRow
                    key={row.id}
                    hover
                    onClick={() => onSelectRecord(row)}
                    sx={{ cursor: 'pointer', '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                        {row.timestamp}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem', color: 'primary.main' }}>
                        {row.id}
                      </Typography>
                    </TableCell>

                    <TableCell>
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

                    <TableCell align="right">
                      <Tooltip title="View Record Details">
                        <IconButton size="small" onClick={(e) => { e.stopPropagation(); onSelectRecord(row); }}>
                          <Eye size={16} />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={records.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ borderTop: '1px solid #E2E8F0' }}
        />
      </CardContent>
    </Card>
  );
};

export default HistoryDataTable;
