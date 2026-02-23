import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const AdminOrders: React.FC = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await supabase
                    .from('orders')
                    .select('id, user_id, total_amount, status, created_at, payment_status')
                    .order('created_at', { ascending: false });
                setOrders(data ?? []);
            } catch (e) {
                console.error('[AdminOrders] load error', e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const statusStyle = (s: string) => {
        if (s === 'COMPLETED') return 'bg-emerald-500/10 text-emerald-400';
        if (s === 'FAILED') return 'bg-red-500/10 text-red-400';
        if (s === 'PROCESSING') return 'bg-blue-500/10 text-blue-400';
        return 'bg-[#C5A059]/10 text-[#C5A059]';
    };

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-[#F5F0E1] text-2xl font-bold tracking-tight">Orders</h1>
                <p className="text-[#E6D5B8]/30 text-xs tracking-widest uppercase mt-1">{orders.length} total orders</p>
                <div className="h-px bg-gradient-to-r from-[#C5A059]/20 to-transparent mt-4" />
            </div>

            <div className="bg-[#120202] border border-[#C5A059]/10 rounded-sm overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-[#E6D5B8]/30 text-sm">Loading orders…</div>
                ) : orders.length === 0 ? (
                    <div className="p-8 text-center text-[#E6D5B8]/30 text-sm">No orders found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-[700px]">
                            <thead>
                                <tr className="text-[#E6D5B8]/30 text-xs tracking-[0.15em] uppercase border-b border-[#C5A059]/10">
                                    <th className="px-6 py-3 text-left">Order ID</th>
                                    <th className="px-6 py-3 text-left">User ID</th>
                                    <th className="px-6 py-3 text-right">Amount</th>
                                    <th className="px-6 py-3 text-center">Status</th>
                                    <th className="px-6 py-3 text-center">Payment</th>
                                    <th className="px-6 py-3 text-left">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(o => (
                                    <tr key={o.id} className="border-t border-[#C5A059]/5 hover:bg-[#C5A059]/5 transition-colors">
                                        <td className="px-6 py-3 text-[#C5A059] font-mono text-xs">{o.id?.slice(0, 14)}…</td>
                                        <td className="px-6 py-3 text-[#E6D5B8]/40 font-mono text-xs">{o.user_id?.slice(0, 10)}…</td>
                                        <td className="px-6 py-3 text-[#F5F0E1] text-right">₹{(o.total_amount ?? 0).toLocaleString()}</td>
                                        <td className="px-6 py-3 text-center">
                                            <span className={`text-xs px-2 py-1 rounded-sm ${statusStyle(o.status)}`}>{o.status ?? '—'}</span>
                                        </td>
                                        <td className="px-6 py-3 text-center">
                                            <span className={`text-xs px-2 py-1 rounded-sm ${o.payment_status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[#E6D5B8]/5 text-[#E6D5B8]/30'}`}>
                                                {o.payment_status ?? 'pending'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-[#E6D5B8]/40 text-xs">{new Date(o.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminOrders;
