import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Users,
  Package,
  Boxes,
  AlertTriangle,
  FileSpreadsheet,
  IndianRupee,
  PlusCircle,
  Calendar,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard');
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Executive Dashboard..." />;
  }

  const metrics = data?.metrics || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner & Quick Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/40 via-slate-900/80 to-slate-900/90">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">Operations Overview</h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time wholesale inventory metrics, CRM customer leads, and sales challans.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {hasRole('ADMIN', 'SALES') && (
            <button
              onClick={() => navigate('/challans/create')}
              className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Sales Challan</span>
            </button>
          )}
          {hasRole('ADMIN', 'WAREHOUSE') && (
            <button
              onClick={() => navigate('/products')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Package className="w-4 h-4 text-amber-400" />
              <span>Manage Products</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Customers"
          value={metrics.totalCustomers || 0}
          subtitle="Registered business contacts"
          icon={Users}
          color="indigo"
        />
        <StatCard
          title="Total Inventory Stock"
          value={(metrics.totalStock || 0).toLocaleString()}
          subtitle={`${metrics.totalProducts || 0} unique product SKUs`}
          icon={Boxes}
          color="cyan"
        />
        <StatCard
          title="Low / Out of Stock"
          value={metrics.lowStockCount || 0}
          subtitle={`${metrics.outOfStockCount || 0} items strictly 0 stock`}
          icon={AlertTriangle}
          color={metrics.lowStockCount > 0 ? 'rose' : 'emerald'}
        />
        <StatCard
          title="Confirmed Sales Revenue"
          value={`₹${(metrics.totalSalesRevenue || 0).toLocaleString()}`}
          subtitle={`${metrics.confirmedChallans || 0} Confirmed Challans`}
          icon={IndianRupee}
          color="emerald"
        />
      </div>

      {/* Main Content Grid: Recent Challans & Action Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Sales Challans Table */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-white">Recent Sales Challans</h3>
            </div>
            <button
              onClick={() => navigate('/challans')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/60 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Challan #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4 text-center">Items Qty</th>
                  <th className="py-3 px-4 text-right">Total Amount</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {data?.recentChallans && data.recentChallans.length > 0 ? (
                  data.recentChallans.map((ch: any) => (
                    <tr
                      key={ch.id}
                      onClick={() => navigate(`/challans/${ch.id}`)}
                      className="hover:bg-slate-900/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-semibold text-indigo-300">
                        {ch.challanNumber}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-white">
                        {ch.customer?.businessName || ch.customer?.customerName}
                      </td>
                      <td className="py-3.5 px-4 text-center font-medium">{ch.totalQuantity}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-white">
                        ₹{ch.totalAmount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Badge type="challan" value={ch.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No recent sales challans found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar Widget: Upcoming Follow-ups & Stock Activity */}
        <div className="space-y-6">
          {/* Upcoming CRM Follow-ups */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Upcoming Follow-ups</h3>
              </div>
            </div>

            <div className="space-y-3">
              {data?.upcomingFollowUps && data.upcomingFollowUps.length > 0 ? (
                data.upcomingFollowUps.map((cu: any) => (
                  <div
                    key={cu.id}
                    onClick={() => navigate(`/customers/${cu.id}`)}
                    className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/30 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">{cu.businessName}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-medium">
                        {new Date(cu.followUpDate).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1">{cu.notes || 'No note details'}</p>
                    <div className="text-[11px] text-slate-500 mt-1">{cu.customerName} ({cu.mobileNumber})</div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-slate-500 bg-slate-900/40 rounded-xl">
                  No upcoming CRM follow-ups scheduled.
                </div>
              )}
            </div>
          </div>

          {/* Recent Stock Movements Feed */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-bold text-white">Recent Stock Log</h3>
              </div>
              <button
                onClick={() => navigate('/inventory')}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
              >
                Audit Log
              </button>
            </div>

            <div className="space-y-3">
              {data?.recentMovements && data.recentMovements.length > 0 ? (
                data.recentMovements.map((mov: any) => (
                  <div
                    key={mov.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800/80 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-200">{mov.product?.productName}</p>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{mov.reason}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`font-bold font-mono px-2 py-0.5 rounded-md ${
                          mov.movementType === 'IN'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}
                      >
                        {mov.movementType === 'IN' ? '+' : '-'}{mov.quantityChanged}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-slate-500 bg-slate-900/40 rounded-xl">
                  No recent stock movements recorded.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
