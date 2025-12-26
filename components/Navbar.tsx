
import React from 'react';
import { Layers } from 'lucide-react';

interface NavbarProps {
  onLogoClick: () => void;
  children?: React.ReactNode;
  theme: 'red' | 'blue';
}

const Navbar: React.FC<NavbarProps> = ({ onLogoClick, children, theme }) => {
  const isRed = theme === 'red';
  
  return (
    <nav className="w-full bg-black py-4 px-4 md:px-8 border-b border-zinc-800">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Top Left: Logo & Subtitle */}
        <button onClick={onLogoClick} className="flex items-center gap-3 group text-left shrink-0 md:ml-12">
          <div className={`bg-[#1a1c23] p-2 rounded-xl border border-white/10 shadow-lg transition-colors relative overflow-hidden ${isRed ? 'group-hover:border-red-500/50' : 'group-hover:border-blue-500/50'}`}>
            <div className={`absolute inset-0 blur-md rounded-xl ${isRed ? 'bg-red-500/10' : 'bg-blue-500/10'}`}></div>
            <Layers className="w-6 h-6 text-white relative z-10" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl md:text-3xl font-black tracking-tighter leading-none flex items-center gap-1">
              <span className="text-white uppercase">Least</span>
              <span className={`uppercase drop-shadow-[0_0_10px_rgba(255,255,255,0.2)] ${isRed ? 'text-red-600' : 'text-blue-600'}`}>TV</span>
            </h1>
            <span className={`text-[10px] font-bold text-zinc-500 tracking-[0.4em] mt-1 uppercase transition-colors hidden md:block ${isRed ? 'group-hover:text-red-500' : 'group-hover:text-blue-500'}`}>
              Premium Media Hub
            </span>
          </div>
        </button>

        {/* Right Side: Search & Profile (Passed as children) */}
        <div className="w-full md:w-auto flex items-center justify-end gap-3">
          {children}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
