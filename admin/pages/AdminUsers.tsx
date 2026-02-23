import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const AdminUsers: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await supabase
                    .from('profiles')
                    .select('id, email, full_name, role, contact, referral_code, created_at')
                    .order('created_at', { ascending: false });
                setUsers(data ?? []);
            } catch (e) {
                console.error('[AdminUsers] load error', e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const filtered = users.filter(u =>
        (u.email ?? '').toLowerCase().includes(query.toLowerCase()) ||
        (u.full_name ?? '').toLowerCase().includes(query.toLowerCase())
    );

    const roleStyle = (role: string) => {
        if (role === 'ADMIN') return 'bg-red-500/10 text-red-400';
        if (role === 'AFFILIATE') return 'bg-[#C5A059]/10 text-[#C5A059]';
        return 'bg-[#E6D5B8]/5 text-[#E6D5B8]/40';
    };

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-[#F5F0E1] text-2xl font-bold tracking-tight">Users</h1>
                <p className="text-[#E6D5B8]/30 text-xs tracking-widest uppercase mt-1">{users.length} registered partners</p>
                <div className="h-px bg-gradient-to-r from-[#C5A059]/20 to-transparent mt-4" />
            </div>

            {/* Search */}
            <div className="mb-6 relative max-w-sm">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#E6D5B8]/30" />
                <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search by name or email…"
                    className="w-full bg-[#120202] border border-[#C5A059]/15 text-[#F5F0E1] placeholder-[#E6D5B8]/20 rounded-sm pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#C5A059]/40 transition-colors"
                />
            </div>

            <div className="bg-[#120202] border border-[#C5A059]/10 rounded-sm overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-[#E6D5B8]/30 text-sm">Loading users…</div>
                ) : filtered.length === 0 ? (
                    <div className="p-8 text-center text-[#E6D5B8]/30 text-sm">No users found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm min-w-[700px]">
                            <thead>
                                <tr className="text-[#E6D5B8]/30 text-xs tracking-[0.15em] uppercase border-b border-[#C5A059]/10">
                                    <th className="px-6 py-3 text-left">Name</th>
                                    <th className="px-6 py-3 text-left">Email</th>
                                    <th className="px-6 py-3 text-center">Role</th>
                                    <th className="px-6 py-3 text-left">Referral Code</th>
                                    <th className="px-6 py-3 text-left">Contact</th>
                                    <th className="px-6 py-3 text-left">Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(u => (
                                    <tr key={u.id} className="border-t border-[#C5A059]/5 hover:bg-[#C5A059]/5 transition-colors">
                                        <td className="px-6 py-3 text-[#F5F0E1] font-medium">{u.full_name || '—'}</td>
                                        <td className="px-6 py-3 text-[#E6D5B8]/60 text-xs">{u.email}</td>
                                        <td className="px-6 py-3 text-center">
                                            <span className={`text-xs px-2 py-1 rounded-sm ${roleStyle(u.role)}`}>{u.role ?? 'USER'}</span>
                                        </td>
                                        <td className="px-6 py-3 text-[#C5A059] font-mono text-xs">{u.referral_code ?? '—'}</td>
                                        <td className="px-6 py-3 text-[#E6D5B8]/40 text-xs">{u.contact ?? '—'}</td>
                                        <td className="px-6 py-3 text-[#E6D5B8]/40 text-xs">{u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</td>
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

export default AdminUsers;
