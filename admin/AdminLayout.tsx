import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Package, ShoppingCart, Users, LogOut, Flame, Settings
} from 'lucide-react';
import { adminLogout } from './adminAuth';

const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const AdminLayout: React.FC = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        adminLogout();
        navigate('/admin/login');
    };

    return (
        <div className="flex min-h-screen bg-[#0D0101] font-sans">
            {/* ── Sidebar ── */}
            <aside className="w-64 flex-shrink-0 bg-[#120202] border-r border-[#C5A059]/10 flex flex-col">
                {/* Brand */}
                <div className="px-6 py-8 border-b border-[#C5A059]/10 flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-[#8e6c27] to-[#cf9e42] rounded-sm flex items-center justify-center">
                        <Flame size={16} className="text-[#1A0303]" />
                    </div>
                    <div>
                        <p className="text-[#C5A059] font-bold text-sm tracking-widest uppercase">JJ Admin</p>
                        <p className="text-[#E6D5B8]/30 text-[0.55rem] tracking-[0.15em] uppercase">Control Panel</p>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-4 py-6 space-y-1">
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-sm text-sm transition-all ${isActive
                                    ? 'bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/20'
                                    : 'text-[#E6D5B8]/40 hover:text-[#C5A059] hover:bg-[#C5A059]/5'
                                }`
                            }
                        >
                            <Icon size={16} />
                            <span className="tracking-wide">{label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Logout */}
                <div className="px-4 py-6 border-t border-[#C5A059]/10">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-sm text-sm text-red-400/50 hover:text-red-400 hover:bg-red-900/10 transition-all"
                    >
                        <LogOut size={16} />
                        <span className="tracking-wide">Logout</span>
                    </button>
                </div>
            </aside>

            {/* ── Main Content ── */}
            <main className="flex-1 overflow-auto bg-[#0D0101]">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
