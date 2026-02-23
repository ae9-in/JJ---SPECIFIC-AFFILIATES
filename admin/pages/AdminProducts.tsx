import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PRODUCTS } from '../../data/constants';

const AdminProducts: React.FC = () => {
    const [query, setQuery] = useState('');

    const filtered = useMemo(() =>
        PRODUCTS.filter(p =>
            p.name.toLowerCase().includes(query.toLowerCase())
        ), [query]);

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-[#F5F0E1] text-2xl font-bold tracking-tight">Products</h1>
                <p className="text-[#E6D5B8]/30 text-xs tracking-widest uppercase mt-1">{PRODUCTS.length} items in catalog</p>
                <div className="h-px bg-gradient-to-r from-[#C5A059]/20 to-transparent mt-4" />
            </div>

            {/* Search */}
            <div className="mb-6 relative max-w-sm">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#E6D5B8]/30" />
                <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search products…"
                    className="w-full bg-[#120202] border border-[#C5A059]/15 text-[#F5F0E1] placeholder-[#E6D5B8]/20 rounded-sm pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-[#C5A059]/40 transition-colors"
                />
            </div>

            {/* Table */}
            <div className="bg-[#120202] border border-[#C5A059]/10 rounded-sm overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-[#E6D5B8]/30 text-xs tracking-[0.15em] uppercase border-b border-[#C5A059]/10">
                            <th className="px-6 py-3 text-left">Name</th>
                            <th className="px-6 py-3 text-left">Category</th>
                            <th className="px-6 py-3 text-right">Price</th>
                            <th className="px-6 py-3 text-right">Commission</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((p, i) => (
                            <tr key={p.id} className={`border-t border-[#C5A059]/5 hover:bg-[#C5A059]/5 transition-colors`}>
                                <td className="px-6 py-3 text-[#F5F0E1] font-medium">{p.name}</td>
                                <td className="px-6 py-3 text-[#E6D5B8]/40 text-xs uppercase tracking-wide">{p.verticalId}</td>
                                <td className="px-6 py-3 text-[#C5A059] text-right">₹{p.price.toLocaleString()}</td>
                                <td className="px-6 py-3 text-right">
                                    <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2 py-1 rounded-sm">{p.commissionRate}%</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filtered.length === 0 && (
                    <p className="p-8 text-center text-[#E6D5B8]/30 text-sm">No products match your search.</p>
                )}
            </div>
        </div>
    );
};

export default AdminProducts;
