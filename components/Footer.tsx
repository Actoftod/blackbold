import React from 'react';

export const Footer: React.FC = () => (
  <footer className="py-8 px-4 md:px-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-[9px] md:text-[11px] text-zinc-600 uppercase tracking-[0.2em] font-bold gap-6">
    <div className="flex gap-8">
      <span className="opacity-40 tracking-normal font-oswald italic">© 2025 JS PRO</span>
      <a href="#" className="hover:text-white transition-colors py-2 font-oswald italic">Privacy</a>
      <a href="#" className="hover:text-white transition-colors py-2 font-oswald italic">Terms</a>
    </div>
    <div className="flex items-center gap-4">
      <div className="flex gap-1.5">
        <div className="w-1.5 h-1.5 bg-[#00ff00] rounded-full animate-pulse"></div>
        <div className="w-1.5 h-1.5 bg-[#00ff00] rounded-full animate-pulse [animation-delay:200ms]"></div>
      </div>
      <span className="opacity-60 font-oswald italic tracking-wider">NEURAL LINK ACTIVE</span>
    </div>
  </footer>
);
