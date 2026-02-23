import React, { useEffect, useState } from 'react';
import { ShoppingCart, Users, Package, TrendingUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { PRODUCTS } from '../../data/constants';

interface Stats {
    orderCount: number;
    revenue: number;
    userCount: number;
    productCount: number;
}

const StatCard: React.FC<{
    label: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
}> = ({ label, value, icon, color }) => (
    <div className="bg-[#120202] border border-[#C5A059]/10 rounded-sm p-6 flex items-start gap-4">
        <div className={`w-12 h-12 rounded-sm flex items-center justify-center flex-shrink-0 ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-[#E6D5B8]/40 text-xs tracking-[0.2em] uppercase mb-1">{label}</p>
            <p className="text-[#F5F0E1] text-2xl font-bold">{value}</p>
        </div>
    </div>
);

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<Stats>({ orderCount: 0, revenue: 0, userCount: 0, productCount: PRODUCTS.length });
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [ordersRes, usersRes] = await Promise.all([
                    supabase.from('orders').select('id, total_amount, status, created_at').order('created_at', { ascending: false }).limit(10),
                    supabase.from('profiles').select('id', { count: 'exact', head: true }),
                ]);

                const orders = ordersRes.data ?? [];
                const revenue = orders.reduce((s: number, o: any) => s + (o.total_amount ?? 0), 0);

                setStats({
                    orderCount: orders.length,
                    revenue,
                    userCount: usersRes.count ?? 0,
                    productCount: PRODUCTS.length,
                });
                setRecentOrders(orders.slice(0, 5));
            } catch (e) {
                console.error('[AdminDashboard] load error', e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-[#F5F0E1] text-2xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-[#E6D5B8]/30 text-xs tracking-widest uppercase mt-1">Overview & Metrics</p>
                <div className="h-px bg-gradient-to-r from-[#C5A059]/20 to-transparent mt-4" />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
                <StatCard label="Total Orders" value={loading ? '…' : stats.orderCount} icon={<ShoppingCart size={20} className="text-[#1A0303]" />} color="bg-gradient-to-br from-[#8e6c27] to-[#cf9e42]" />
                <StatCard label="Total Revenue" value={loading ? '…' : `₹${stats.revenue.toLocaleString()}`} icon={<TrendingUp size={20} className="text-emerald-900" />} color="bg-emerald-500/20" />
                <StatCard label="Registered Users" value={loading ? '…' : stats.userCount} icon={<Users size={20} className="text-blue-900" />} color="bg-blue-500/20" />
                <StatCard label="Products" value={stats.productCount} icon={<Package size={20} className="text-purple-900" />} color="bg-purple-500/20" />
            </div>

            {/* Recent Orders */}
            <div className="bg-[#120202] border border-[#C5A059]/10 rounded-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#C5A059]/10">
                    <h2 className="text-[#F5F0E1] text-sm font-semibold tracking-wide">Recent Orders</h2>
                </div>
                {loading ? (
                    <div className="p-8 text-center text-[#E6D5B8]/30 text-sm">Loading…</div>
                ) : recentOrders.length === 0 ? (
                    <div className="p-8 text-center text-[#E6D5B8]/30 text-sm">No orders yet.</div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-[#E6D5B8]/30 text-xs tracking-[0.15em] uppercase">
                                <th className="px-6 py-3 text-left">Order ID</th>
                                <th className="px-6 py-3 text-left">Amount</th>
                                <th className="px-6 py-3 text-left">Status</th>
                                <th className="px-6 py-3 text-left">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.map((o, i) => (
                                <tr key={o.id} className={`border-t border-[#C5A059]/5 hover:bg-[#C5A059]/5 transition-colors ${i % 2 === 0 ? '' : 'bg-[#C5A059]/2'}`}>
                                    <td className="px-6 py-3 text-[#C5A059] font-mono text-xs">{o.id?.slice(0, 12)}…</td>
                                    <td className="px-6 py-3 text-[#F5F0E1]">₹{(o.total_amount ?? 0).toLocaleString()}</td>
                                    <td className="px-6 py-3">
                                        <span className={`text-xs px-2 py-1 rounded-sm ${o.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' :
                                                o.status === 'FAILED' ? 'bg-red-500/10 text-red-400' :
                                                    'bg-[#C5A059]/10 text-[#C5A059]'
                                            }`}>{o.status ?? 'PLACED'}</span>
                                    </td>
                                    <td className="px-6 py-3 text-[#E6D5B8]/40 text-xs">{new Date(o.created_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
