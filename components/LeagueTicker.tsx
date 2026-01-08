import React, { useMemo } from 'react';
import { LEAGUES } from '../constants';

export const LeagueTicker: React.FC = () => {
  const items = useMemo(() => [...LEAGUES, ...LEAGUES, ...LEAGUES], []);

  return (
    <div className="w-full overflow-hidden py-10 relative">
      <div className="absolute inset-y-0 left-0 w-24 md:w-48 bg-gradient-to-r from-[#080808] to-transparent z-10"></div>
      <div className="absolute inset-y-0 right-0 w-24 md:w-48 bg-gradient-to-l from-[#080808] to-transparent z-10"></div>
      <div className="flex whitespace-nowrap animate-marquee">
        {items.map((league, idx) => (
          <div key={`${league.id}-${idx}`} className="flex items-center gap-6 mx-8 md:mx-16 opacity-20 hover:opacity-100 transition-opacity grayscale hover:grayscale-0">
            <img src={league.logo} alt={league.name} className="h-8 md:h-14 w-auto object-contain" />
            <span className="font-oswald text-sm md:text-xl">{league.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
