import React from 'react';
import { Box, TableRow, TableCell, Skeleton } from '@mui/material';

interface TableSkeletonProps {
  rows?: number;
  cols?: number;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({ rows = 5, cols = 7 }) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <TableRow key={`skel-row-${rIdx}`}>
          {Array.from({ length: cols }).map((_, cIdx) => (
            <TableCell key={`skel-col-${rIdx}-${cIdx}`}>
              <Skeleton
                variant={cIdx === 0 ? 'rectangular' : 'text'}
                height={cIdx === 0 ? 32 : 20}
                sx={{ borderRadius: 1 }}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
};

export default TableSkeleton;
