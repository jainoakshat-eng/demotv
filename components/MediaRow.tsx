
import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { MediaItem } from '../types';

interface MediaRowProps {
  title: string;
  items: MediaItem[];
  onItemClick: (item: MediaItem) => void;
}

const MediaRow: React.FC<MediaRowProps> = ({ title, items, onItemClick }) => {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="space-y-4 my-8 relative group/row px-4 md:px-12">
      <h2 className="text-2xl font-semibold text-white mb-4 group-hover/row:text-red-500 transition-colors cursor-pointer">
        {title}
      </h2>

      <div className="relative group">
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-40 bg-black/50 hover:bg-black/70 w-12 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-r border-r border-white/10"
        >
          <ChevronLeft className="w-8 h-8 text-white" />
        </button>

        <div 
          ref={rowRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-8 pt-4 px-2 -mx-2 snap-x"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {items.map((item) => (
            <div 
              key={item.id}
              className="flex-none w-[200px] md:w-[280px] snap-start"
            >
              <div 
                onClick={() => onItemClick(item)}
                className="w-full aspect-video relative rounded-md overflow-hidden bg-zinc-800 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-red-900/20 group/card z-10 hover:z-20"
              >
                <img 
                  src={item.thumbnailUrl} 
                  alt={item.title} 
                  className="w-full h-full object-cover transition-opacity duration-300 group-hover/card:opacity-80"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                   {/* Rating Removed */}
                   <div className="flex items-center gap-2 text-[10px] text-gray-300">
                      <span>{item.year}</span>
                   </div>
                </div>
              </div>
              <h3 className="mt-2 text-sm font-medium text-gray-200 truncate px-1 cursor-pointer hover:text-white" onClick={() => onItemClick(item)}>
                {item.title}
              </h3>
            </div>
          ))}
        </div>

        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-40 bg-black/50 hover:bg-black/70 w-12 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-l border-l border-white/10"
        >
          <ChevronRight className="w-8 h-8 text-white" />
        </button>
      </div>
    </div>
  );
};

export default MediaRow;
