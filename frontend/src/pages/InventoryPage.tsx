import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { StockMovement, Product, MovementType } from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Boxes, Search, Plus, Filter, ArrowUpRight, ArrowDownLeft, UserCheck, Calendar } from 'lucide-react';

export const InventoryPage: React.FC = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [movementFilter, setMovementFilter] = useState<string>('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    quantityChanged: 10,
    movementType: 'IN' as MovementType,
    reason: '',
  });

  const { showToast } = useToast();
  const { hasRole } = useAuth();

  useEffect(() => {
    fetchMovements(1);
    fetchProductDropdown();
  }, [search, movementFilter]);

  const fetchMovements = async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get('/stock-movements', {
        params: {
          page,
          limit: 10,
          search: search || undefined,
          movementType: movementFilter || undefined,
        },
      });
      setMovements(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      showToast('Failed to load stock movements', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductDropdown = async () => {
    try {
      const res = await api.get('/products', { params: { limit: 100 } });
      setProducts(res.data.data);
      if (res.data.data.length > 0 && !formData.productId) {
        setFormData((prev) => ({ ...prev, productId: res.data.data[0].id }));
      }
    } catch (err) {
      console.error('Failed to load products for dropdown', err);
    }
  };

  const handleStockMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reason.trim()) {
      showToast('Please specify a valid reason for stock movement', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/stock-movements', formData);
      showToast(res.data.message, 'success');
      setIsModalOpen(false);
      setFormData({ productId: products[0]?.id || '', quantityChanged: 10, movementType: 'IN', reason: '' });
      fetchMovements(1);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Stock adjustment failed';
      const details = err.response?.data?.details;
      showToast(msg, 'error', 'Insufficient Stock Error', details);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">Inventory & Stock Movement Audit Log</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Complete audit trail of all manual stock adjustments, purchase intakes, and sales challan deductions.
          </p>
        </div>

        {hasRole('ADMIN', 'WAREHOUSE') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Stock Movement (IN / OUT)</span>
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
            placeholder="Search reason, SKU, product, author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={movementFilter}
            onChange={(e) => setMovementFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Movement Types</option>
            <option value="IN">IN (+) Intakes & Restock</option>
            <option value="OUT">OUT (-) Sales Deductions</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Fetching stock movement log..." />
        ) : movements.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-6">Timestamp</th>
                    <th className="py-3.5 px-6">Product & SKU</th>
                    <th className="py-3.5 px-6 text-center">Type</th>
                    <th className="py-3.5 px-6 text-center">Quantity</th>
                    <th className="py-3.5 px-6">Reason / Context</th>
                    <th className="py-3.5 px-6">Recorded By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {movements.map((mov) => {
                    const isIn = mov.movementType === 'IN';
                    return (
                      <tr key={mov.id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-4 px-6 text-xs text-slate-400 font-mono">
                          {new Date(mov.createdAt).toLocaleString()}
                        </td>
                        <td className="py-4 px-6">
                          <div className="font-semibold text-white">{mov.product?.productName}</div>
                          <div className="text-xs text-slate-400 font-mono">{mov.product?.sku}</div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                              isIn
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            }`}
                          >
                            {isIn ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                            <span>{mov.movementType}</span>
                          </span>
                        </td>
                        <td className="py-4 px-6 text-center font-bold font-mono text-base">
                          <span className={isIn ? 'text-emerald-400' : 'text-rose-400'}>
                            {isIn ? '+' : '-'}{mov.quantityChanged}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-xs text-slate-300 leading-relaxed">{mov.reason}</td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                            <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                            <span>{mov.creator?.name || 'Warehouse Staff'}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(page) => fetchMovements(page)} />
          </>
        ) : (
          <EmptyState
            title="No Stock Movements Found"
            description="No movement logs match your search criteria."
            actionLabel="Record Stock Movement"
            onAction={() => setIsModalOpen(true)}
            icon={Boxes}
          />
        )}
      </div>

      {/* Manual Stock Movement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Manual Stock Movement"
        maxWidth="md"
      >
        <form onSubmit={handleStockMovement} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Product *</label>
            <select
              required
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.productName} ({p.sku}) — Current Stock: {p.currentStock} units
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Movement Type *</label>
              <select
                value={formData.movementType}
                onChange={(e) => setFormData({ ...formData, movementType: e.target.value as MovementType })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 font-bold"
              >
                <option value="IN">IN (+) Stock Increase</option>
                <option value="OUT">OUT (-) Stock Deduction</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Quantity *</label>
              <input
                type="number"
                required
                min="1"
                value={formData.quantityChanged}
                onChange={(e) => setFormData({ ...formData, quantityChanged: parseInt(e.target.value, 10) || 1 })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 font-mono font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason / Description *</label>
            <textarea
              rows={3}
              required
              placeholder="Specify purchase invoice #, damage report, or stock intake reason..."
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/30"
            >
              {submitting ? 'Recording...' : 'Record Adjustment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
