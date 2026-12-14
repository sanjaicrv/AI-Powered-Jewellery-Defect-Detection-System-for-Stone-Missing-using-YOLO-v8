import React, { useState, useMemo } from 'react';
import { Search, Filter, Download, ArrowUpDown, Trash2, History, ChevronLeft, ChevronRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useDetection } from '../../context/DetectionContext';
import { DefectType, DetectionItem } from '../../types';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

export const DetectionHistoryTable: React.FC = () => {
  const { history, clearHistory } = useDetection();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortField, setSortField] = useState<'timestamp' | 'confidence'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter & Search Logic
  const filteredItems = useMemo(() => {
    return history
      .filter((item) => {
        const matchesSearch =
          item.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.inspectionArea && item.inspectionArea.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesType =
          filterType === 'all' || item.defectType === filterType;

        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (sortField === 'confidence') {
          return sortOrder === 'desc' ? b.confidence - a.confidence : a.confidence - b.confidence;
        }
        // Timestamp string sort fallback
        return sortOrder === 'desc'
          ? b.timestamp.localeCompare(a.timestamp)
          : a.timestamp.localeCompare(b.timestamp);
      });
  }, [history, searchTerm, filterType, sortField, sortOrder]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(start, start + itemsPerPage);
  }, [filteredItems, currentPage]);

  const toggleSort = (field: 'timestamp' | 'confidence') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // CSV Export Handler
  const exportCSV = () => {
    if (history.length === 0) return;

    const headers = ['ID', 'Timestamp', 'Defect Class', 'Confidence %', 'Status', 'Severity', 'Inspection Area', 'Bounding Box'];
    const rows = history.map((item) => [
      item.id,
      item.timestamp,
      `"${item.className}"`,
      (item.confidence * 100).toFixed(2),
      item.status,
      item.severity,
      `"${item.inspectionArea || 'Center Mount'}"`,
      `"[${item.bbox.x},${item.bbox.y},${item.bbox.width},${item.bbox.height}]"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Jewellery_Defect_Log_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="glass-panel rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6">
      {/* Table Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-slate-100 uppercase tracking-wider font-mono flex items-center gap-2">
            <History className="w-4 h-4 text-amber-400" /> INSPECTION AUDIT HISTORY
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time telemetry log of flagged defects and continuous scan results.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={exportCSV}
            leftIcon={<Download className="w-4 h-4 text-emerald-400" />}
          >
            Export CSV
          </Button>
          {history.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearHistory}
              leftIcon={<Trash2 className="w-4 h-4 text-red-400" />}
              className="text-slate-400 hover:text-red-400"
            >
              Clear Log
            </Button>
          )}
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search Input */}
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by defect name or inspection area..."
            className="w-full glass-input pl-10 pr-4 py-2 rounded-xl text-sm placeholder:text-slate-500"
          />
        </div>

        {/* Filter Dropdown */}
        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full glass-input pl-10 pr-4 py-2 rounded-xl text-sm text-slate-200 appearance-none bg-slate-900"
          >
            <option value="all">All Defect Classes</option>
            <option value="missing_stone">Missing Stones</option>
            <option value="prong_defect">Prong Defects</option>
            <option value="scratch">Micro Scratches</option>
            <option value="discoloration">Discolorations</option>
          </select>
        </div>
      </div>

      {/* Table Surface */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-900/90 text-slate-300 uppercase tracking-wider border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">
                <button
                  onClick={() => toggleSort('timestamp')}
                  className="flex items-center gap-1 hover:text-amber-400"
                >
                  Time <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-4">Defect Class</th>
              <th className="py-3 px-4">
                <button
                  onClick={() => toggleSort('confidence')}
                  className="flex items-center gap-1 hover:text-amber-400"
                >
                  Confidence <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Inspection Location</th>
              <th className="py-3 px-4 text-right">Bounding Box</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
            {paginatedItems.length > 0 ? (
              paginatedItems.map((item) => {
                const isHigh = item.severity === 'HIGH';
                return (
                  <tr key={item.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3 px-4 text-slate-300 font-bold">{item.timestamp}</td>
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-2 font-semibold text-slate-100">
                        {isHigh ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                        {item.className}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-amber-400 font-bold">
                        {(item.confidence * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={isHigh ? 'red' : 'amber'} size="sm">
                        {item.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {item.inspectionArea || 'Center Prong Mount'}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400 font-mono text-[11px]">
                      [{Math.round(item.bbox.x)}, {Math.round(item.bbox.y)}, {Math.round(item.bbox.width)}, {Math.round(item.bbox.height)}]
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No inspection logs match your search or filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Table Pagination Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400 pt-2">
        <span>
          Showing {paginatedItems.length} of {filteredItems.length} log records
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Prev
          </Button>
          <span className="px-3 py-1 bg-slate-900 rounded-lg border border-slate-800 text-slate-200">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};
