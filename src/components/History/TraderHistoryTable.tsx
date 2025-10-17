import { FC, useState, useMemo, useRef, useEffect } from 'react';
import { HistoryAccount } from '@/lib/HistoryAccount';
import { formatNumber, formatDate } from '@/utils/formatters';
import { Side, EventTypes } from '@/lib/types';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface CustomDropdownProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

const CustomDropdown: FC<CustomDropdownProps> = ({ label, value, options, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const selectedOption = options.find(option => option.value === value);

  return (
    <div className="flex items-center gap-2 relative" ref={dropdownRef}>
      <span className="text-xs text-gray-400">{label}:</span>
      <div className="relative">
        <button
          type="button"
          className="flex items-center justify-between w-full bg-[#1C2630] text-white text-xs px-3 py-1.5 rounded-md border border-[#232D38] hover:border-[#3D4A59] transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span>{selectedOption?.label || value}</span>
          <ChevronDownIcon className={`w-3 h-3 ml-1.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        
        {isOpen && (
          <div className="absolute z-[9999] mt-1 w-full bg-[#1C2630] border border-[#232D38] rounded-md shadow-lg max-h-60 overflow-auto">
            {options.map((option) => (
              <div
                key={option.value}
                className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-[#232D38] transition-colors ${
                  option.value === value ? 'bg-[#232D38] text-white' : 'text-gray-200'
                }`}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                {option.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface TraderHistoryTableProps {
  history: HistoryAccount[];
  isLoading: boolean;
}

const TraderHistoryTable: FC<TraderHistoryTableProps> = ({ history, isLoading }) => {
  const [filters, setFilters] = useState({
    type: 'all',
    period: '30d',
    token: 'all'
  });
  
  // Add pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Get unique tokens for filter dropdown using useMemo
  const uniqueTokens = useMemo(() => {
    return Array.from(new Set(history.map(item => item.token)));
  }, [history]);

  // Get all event types from the EventTypes enum
  const eventTypeOptions = useMemo(() => {
    const allEventTypes = Object.values(EventTypes).filter(value => typeof value === 'string');
    return [
      { value: 'all', label: 'All' },
      ...allEventTypes.map(type => ({ value: type, label: type }))
    ];
  }, []);

  // Period options
  const periodOptions = [
    { value: 'all', label: 'All Time' },
    { value: '24h', label: '24h' },
    { value: '7d', label: '7d' },
    { value: '30d', label: '30d' },
    { value: '90d', label: '90d' }
  ];

  // Token options
  const tokenOptions = useMemo(() => {
    return [
      { value: 'all', label: 'All' },
      ...uniqueTokens.map(token => ({ value: token, label: token }))
    ];
  }, [uniqueTokens]);

  // Filter history with useMemo to avoid unnecessary recalculations
  const filteredHistory = useMemo(() => {
    return history.filter(item => {
      // Filter by type
      if (filters.type !== 'all' && filters.type !== item.eventType) {
        return false;
      }

      // Filter by token
      if (filters.token !== 'all' && item.token !== filters.token) {
        return false;
      }

      // Filter by period
      if (filters.period !== 'all') {
        const now = new Date();
        const itemDate = new Date(item.timestamp);
        const diffDays = Math.floor((now.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24));
        
        switch (filters.period) {
          case '24h': return diffDays < 1;
          case '7d': return diffDays < 7;
          case '30d': return diffDays < 30;
          case '90d': return diffDays < 90;
          default: return true;
        }
      }

      return true;
    });
  }, [history, filters]);

  // Paginate the filtered history
  const paginatedHistory = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredHistory.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredHistory, currentPage]);

  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      {/* Filters - Fixed */}
      <div className="flex-none flex items-center gap-4 p-4 bg-[#131920] border-b border-[#18232d]">
        <CustomDropdown
          label="Type"
          value={filters.type}
          options={eventTypeOptions}
          onChange={(value) => setFilters({ ...filters, type: value })}
        />
        
        <CustomDropdown
          label="Period"
          value={filters.period}
          options={periodOptions}
          onChange={(value) => setFilters({ ...filters, period: value })}
        />
        
        <CustomDropdown
          label="Token"
          value={filters.token}
          options={tokenOptions}
          onChange={(value) => setFilters({ ...filters, token: value })}
        />
      </div>
      
      {/* Table Container with Horizontal Scroll */}
      <div className="flex-1 min-h-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-full min-h-[200px]">
            <span className="text-sm text-gray-400">Loading history...</span>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="flex items-center justify-center h-full min-h-[200px]">
            <span className="text-sm text-gray-400">No history found</span>
          </div>
        ) : (
          <div className="relative w-full h-full flex flex-col">
            {/* Table Wrapper with Horizontal Scroll */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="sticky top-0 text-xs text-gray-400 uppercase bg-[#131920] z-10">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Token</th>
                    <th className="px-4 py-3">Side</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">PnL</th>
                    <th className="px-4 py-3">Leverage</th>
                    <th className="px-4 py-3">Tx</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#18232d]">
                  {paginatedHistory.map((item) => (
                    <tr key={item.txId} className="bg-[#0F1318] hover:bg-[#131920] text-xs">
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatDate(new Date(item.timestamp))}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium
                          ${getEventTypeColor(item.eventType)}`}>
                          {item.eventType}
                        </span>
                      </td>
                      <td className="px-4 py-3">{item.token}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium
                          ${item.side === Side.Long ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                          {item.side === Side.Long ? 'LONG' : 'SHORT'}
                        </span>
                      </td>
                      <td className="px-4 py-3">${formatNumber(item.getSizeUsd())}</td>
                      <td className="px-4 py-3">${formatNumber(item.getPrice())}</td>
                      <td className="px-4 py-3">
                        {item.eventType === EventTypes.Close ? (
                          <span className={item.getPnlUsd() >= 0 ? 'text-green-400' : 'text-red-400'}>
                            ${formatNumber(Math.abs(item.getPnlUsd()))}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="px-4 py-3">{(item.sizeUsd / item.collateralUsd).toFixed(2)}x</td>
                      <td className="px-4 py-3">
                        <a 
                          href={`https://solscan.io/tx/${item.txId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:underline"
                        >
                          View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination - Full Width, Outside Scroll */}
            <div className="sticky bottom-0 flex-none min-w-full bg-[#131920] border-t border-[#18232d]">
              <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                {/* Entry Info - Stacks on Mobile */}
                <div className="text-xs text-gray-400 text-center sm:text-left">
                  <span>
                    {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredHistory.length)} of {filteredHistory.length}
                  </span>
                </div>
                
                {/* Page Navigation - Centered on Mobile */}
                <div className="flex items-center justify-center sm:justify-end gap-1">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1 rounded-md hover:bg-[#232D38] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeftIcon className="w-4 h-4 text-gray-400" />
                  </button>
                  
                  {/* Hide page numbers on very small screens */}
                  <div className="hidden xs:flex items-center">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => {
                        return page === 1 || 
                               page === totalPages || 
                               Math.abs(page - currentPage) <= 1;
                      })
                      .map((page, index, array) => {
                        if (index > 0 && page - array[index - 1] > 1) {
                          return (
                            <span key={`ellipsis-${page}`} className="px-2 text-gray-400">
                              ...
                            </span>
                          );
                        }
                        
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`min-w-[2rem] px-2 py-1 rounded-md text-xs font-medium
                              ${currentPage === page 
                                ? 'bg-orange-500/20 text-orange-400' 
                                : 'text-gray-400 hover:bg-[#232D38]'
                              }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                  </div>

                  {/* Show current page on very small screens */}
                  <span className="xs:hidden px-2 py-1 text-xs text-gray-400">
                    Page {currentPage} of {totalPages}
                  </span>
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-1 rounded-md hover:bg-[#232D38] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper function to get color based on event type
function getEventTypeColor(eventType: string): string {
  switch (eventType) {
    case EventTypes.Open:
      return 'bg-blue-500/20 text-blue-400';
    case EventTypes.Close:
      return 'bg-orange-500/20 text-orange-400';
    case EventTypes.TakeProfit:
      return 'bg-purple-500/20 text-purple-400';
    case EventTypes.StopLoss:
      return 'bg-pink-500/20 text-pink-400';
    default:
      return 'bg-gray-500/20 text-gray-400';
  }
}

export default TraderHistoryTable;