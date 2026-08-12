import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Product } from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Package, Search, Plus, Filter, AlertTriangle, Edit, Layers, MapPin, IndianRupee } from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    productName: '',
    sku: '',
    category: 'Electronics',
    unitPrice: 100,
    currentStock: 10,
    minimumStockAlertQuantity: 5,
    warehouseLocation: 'Rack A-1',
  });

  const { showToast } = useToast();
  const { hasRole } = useAuth();

  useEffect(() => {
    fetchProducts(1);
  }, [search, categoryFilter, lowStockOnly]);

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get('/products', {
        params: {
          page,
          limit: 10,
          search: search || undefined,
          category: categoryFilter || undefined,
          lowStock: lowStockOnly ? 'true' : undefined,
        },
      });
      setProducts(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      showToast('Failed to load product catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      productName: '',
      sku: '',
      category: 'Electronics',
      unitPrice: 499,
      currentStock: 20,
      minimumStockAlertQuantity: 5,
      warehouseLocation: 'Rack A-1',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      productName: product.productName,
      sku: product.sku,
      category: product.category,
      unitPrice: product.unitPrice,
      currentStock: product.currentStock,
      minimumStockAlertQuantity: product.minimumStockAlertQuantity,
      warehouseLocation: product.warehouseLocation,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, formData);
        showToast(`Product '${formData.productName}' updated successfully!`, 'success');
      } else {
        await api.post('/products', formData);
        showToast(`Product '${formData.productName}' added to inventory!`, 'success');
      }
      setIsModalOpen(false);
      fetchProducts(1);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Operation failed';
      showToast(msg, 'error', 'Error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">Product Catalogue & Inventory</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Manage SKUs, unit prices, minimum stock alerts, and warehouse shelf locations.
          </p>
        </div>

        {hasRole('ADMIN', 'WAREHOUSE') && (
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product SKU</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by product name, SKU, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
              lowStockOnly
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-lg shadow-rose-500/10'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock Warnings Only</span>
          </button>
        </div>
      </div>

      {/* Product List Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Fetching product inventory..." />
        ) : products.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-6">Product & Category</th>
                    <th className="py-3.5 px-6">SKU Code</th>
                    <th className="py-3.5 px-6 text-right">Unit Price</th>
                    <th className="py-3.5 px-6 text-center">Current Stock</th>
                    <th className="py-3.5 px-6 text-center">Min Alert Qty</th>
                    <th className="py-3.5 px-6 text-center">Warehouse Bay</th>
                    {hasRole('ADMIN', 'WAREHOUSE') && <th className="py-3.5 px-6 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {products.map((p) => {
                    const isLow = p.currentStock <= p.minimumStockAlertQuantity;
                    const isZero = p.currentStock === 0;

                    return (
                      <tr key={p.id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-semibold text-white">{p.productName}</div>
                          <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <Layers className="w-3 h-3 text-indigo-400" />
                            <span>{p.category}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 font-mono font-semibold text-indigo-300 text-xs">{p.sku}</td>
                        <td className="py-4 px-6 text-right font-bold text-white">₹{p.unitPrice.toLocaleString()}</td>
                        <td className="py-4 px-6 text-center">
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`font-bold font-mono px-3 py-1 rounded-xl text-xs border ${
                                isZero
                                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                                  : isLow
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                              }`}
                            >
                              {p.currentStock} units
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center font-mono text-slate-400 text-xs">
                          {p.minimumStockAlertQuantity}
                        </td>
                        <td className="py-4 px-6 text-center text-xs">
                          <span className="inline-flex items-center gap-1 text-slate-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800 font-mono">
                            <MapPin className="w-3 h-3 text-rose-400" />
                            <span>{p.warehouseLocation}</span>
                          </span>
                        </td>
                        {hasRole('ADMIN', 'WAREHOUSE') && (
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => handleOpenEditModal(p)}
                              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5 text-amber-400" />
                              <span>Edit SKU</span>
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={(page) => fetchProducts(page)} />
          </>
        ) : (
          <EmptyState
            title="No Products Found"
            description="No product items match your search query or low stock filter."
            actionLabel="Add Product SKU"
            onAction={handleOpenAddModal}
            icon={Package}
          />
        )}
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product Details' : 'Add New Product SKU'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Product Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Wireless Ergonomic Mouse"
              value={formData.productName}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">SKU Code *</label>
              <input
                type="text"
                required
                placeholder="e.g. WM-001"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category *</label>
              <input
                type="text"
                required
                placeholder="e.g. Electronics"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Unit Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                required
                min="0.01"
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current Stock Qty *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.currentStock}
                onChange={(e) => setFormData({ ...formData, currentStock: parseInt(e.target.value, 10) || 0 })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum Alert Qty *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.minimumStockAlertQuantity}
                onChange={(e) =>
                  setFormData({ ...formData, minimumStockAlertQuantity: parseInt(e.target.value, 10) || 0 })
                }
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Warehouse Location *</label>
              <input
                type="text"
                required
                placeholder="e.g. Rack A-12"
                value={formData.warehouseLocation}
                onChange={(e) => setFormData({ ...formData, warehouseLocation: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
              />
            </div>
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
              {submitting ? 'Saving...' : editingProduct ? 'Update SKU' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
