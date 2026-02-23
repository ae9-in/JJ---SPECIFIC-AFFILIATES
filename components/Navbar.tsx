
import React from 'react';
import { Package, LayoutDashboard, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppContext();
  const { user, signOut } = useAuth();
  const cartCount = state.cart.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };
  
  return (
    <nav className="border-b border-[#C5A059]/15 py-5 px-10 sticky top-0 z-50 bg-[#1A0303]/90 backdrop-blur-2xl">
      <div className="max-w-[1400px] mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
          {/* Secondary Brand Icon: Temple Marker */}
          <div className="opacity-90 group-hover:opacity-100 transition-opacity duration-300">
            <svg 
              viewBox="0 0 24 24" 
              fill="none" 
              className="w-6 h-6 text-[#C5A059]" 
              stroke="currentColor" 
              strokeWidth="1.2"
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M4 21H20" />
              <path d="M6 21V12L12 4L18 12V21" />
              <path d="M12 4V2" />
              <path d="M12 15V18" />
              <path d="M6 12H18" />
            </svg>
          </div>

          <div className="flex flex-col items-start">
            <span className="h1-sacred text-xl metallic-gold-text uppercase leading-none tracking-tight transition-transform group-hover:scale-[1.02]">Jaya Janardhana</span>
            <span className="label-sacred text-[0.45rem] opacity-40 mt-1 tracking-[0.4em] text-[#E6D5B8]">Partner Network</span>
          </div>
        </div>

        <div className="hidden lg:flex items-center space-x-10">
          <button onClick={() => navigate('/')} className="label-sacred text-[0.6rem] text-[#E6D5B8]/80 hover:text-[#C5A059] transition-all tracking-[0.2em]">Home</button>
          <button onClick={() => navigate('/about')} className="label-sacred text-[0.6rem] text-[#E6D5B8]/80 hover:text-[#C5A059] transition-all tracking-[0.2em]">About Us</button>
          
          {/* Conditional Catalog Link */}
          <button onClick={() => navigate('/catalog')} className="label-sacred text-[0.6rem] text-[#E6D5B8]/50 hover:text-[#C5A059] transition-all tracking-[0.2em] flex items-center gap-2">
            Catalog 
            {!user && <Lock size={10} className="opacity-50" />}
          </button>
          
          <button onClick={() => navigate('/margins')} className="label-sacred text-[0.6rem] text-[#E6D5B8]/50 hover:text-[#C5A059] transition-all tracking-[0.2em]">Margins</button>
        </div>

        <div className="flex items-center space-x-6">
          {user ? (
             <>
               <button onClick={() => navigate('/dashboard')} className="label-sacred text-[0.55rem] text-[#C5A059] flex items-center gap-2 border border-[#C5A059]/30 px-5 py-2 hover:bg-[#C5A059]/10 transition-all">
                 <LayoutDashboard size={14} /> Portal
               </button>
               <button onClick={() => navigate('/cart')} className="relative text-[#C5A059] p-2 bg-[#1A0303]/40 border border-[#C5A059]/20 hover:border-[#C5A059]/50 transition-all">
                  <Package size={18} />
                  {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-[#C5A059] text-[#1A0303] text-[9px] font-bold px-1.5 py-0.5 rounded-full">{cartCount}</span>}
               </button>
               <button onClick={handleLogout} className="label-sacred text-[0.55rem] text-[#E6D5B8]/70 hover:text-red-400 transition-all font-bold tracking-[0.2em]">Logout</button>
             </>
          ) : (
            <>
              <button onClick={() => navigate('/login')} className="label-sacred text-[0.55rem] text-[#E6D5B8]/70 hover:text-[#C5A059] transition-all font-bold tracking-[0.2em]">Login</button>
              <button onClick={() => navigate('/register')} className="cta-outline-gold px-7 py-2 text-[0.55rem]">Apply</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
