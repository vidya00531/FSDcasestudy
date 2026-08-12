import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Customer, Product, ChallanStatus } from '../types';
import { useToast } from '../context/ToastContext';
import {
  ArrowLeft,
  FileSpreadsheet,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Save,
  Package,
  UserCheck,
  IndianRupee,
} from 'lucide-react';

interface LineItem {
  productId: string;
  quantity: number;
  product?: Product;
}

export const CreateChallanPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    setLoading(true);
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers', { params: { limit: 100 } }),
        api.get('/products', { params: { limit: 100 } }),
      ]);
      setCustomers(custRes.data.data);
      setProducts(prodRes.data.data);

      if (custRes.data.data.length > 0) {
        setSelectedCustomerId(custRes.data.data[0].id);
      }
      if (prodRes.data.data.length > 0) {
        setLineItems([{ productId: prodRes.data.data[0].id, quantity: 1, product: prodRes.data.data[0] }]);
      }
    } catch (err) {
      showToast('Failed to load customers or products for challan creation', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddLineItem = () => {
    if (products.length === 0) return;
    setLineItems([...lineItems, { productId: products[0].id, quantity: 1, product: products[0] }]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (lineItems.length === 1) {
      showToast('At least one product line item is required', 'warning');
      return;
    }
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleProductChange = (index: number, productId: string) => {
    const selectedProd = products.find((p) => p.id === productId);
    const updated = [...lineItems];
    updated[index] = {
      ...updated[index],
      productId,
      product: selectedProd,
    };
    setLineItems(updated);
  };

  const handleQuantityChange = (index: number, qty: number) => {
    const updated = [...lineItems];
    updated[index] = {
      ...updated[index],
      quantity: Math.max(1, qty),
    };
    setLineItems(updated);
  };

  // Calculations
  const overallQuantity = lineItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const overallAmount = lineItems.reduce((sum, item) => {
    const price = item.product?.unitPrice || 0;
    return sum + price * (item.quantity || 0);
  }, 0);

  const handleSubmitChallan = async (status: ChallanStatus) => {
    if (!selectedCustomerId) {
      showToast('Please select a customer', 'warning');
      return;
    }

    if (lineItems.length === 0) {
      showToast('Please add at least one product item', 'warning');
      return;
    }

    // Check frontend stock preview warning
    if (status === 'CONFIRMED') {
      for (const item of lineItems) {
        if (item.product && item.product.currentStock < item.quantity) {
          showToast(
            `Insufficient stock for '${item.product.productName}'. Available: ${item.product.currentStock}, Requested: ${item.quantity}`,
            'error',
            'Stock Validation Error',
            { availableStock: item.product.currentStock, requestedQuantity: item.quantity }
          );
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        customerId: selectedCustomerId,
        status,
        items: lineItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      const res = await api.post('/challans', payload);
      showToast(res.data.message, 'success');
      navigate(`/challans/${res.data.data.id}`);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create sales challan';
      const details = err.response?.data?.details;
      showToast(msg, 'error', 'Challan Creation Failed', details);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-slate-400">Initializing Sales Challan Form...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/challans')}
          className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-white font-display">Create Sales Challan</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Auto-generate unique challan number and store product snapshot details.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Main Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Selection Card */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <UserCheck className="w-4 h-4 text-indigo-400" />
              <span>Select Customer / Client</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Customer Name & Business *</label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 font-medium focus:ring-2 focus:ring-indigo-500"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.businessName} ({c.customerName}) — {c.customerType} [{c.mobileNumber}]
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Line Items Builder */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-400" />
                <h3 className="text-base font-bold text-white">Challan Line Items</h3>
              </div>
              <button
                type="button"
                onClick={handleAddLineItem}
                className="px-3 py-1.5 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold rounded-lg border border-indigo-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product Item</span>
              </button>
            </div>

            <div className="space-y-4">
              {lineItems.map((item, index) => {
                const prod = item.product;
                const unitPrice = prod?.unitPrice || 0;
                const lineTotal = unitPrice * (item.quantity || 0);
                const isStockInsufficient = prod ? prod.currentStock < item.quantity : false;

                return (
                  <div
                    key={index}
                    className={`p-4 rounded-2xl border transition-all ${
                      isStockInsufficient
                        ? 'bg-rose-950/20 border-rose-500/40'
                        : 'bg-slate-900/60 border-slate-800'
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      {/* Product Selector */}
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Product SKU *</label>
                        <select
                          value={item.productId}
                          onChange={(e) => handleProductChange(index, e.target.value)}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.productName} ({p.sku})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity Input */}
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Quantity *</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(index, parseInt(e.target.value, 10) || 1)}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 font-mono font-bold"
                        />
                      </div>

                      {/* Unit Price & Snapshot */}
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Unit Price & Line Total</label>
                        <div className="text-xs">
                          <span className="text-slate-400">₹{unitPrice} x {item.quantity} = </span>
                          <span className="font-bold text-white">₹{lineTotal.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <div className="sm:col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveLineItem(index)}
                          className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Stock Status Badge */}
                    <div className="mt-2 flex items-center justify-between text-[11px] pt-2 border-t border-slate-800/60">
                      <span className="text-slate-400">
                        Available Warehouse Stock: <span className="font-mono font-bold text-slate-200">{prod?.currentStock || 0} units</span>
                      </span>
                      {isStockInsufficient && (
                        <span className="text-rose-400 font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Insufficient Stock! Requested quantity exceeds available stock.</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Summary & Action Panel */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Challan Total Summary</span>
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Total Quantity</span>
                <span className="font-bold text-white font-mono">{overallQuantity} units</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-800">
                <span className="text-slate-400">Total Line Items</span>
                <span className="font-bold text-white">{lineItems.length} products</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-base font-bold text-white">Grand Total Amount</span>
                <span className="text-xl font-extrabold text-emerald-400 font-mono">
                  ₹{overallAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmitChallan('CONFIRMED')}
                className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Confirm (Deduct Stock)</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmitChallan('DRAFT')}
                className="w-full py-3 px-4 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4 text-blue-400" />
                <span>Save as Draft (No Stock Reduction)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
