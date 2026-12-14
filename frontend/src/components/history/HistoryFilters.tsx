import React from 'react';
import {
  Card,
  CardContent,
  Box,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Chip,
} from '@mui/material';
import { Search, FilterX, SlidersHorizontal } from 'lucide-react';

export interface HistoryFilterState {
  searchQuery: string;
  defectClass: string;
  status: string;
  dateRange: string;
}

interface HistoryFiltersProps {
  filters: HistoryFilterState;
  onFilterChange: (key: keyof HistoryFilterState, value: string) => void;
  onResetFilters: () => void;
  totalCount: number;
  filteredCount: number;
}

export const HistoryFilters: React.FC<HistoryFiltersProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  totalCount,
  filteredCount,
}) => {
  const isFiltered =
    filters.searchQuery !== '' ||
    filters.defectClass !== 'all' ||
    filters.status !== 'all' ||
    filters.dateRange !== 'all';

  return (
    <Card
      sx={{
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        boxShadow: '0px 1px 3px 0px rgba(15, 23, 42, 0.05)',
        mb: 3,
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr 1fr auto' },
            gap: 2,
            alignItems: 'center',
          }}
        >
          {/* 1. Global Search Bar */}
          <TextField
            placeholder="Search by SKU, Inspection ID, Inspector, Item..."
            variant="outlined"
            size="small"
            value={filters.searchQuery}
            onChange={(e) => onFilterChange('searchQuery', e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} style={{ color: '#94A3B8' }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          {/* 2. Defect Class Filter */}
          <FormControl size="small" fullWidth>
            <InputLabel id="defect-class-label">Defect Category</InputLabel>
            <Select
              labelId="defect-class-label"
              value={filters.defectClass}
              label="Defect Category"
              onChange={(e) => onFilterChange('defectClass', e.target.value)}
            >
              <MenuItem value="all">All Categories</MenuItem>
              <MenuItem value="missing_stone">Missing Stone</MenuItem>
              <MenuItem value="prong_defect">Prong Deformed</MenuItem>
              <MenuItem value="scratch">Surface Scratch</MenuItem>
              <MenuItem value="crack">Structural Crack</MenuItem>
              <MenuItem value="passed">None (Passed)</MenuItem>
            </Select>
          </FormControl>

          {/* 3. Status Filter */}
          <FormControl size="small" fullWidth>
            <InputLabel id="status-label">Status</InputLabel>
            <Select
              labelId="status-label"
              value={filters.status}
              label="Status"
              onChange={(e) => onFilterChange('status', e.target.value)}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="FLAGGED">FLAGGED</MenuItem>
              <MenuItem value="REVIEW_NEEDED">REVIEW NEEDED</MenuItem>
              <MenuItem value="PASSED">PASSED</MenuItem>
            </Select>
          </FormControl>

          {/* 4. Date Range Filter */}
          <FormControl size="small" fullWidth>
            <InputLabel id="date-range-label">Time Period</InputLabel>
            <Select
              labelId="date-range-label"
              value={filters.dateRange}
              label="Time Period"
              onChange={(e) => onFilterChange('dateRange', e.target.value)}
            >
              <MenuItem value="all">All Time</MenuItem>
              <MenuItem value="today">Today</MenuItem>
              <MenuItem value="7d">Last 7 Days</MenuItem>
              <MenuItem value="30d">Last 30 Days</MenuItem>
            </Select>
          </FormControl>

          {/* 5. Reset Filters Button */}
          {isFiltered && (
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              startIcon={<FilterX size={16} />}
              onClick={onResetFilters}
              sx={{ height: 40, borderRadius: 2, fontSize: '0.75rem', fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              Clear Filters
            </Button>
          )}
        </Box>

        {/* Results Counter Badge */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2, pt: 1.5, borderTop: '1px solid #F1F5F9' }}>
          <Chip
            icon={<SlidersHorizontal size={12} />}
            label={`Showing ${filteredCount} of ${totalCount} Audit Records`}
            size="small"
            sx={{ fontWeight: 600, fontSize: '0.75rem', backgroundColor: 'neutral.100' }}
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default HistoryFilters;
