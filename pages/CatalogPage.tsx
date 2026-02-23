
import React, { useMemo } from 'react';
import { Lock, ShieldCheck, ArrowRight, UserPlus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { PRODUCTS, VERTICALS } from '../data/constants';
import ProductCard from '../components/ProductCard';
import SacredFrame from '../components/SacredFrame';
import TempleOutline from '../background/TempleOutline';

const CatalogPage: React.FC = () => {
  const context = useAppContext();

  // ✅ Hook called unconditionally — MUST be above any early return
  // Returns [] safely when user is null so the gate can render
  const filtered = useMemo(() => {
    if (!context.state.user) return [];
    return context.state.activeVerticalId
      ? PRODUCTS.filter(p => p.verticalId === context.state.activeVerticalId)
      : PRODUCTS;
  }, [context.state.user, context.state.activeVerticalId]);

  // 🔐 MEMBER ACCESS GATE
  // If no user is logged in, show the Restricted Access view
  if (!context.state.user) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-6 relative py-20 overflow-hidden">
        {/* Background Elements for Gated View */}
        <div className="absolute top-0 right-0 p-20 opacity-[0.05] pointer-events-none">
          <TempleOutline className="w-96 h-96" />
        </div>
        <div className="absolute bottom-0 left-0 p-20 opacity-[0.05] pointer-events-none rotate-180">
          <TempleOutline className="w-96 h-96" />
        </div>

        <div className="relative z-10 w-full max-w-2xl fade-in-ritual">
          <SacredFrame className="bg-[#1A0303]/98 p-12 md:p-16 shadow-4xl border-[#C5A059]/30 backdrop-blur-3xl text-center">
            <div className="w-20 h-20 bg-[#C5A059]/10 rounded-full flex items-center justify-center mx-auto mb-10 border border-[#C5A059]/20">
              <Lock size={32} className="text-[#C5A059]" />
            </div>

            <h2 className="h1-sacred text-3xl md:text-4xl metallic-gold-text mb-6 glow-gold-metallic">Private Sourcing Access</h2>
            <div className="sandalwood-divider w-24 mx-auto mb-8 opacity-30"></div>

            <p className="body-sacred text-lg text-[#E6D5B8]/80 leading-relaxed font-light mb-12 max-w-lg mx-auto">
              Our wholesale catalog, verified margins, and inventory data are available exclusively to registered community partners.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button
                onClick={() => window.location.hash = '/login'}
                className="cta-gold px-12 py-5 text-[0.7rem] w-full sm:w-auto"
              >
                Partner Login
              </button>
              <button
                onClick={() => window.location.hash = '/register'}
                className="cta-outline-gold px-12 py-5 text-[0.7rem] w-full sm:w-auto flex items-center justify-center gap-3 glow-gold-cta"
              >
                <UserPlus size={14} />
                Apply as Affiliate
              </button>
            </div>

            <div className="mt-12 flex items-center justify-center gap-2 opacity-50">
              <ShieldCheck size={14} className="text-[#C5A059]" />
              <span className="label-sacred text-[0.45rem] text-[#E6D5B8] tracking-[0.2em]">Verified Community Portal</span>
            </div>
          </SacredFrame>
        </div>
      </div>
    );
  }

  // ✅ AUTHORIZED VIEW
  return (
    <div className="max-w-[1400px] mx-auto px-10 py-32 relative z-10 fade-in-ritual">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 gap-12">
        <div>
          <h2 className="h1-sacred text-4xl md:text-5xl metallic-gold-text font-bold mb-4 glow-gold-metallic">The Collection.</h2>
          <div className="sandalwood-divider w-40 mb-4 opacity-40"></div>
          <p className="label-sacred text-[0.6rem] opacity-40 text-[#E6D5B8] tracking-[0.4em] uppercase">Verified Sourcing Catalog</p>
        </div>

        <div className="flex flex-wrap gap-3 bg-[#1A0303]/80 p-2 border border-[#C5A059]/15 rounded-sm shadow-2xl backdrop-blur-xl">
          <button onClick={() => context.setActiveVertical(null)} className={`label-sacred text-[0.55rem] px-8 py-3 transition-all rounded-sm ${!context.state.activeVerticalId ? 'bg-gradient-to-br from-[#8e6c27] to-[#cf9e42] text-[#1A0303] font-black' : 'opacity-40 hover:opacity-100 hover:text-[#C5A059]'}`}>All Items</button>
          {VERTICALS.map(v => (
            <button key={v.id} onClick={() => context.setActiveVertical(v.id)} className={`label-sacred text-[0.55rem] px-8 py-3 transition-all rounded-sm ${context.state.activeVerticalId === v.id ? 'bg-gradient-to-br from-[#8e6c27] to-[#cf9e42] text-[#1A0303] font-black' : 'opacity-40 hover:opacity-100 hover:text-[#C5A059]'}`}>{v.name}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        {filtered.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
};

export default CatalogPage;
