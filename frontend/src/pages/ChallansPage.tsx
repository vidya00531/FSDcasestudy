import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { SalesChallan, ChallanStatus } from '../types';
import { Badge } from '../components/common/Badge';
import { Pagination } from '../components/common/Pagination';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { FileSpreadsheet, Search, Plus, Eye, CheckCircle2, XCircle } from 'lucide-react';

export const ChallansPage: React.FC = () => {
  const [challans, setChallans] = useState<SalesChallan[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { showToast } = useToast();
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchChallans(1);
  }, [search, statusFilter]);

  const fetchChallans = async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get('/challans', {
        params: {
          page,
          limit: 10,
          search: search || undefined,
          status: statusFilter || undefined,
        },
      });
      setChallans(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      showToast('Failed to load sales challans', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">Sales Challans Module</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Manage sales dispatch challans, snapshot product prices, draft orders, and atomic stock confirmation.
          </p>
        </div>

        {hasRole('ADMIN', 'SALES') && (
          <button
            onClick={() => navigate('/challans/create')}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Sales Challan</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by challan #, customer, author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900/80 rounded-xl border border-slate-800 overflow-x-auto w-full md:w-auto">
          {['', 'DRAFT', 'CONFIRMED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {st === '' ? 'ALL STATUSES' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Challans List Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Fetching sales challans..." />
        ) : challans.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-6">Challan Number</th>
                    <th className="py-3.5 px-6">Customer & Business</th>
                    <th className="py-3.5 px-6 text-center">Total Quantity</th>
                    <th className="py-3.5 px-6 text-right">Total Amount</th>
                    <th className="py-3.5 px-6 text-center">Status</th>
                    <th className="py-3.5 px-6">Created By</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {challans.map((ch) => (
                    <tr
                      key={ch.id}
                      onClick={() => navigate(`/challans/${ch.id}`)}
                      className="hover:bg-slate-900/40 cursor-pointer transition-colors"
                    >
                      <td className="py-4 px-6 font-mono font-bold text-indigo-300">{ch.challanNumber}</td>
                      <td className="py-4 px-6">
                        <div className="font-semibold text-white">
                          {ch.customer?.businessName || ch.customer?.customerName}
                        </div>
                        <div className="text-xs text-slate-400">{ch.customer?.mobileNumber}</div>
                      </td>
                      <td className="py-4 px-6 text-center font-semibold">{ch.totalQuantity} items</td>
                      <td className="py-4 px-6 text-right font-bold text-white">₹{ch.totalAmount.toLocaleString()}</td>
                      <td className="py-4 px-6 text-center">
                        <Badge type="challan" value={ch.status} />
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-400">
                        <div>{ch.creator?.name}</div>
                        <div className="text-[10px] text-slate-500">{new Date(ch.createdAt).toLocaleDateString()}</div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/challans/${ch.id}`);
                          }}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(page) => fetchChallans(page)} />
          </>
        ) : (
          <EmptyState
            title="No Sales Challans Found"
            description="No sales challan records match your search or filter."
            actionLabel="Create Sales Challan"
            onAction={() => navigate('/challans/create')}
            icon={FileSpreadsheet}
          />
        )}
      </div>
    </div>
  );
};
