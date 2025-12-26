
import React from 'react';
import { Play, Info, Crown, Film } from 'lucide-react';
import { MediaItem } from '../types';

interface HeroProps {
  item: MediaItem;
  onPlay: (item: MediaItem) => void;
  onMoreInfo: (item: MediaItem) => void;
}

const Hero: React.FC<HeroProps> = ({ item, onPlay, onMoreInfo }) => {
  return (
    <div className="relative w-full h-[85vh] overflow-hidden">
      {/* Background Image/Gradient */}
      <div className="absolute inset-0">
        <img 
          src={item.thumbnailUrl} 
          alt={item.title} 
          className="w-full h-full object-cover"
        />
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-16">
          <div className="max-w-2xl space-y-6 animate-fade-in-up">
            <div className="flex flex-wrap items-center gap-3 mb-2">
               {/* Removed Original Badge */}
               {item.isPremium && (
                 <span className="flex items-center gap-1 bg-amber-500/20 border border-amber-500/50 text-amber-400 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide">
                   <Crown className="w-3 h-3" /> Premium
                 </span>
               )}
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tight drop-shadow-xl">
              {item.title}
            </h1>
            
            <div className="flex items-center gap-4 text-sm md:text-base text-gray-300 font-medium">
              {/* Rating Removed */}
              <span>{item.year}</span>
              <span className="border border-gray-500 px-1 rounded text-xs">HD</span>
            </div>

            <p className="text-gray-300 text-lg md:text-xl line-clamp-3 drop-shadow-md max-w-xl">
              {item.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              {/* Play Button Removed */}
              
              {item.trailerUrl && (
                  <a 
                    href={item.trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 bg-zinc-800/80 hover:bg-zinc-700 text-white px-8 py-3 rounded font-bold text-lg backdrop-blur-sm transition-colors"
                  >
                    <Film className="w-6 h-6" />
                    Trailer
                  </a>
              )}

              <button 
                onClick={() => onMoreInfo(item)}
                className="flex items-center gap-3 bg-gray-600/70 hover:bg-gray-600/50 text-white px-8 py-3 rounded font-bold text-lg backdrop-blur-sm transition-colors"
              >
                <Info className="w-6 h-6" />
                More Info
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
