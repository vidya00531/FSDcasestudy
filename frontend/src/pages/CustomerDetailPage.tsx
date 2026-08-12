import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Customer, FollowUpNote, SalesChallan } from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  Building,
  Phone,
  Mail,
  MapPin,
  FileText,
  Calendar,
  PlusCircle,
  Clock,
  FileSpreadsheet,
  Edit,
  UserCheck,
} from 'lucide-react';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  // Follow Up Modal
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [followUpNote, setFollowUpNote] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  // Edit Customer Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<any>({});
  const [updating, setUpdating] = useState(false);

  const { showToast } = useToast();
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) fetchCustomerDetails();
  }, [id]);

  const fetchCustomerDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/customers/${id}`);
      setCustomer(res.data.data);
      setEditFormData(res.data.data);
    } catch (err: any) {
      showToast('Failed to load customer details', 'error');
      navigate('/customers');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpNote.trim()) return;

    setSubmittingNote(true);
    try {
      await api.post(`/customers/${id}/follow-ups`, {
        note: followUpNote,
        followUpDate: followUpDate || undefined,
      });
      showToast('Follow-up note added to timeline!', 'success');
      setIsFollowUpModalOpen(false);
      setFollowUpNote('');
      setFollowUpDate('');
      fetchCustomerDetails();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to add follow-up note', 'error');
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await api.put(`/customers/${id}`, editFormData);
      showToast('Customer details updated!', 'success');
      setIsEditModalOpen(false);
      fetchCustomerDetails();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update customer', 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !customer) {
    return <LoadingSpinner label="Loading customer CRM profile..." />;
  }

  const followUps = (customer as any).followUps as FollowUpNote[] || [];
  const challans = (customer as any).challans as SalesChallan[] || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Back Button & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/customers')}
            className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-white font-display">{customer.businessName}</h2>
              <Badge type="status" value={customer.status} />
              <Badge type="customerType" value={customer.customerType} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Primary Contact: {customer.customerName}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {hasRole('ADMIN', 'SALES') && (
            <>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Edit className="w-4 h-4 text-indigo-400" />
                <span>Edit Profile</span>
              </button>

              <button
                onClick={() => setIsFollowUpModalOpen(true)}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Follow-up Note</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Customer Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Details Card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
            <Building className="w-4 h-4 text-indigo-400" />
            <span>Business Information</span>
          </h3>

          <div className="space-y-3 text-sm">
            <div>
              <span className="text-xs text-slate-400 block">GSTIN / Registration</span>
              <span className="font-mono font-semibold text-slate-200">
                {customer.gstNumber || 'Not Registered'}
              </span>
            </div>

            <div>
              <span className="text-xs text-slate-400 block">Mobile Phone</span>
              <div className="flex items-center gap-2 font-medium text-slate-200 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>{customer.mobileNumber}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 block">Email Address</span>
              <div className="flex items-center gap-2 font-medium text-slate-200 mt-0.5">
                <Mail className="w-3.5 h-3.5 text-blue-400" />
                <span>{customer.email}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-400 block">Billing Address</span>
              <div className="flex items-start gap-2 text-xs text-slate-300 mt-0.5 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                <span>{customer.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* CRM Status & Notes Card */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 lg:col-span-2">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            <span>CRM Account Notes & Next Schedule</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Next Follow-up Scheduled</span>
              {customer.followUpDate ? (
                <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(customer.followUpDate).toLocaleDateString()}</span>
                </div>
              ) : (
                <span className="text-xs text-slate-500">No scheduled follow-up date</span>
              )}
            </div>

            <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Total Orders / Challans</span>
              <span className="text-sm font-bold text-white">{challans.length} Sales Challans</span>
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 block mb-1">Account General Notes</span>
            <p className="text-sm text-slate-300 bg-slate-900/40 p-3.5 rounded-xl border border-slate-800/80 leading-relaxed">
              {customer.notes || 'No notes added to this customer profile.'}
            </p>
          </div>
        </div>
      </div>

      {/* Chronological Follow-Up History Timeline */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white">Follow-up Communication History</h3>
          </div>
          <span className="text-xs font-semibold text-slate-400 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
            {followUps.length} Timeline Entries
          </span>
        </div>

        <div className="relative pl-6 border-l-2 border-slate-800 space-y-6">
          {followUps.length > 0 ? (
            followUps.map((item) => (
              <div key={item.id} className="relative group">
                {/* Timeline Dot */}
                <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-indigo-600 border-4 border-slate-950 shadow-md group-hover:scale-125 transition-transform" />

                <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/90 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2 font-medium text-indigo-300">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{item.creator?.name || 'Staff User'}</span>
                      <span className="text-[10px] text-slate-500">({item.creator?.role})</span>
                    </div>
                    <span>{new Date(item.createdAt).toLocaleString()}</span>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">{item.note}</p>

                  {item.followUpDate && (
                    <div className="inline-flex items-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Next Action Date: {new Date(item.followUpDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500 italic py-4">No follow-up notes recorded yet.</p>
          )}
        </div>
      </div>

      {/* Sales Challan History Table */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Customer Sales Challans</h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900/80 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Challan #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-center">Items Qty</th>
                <th className="py-3 px-4 text-right">Total Price</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {challans.length > 0 ? (
                challans.map((ch) => (
                  <tr
                    key={ch.id}
                    onClick={() => navigate(`/challans/${ch.id}`)}
                    className="hover:bg-slate-900/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-indigo-300">{ch.challanNumber}</td>
                    <td className="py-3.5 px-4 text-slate-400 text-xs">{new Date(ch.createdAt).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4 text-center">{ch.totalQuantity}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-white">₹{ch.totalAmount.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-center">
                      <Badge type="challan" value={ch.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    No sales challans generated for this customer yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Follow-Up Note Modal */}
      <Modal
        isOpen={isFollowUpModalOpen}
        onClose={() => setIsFollowUpModalOpen(false)}
        title="Add CRM Follow-up Note"
        maxWidth="md"
      >
        <form onSubmit={handleAddFollowUp} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Follow-up Note Details *</label>
            <textarea
              rows={4}
              required
              placeholder="Record call summary, pricing feedback, or negotiation details..."
              value={followUpNote}
              onChange={(e) => setFollowUpNote(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Next Follow-up Date (Optional)</label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsFollowUpModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingNote}
              className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/30"
            >
              {submittingNote ? 'Saving...' : 'Add Note'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Customer Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Customer Profile"
        maxWidth="xl"
      >
        <form onSubmit={handleUpdateCustomer} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Name *</label>
              <input
                type="text"
                required
                value={editFormData.customerName || ''}
                onChange={(e) => setEditFormData({ ...editFormData, customerName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Business Name *</label>
              <input
                type="text"
                required
                value={editFormData.businessName || ''}
                onChange={(e) => setEditFormData({ ...editFormData, businessName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile Number *</label>
              <input
                type="text"
                required
                value={editFormData.mobileNumber || ''}
                onChange={(e) => setEditFormData({ ...editFormData, mobileNumber: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={editFormData.email || ''}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updating}
              className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/30"
            >
              {updating ? 'Updating...' : 'Update Details'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
