import React from 'react';

interface NavProps {
  onReset: () => void;
}

export const Nav: React.FC<NavProps> = ({ onReset }) => (
  <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10 px-4 py-2 md:px-12 md:py-6 flex items-center justify-between safe-top">
    <div className="flex items-center cursor-pointer clickable" onClick={onReset}>
      <img
        src="https://storage.googleapis.com/jerseyswap/logos/logo.png"
        className="h-7 md:h-12 w-auto object-contain drop-shadow-lg"
        alt="JerseySwap Pro Logo"
      />
    </div>
    <button
      onClick={onReset}
      className="bg-white text-black text-[10px] md:text-xs font-oswald px-4 md:px-8 py-2 md:py-3 rounded-full uppercase tracking-wider active:bg-[#00ff00] transition-colors"
      aria-label="Reset App"
    >
      RESET
    </button>
  </nav>
);
