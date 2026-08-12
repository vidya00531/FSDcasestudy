import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { SalesChallan } from '../types';
import { Badge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Building,
  UserCheck,
  Calendar,
  Package,
  Printer,
  ShieldAlert,
} from 'lucide-react';

export const ChallanDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [challan, setChallan] = useState<SalesChallan | null>(null);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const { showToast } = useToast();
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) fetchChallan();
  }, [id]);

  const fetchChallan = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/challans/${id}`);
      setChallan(res.data.data);
    } catch (err: any) {
      showToast('Failed to load sales challan details', 'error');
      navigate('/challans');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmChallan = async () => {
    setActionLoading(true);
    try {
      const res = await api.post(`/challans/${id}/confirm`);
      showToast(res.data.message, 'success', 'Stock Updated');
      setIsConfirmDialogOpen(false);
      fetchChallan();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to confirm challan';
      const details = err.response?.data?.details;
      showToast(msg, 'error', 'Stock Transaction Failed', details);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelChallan = async () => {
    setActionLoading(true);
    try {
      const res = await api.post(`/challans/${id}/cancel`);
      showToast(res.data.message, 'success');
      setIsCancelDialogOpen(false);
      fetchChallan();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to cancel challan', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !challan) {
    return <LoadingSpinner label="Loading sales challan document..." />;
  }

  const isDraft = challan.status === 'DRAFT';
  const isConfirmed = challan.status === 'CONFIRMED';
  const isCancelled = challan.status === 'CANCELLED';

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-5xl mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/challans')}
            className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold font-mono text-indigo-300">{challan.challanNumber}</h2>
              <Badge type="challan" value={challan.status} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Created on {new Date(challan.createdAt).toLocaleString()} by {challan.creator?.name}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasRole('ADMIN', 'SALES') && isDraft && (
            <button
              onClick={() => setIsConfirmDialogOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/25 flex items-center gap-2 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm & Deduct Stock</span>
            </button>
          )}

          {hasRole('ADMIN', 'SALES') && !isCancelled && (
            <button
              onClick={() => setIsCancelDialogOpen(true)}
              className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-rose-950/40 hover:border-rose-500/30 text-rose-300 text-sm font-semibold rounded-xl flex items-center gap-2 transition-all cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>Cancel Challan</span>
            </button>
          )}

          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-sm font-semibold rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Challan</span>
          </button>
        </div>
      </div>

      {/* Printable Challan Document Container */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-8 bg-slate-900/60">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between border-b border-slate-800 pb-6 gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-lg">
              <Building className="w-5 h-5" />
              <span>Wholesale Distribution Operations</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Official Sales Dispatch Challan & Delivery Note</p>
          </div>
          <div className="sm:text-right">
            <span className="text-xs text-slate-400 block uppercase tracking-wider">Challan Document ID</span>
            <span className="text-xl font-bold font-mono text-white">{challan.challanNumber}</span>
          </div>
        </div>

        {/* Customer & Creator Meta Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-2">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider block">
              Billed & Dispatched To
            </span>
            <h4 className="text-base font-bold text-white">{challan.customer?.businessName}</h4>
            <p className="text-xs text-slate-300">Contact: {challan.customer?.customerName}</p>
            <p className="text-xs text-slate-400">Phone: {challan.customer?.mobileNumber}</p>
            <p className="text-xs text-slate-400">GSTIN: {challan.customer?.gstNumber || 'N/A'}</p>
            <p className="text-xs text-slate-400 mt-2">Address: {challan.customer?.address}</p>
          </div>

          <div className="p-5 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-2">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider block">
              Dispatch Verification Metadata
            </span>
            <div className="text-xs text-slate-300 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Challan Status:</span>
                <Badge type="challan" value={challan.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Created By Staff:</span>
                <span className="font-semibold text-white">{challan.creator?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date Generated:</span>
                <span className="font-mono text-slate-200">{new Date(challan.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Line Items:</span>
                <span className="font-bold text-white">{challan.items.length} SKUs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Snapshot Product Items Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-400" />
              <span>Historical Product Snapshot Line Items</span>
            </h3>
            <span className="text-xs text-slate-400 italic">
              * Prices and SKUs reflect historical snapshot at time of challan creation.
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-6">Product Snapshot Name</th>
                  <th className="py-3.5 px-6">SKU Snapshot</th>
                  <th className="py-3.5 px-6 text-right">Unit Price Snapshot</th>
                  <th className="py-3.5 px-6 text-center">Dispatch Qty</th>
                  <th className="py-3.5 px-6 text-right">Total Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {challan.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/30">
                    <td className="py-4 px-6 font-semibold text-white">{item.productNameSnapshot}</td>
                    <td className="py-4 px-6 font-mono text-xs text-indigo-300">{item.skuSnapshot}</td>
                    <td className="py-4 px-6 text-right font-mono">₹{item.unitPriceSnapshot.toLocaleString()}</td>
                    <td className="py-4 px-6 text-center font-bold font-mono">{item.quantity}</td>
                    <td className="py-4 px-6 text-right font-bold text-white font-mono">
                      ₹{item.totalPriceSnapshot.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-950 border-t border-slate-800 font-bold text-white">
                <tr>
                  <td colSpan={3} className="py-4 px-6 text-slate-400 font-semibold uppercase text-xs">
                    Grand Total
                  </td>
                  <td className="py-4 px-6 text-center font-mono text-indigo-300">{challan.totalQuantity} items</td>
                  <td className="py-4 px-6 text-right font-mono text-lg text-emerald-400">
                    ₹{challan.totalAmount.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isConfirmDialogOpen}
        onClose={() => setIsConfirmDialogOpen(false)}
        onConfirm={handleConfirmChallan}
        title={`Confirm Sales Challan ${challan.challanNumber}`}
        message="Confirming this sales challan will validate warehouse inventory stock across all items and atomically deduct stock. Are you sure you want to proceed?"
        confirmText="Confirm & Deduct Stock"
        loading={actionLoading}
      />

      {/* Cancel Dialog */}
      <ConfirmDialog
        isOpen={isCancelDialogOpen}
        onClose={() => setIsCancelDialogOpen(false)}
        onConfirm={handleCancelChallan}
        title={`Cancel Sales Challan ${challan.challanNumber}`}
        message={
          isConfirmed
            ? "Cancelling a CONFIRMED challan will atomically restore product stock in the warehouse and create IN stock movement records. Proceed with cancellation?"
            : "Are you sure you want to cancel this draft sales challan?"
        }
        confirmText="Yes, Cancel Challan"
        variant="danger"
        loading={actionLoading}
      />
    </div>
  );
};
