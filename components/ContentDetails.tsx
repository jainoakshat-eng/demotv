
import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Download, Plus, ThumbsUp, ThumbsDown, Film, Check, Crown, ArrowLeft, Gem } from 'lucide-react';
import { MediaItem, Episode } from '../types';

interface ContentDetailsProps {
  item: MediaItem;
  onClose: () => void;
  onPlay: (item: MediaItem, episode?: Episode) => void;
  similarContent: MediaItem[];
  onSimilarClick: (item: MediaItem) => void;
}

const ContentDetails: React.FC<ContentDetailsProps> = ({ item, onClose, onPlay, similarContent, onSimilarClick }) => {
  const [addedToWatchlist, setAddedToWatchlist] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // LOGIC: Set to 'true' so everyone is Premium by default (until login system is added).
  // Change this to 'false' to test Free User restrictions (Crown icon + Upgrade Modal).
  const isUserPremium = true;

  // Prevent scrolling on body when full screen details are open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const showNotification = (msg: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setNotification(msg);
    timeoutRef.current = setTimeout(() => {
        setNotification(null);
    }, 3000);
  };

  const handleWatchlistToggle = () => {
      const newState = !addedToWatchlist;
      setAddedToWatchlist(newState);
      if (newState) {
          showNotification("Added to watchlist");
      } else {
          showNotification("Removed from watchlist");
      }
  };

  const handleLikeToggle = () => {
      const newState = !isLiked;
      setIsLiked(newState);
      if (newState) setIsDisliked(false);
      if (newState) {
          showNotification("We will suggest you more like this");
      }
  };

  const handleDislikeToggle = () => {
      const newState = !isDisliked;
      setIsDisliked(newState);
      if (newState) setIsLiked(false);
      if (newState) {
          showNotification("Thanks for the feedback");
      }
  };

  const isSeries = item.type === 'series';

  // Get primary download link logic
  const effectiveDownloadUrl = item.downloadUrl || (isSeries && item.episodes && item.episodes.length > 0 ? item.episodes[0].downloadUrl : undefined);
  const effectivePremiumDownloadUrl = item.premiumDownloadUrl || (isSeries && item.episodes && item.episodes.length > 0 ? item.episodes[0].premiumDownloadUrl : undefined);

  // LOGIC: Determine final download URL based on user status
  // 1. Premium User: Always gets the best link (Premium link if available, else Normal).
  // 2. Free User: Gets Normal Link. (If Premium Content, this link might be hidden/locked by UI logic below).
  const finalDownloadUrl = (isUserPremium && effectivePremiumDownloadUrl) 
    ? effectivePremiumDownloadUrl 
    : effectiveDownloadUrl;

  // LOGIC: Locked State for Button
  // Content is "Locked" if it is Premium AND the User is NOT Premium.
  const isContentLocked = item.isPremium && !isUserPremium;

  // LOGIC: Button Styling
  // 1. Locked (Free user looking at Premium content): Premium Style (Crown).
  // 2. Unlocked (Premium User OR Normal Content): Normal Style (Download Icon).
  const showPremiumStyle = isContentLocked;

  const handleDownloadClick = (e: React.MouseEvent) => {
    if (isContentLocked) {
      e.preventDefault();
      setShowUpgradeModal(true);
    }
    // Else: Allow default anchor behavior (download)
  };

  // Reusable Action Buttons (Trailer & Download)
  const renderActionButtons = () => (
    <div className="flex flex-col gap-4">
        {/* Trailer Button - Conditional */}
        {item.trailerUrl && (
            <a 
                href={item.trailerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 bg-zinc-800 hover:bg-zinc-700 text-white w-full py-4 rounded-xl font-bold text-lg transition-colors border border-zinc-700 hover:border-zinc-600"
            >
                <Film className="w-6 h-6" />
                Watch Trailer
            </a>
        )}

        {/* Download Button */}
        <a 
            href={isContentLocked ? '#' : (finalDownloadUrl || "#")}
            target={isContentLocked ? undefined : "_blank"}
            rel="noopener noreferrer"
            onClick={handleDownloadClick}
            className={`flex items-center justify-center gap-3 w-full py-4 rounded-xl font-bold text-lg transition-colors cursor-pointer ${
                showPremiumStyle 
                ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]' 
                : 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-lg'
            }`}
        >
            {showPremiumStyle ? <Crown className="w-6 h-6 fill-black" /> : <Download className="w-6 h-6" />}
            Download Now
        </a>
    </div>
  );

  return (
    // FULL SCREEN CONTAINER
    <div className="fixed inset-0 z-[60] bg-[#18181b] overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-300 w-full h-full">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[80] bg-zinc-800 text-white px-6 py-3 rounded-full shadow-2xl border border-zinc-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-300">
            <Check className="w-4 h-4 text-green-500" />
            <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Upgrade Modal Overlay */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setShowUpgradeModal(false)} />
           <div className="relative bg-zinc-900 border border-amber-500/30 w-full max-w-md p-8 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.2)] animate-in zoom-in-95 duration-200 text-center">
              <button onClick={() => setShowUpgradeModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
              
              <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                 <Gem className="w-10 h-10 text-amber-500" />
              </div>
              
              <h2 className="text-2xl font-black text-white mb-2">Unlock Premium Access</h2>
              <p className="text-gray-400 mb-8 leading-relaxed">
                Get instant access to <strong>{item.title}</strong> and hundreds of other premium titles in 4K quality.
              </p>

              <a 
                href="https://t.me/least_tv_bot" 
                target="_blank" 
                rel="noreferrer"
                className="block w-full py-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold text-lg rounded-xl hover:scale-[1.02] transition-transform shadow-lg shadow-amber-900/20"
              >
                Get Premium Now
              </a>
           </div>
        </div>
      )}

      {/* Back Button - Fixed position Top Left */}
      <button 
        onClick={onClose}
        className="fixed top-4 left-4 z-[80] bg-black/60 hover:bg-black/80 p-2 rounded-full text-white transition-all duration-300 backdrop-blur-sm group"
      >
        <ArrowLeft className="w-8 h-8 group-hover:-translate-x-1 transition-transform" />
      </button>

      {/* Main Content Wrapper */}
      <div className="w-full max-w-7xl mx-auto pb-24 bg-[#18181b] min-h-screen pt-20 px-6 md:px-12">
        
        <div className="flex flex-col md:flex-row gap-8 lg:gap-16">
            
            {/* LEFT COLUMN: Image & Actions */}
            <div className="w-full md:w-[350px] lg:w-[450px] flex-shrink-0 flex flex-col gap-6">
                
                {/* Image Card */}
                <div className="w-full aspect-video rounded-xl overflow-hidden shadow-2xl bg-zinc-900 border border-zinc-800 relative group">
                    <img 
                      src={item.thumbnailUrl} 
                      alt={item.title} 
                      className="w-full h-full object-cover" 
                    />
                    {item.isPremium && (
                        <div className="absolute top-2 right-2 bg-amber-500 text-black p-1.5 rounded-lg z-20">
                            <Crown className="w-5 h-5 fill-black font-bold" strokeWidth={2.5} />
                        </div>
                    )}
                </div>

                {/* Interaction Buttons (Left Side) */}
                <div className="flex items-center justify-between px-4 py-2 bg-zinc-900/50 rounded-xl border border-zinc-800">
                    <button 
                        onClick={handleWatchlistToggle}
                        className="flex flex-col items-center gap-1 group transition-colors"
                    >
                        <div className={`p-2.5 rounded-full border-2 transition-all ${addedToWatchlist ? 'bg-white border-white text-black' : 'border-zinc-700 text-gray-400 group-hover:border-white group-hover:text-white'}`}>
                            {addedToWatchlist ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 group-hover:text-gray-300">
                            Watchlist
                        </span>
                    </button>

                    <button 
                        onClick={handleLikeToggle}
                        className="flex flex-col items-center gap-1 group transition-colors"
                    >
                        <div className={`p-2.5 rounded-full border-2 transition-all ${isLiked ? 'bg-white border-white text-black' : 'border-zinc-700 text-gray-400 group-hover:border-white group-hover:text-white'}`}>
                            <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-black' : ''}`} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 group-hover:text-gray-300">
                            Like
                        </span>
                    </button>

                    <button 
                        onClick={handleDislikeToggle}
                        className="flex flex-col items-center gap-1 group transition-colors"
                    >
                        <div className={`p-2.5 rounded-full border-2 transition-all ${isDisliked ? 'bg-zinc-700 border-zinc-700 text-white' : 'border-zinc-700 text-gray-400 group-hover:border-white group-hover:text-white'}`}>
                            <ThumbsDown className={`w-5 h-5 ${isDisliked ? 'fill-white' : ''}`} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 group-hover:text-gray-300">
                            Dislike
                        </span>
                    </button>
                </div>

                {/* Actions (Trailer & Download) - Desktop Only */}
                <div className="hidden md:block">
                   {renderActionButtons()}
                </div>
            </div>

            {/* RIGHT COLUMN: Details */}
            <div className="flex-1 flex flex-col gap-6">
                
                {/* 1. Title - Yellow & Thinner Font */}
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-yellow-500 leading-[1.1] tracking-tight">
                    {item.title}
                </h1>

                {/* 2. Series/Movie Badge */}
                <div className="flex items-center gap-3">
                   <span className="bg-[#27272a] text-gray-300 px-5 py-2 rounded-lg text-base font-medium">
                      {item.type === 'series' ? 'Series' : 'Movie'}
                   </span>
                   {item.isPremium && (
                      <span className="bg-amber-500/20 text-amber-500 px-5 py-2 rounded-lg text-base font-medium flex items-center gap-1 border border-amber-500/30">
                        <Crown className="w-4 h-4" /> Premium
                      </span>
                   )}
                </div>

                {/* 3. Description Header and Text - Header White, Text Dark */}
                <div className="mt-2">
                    <h3 className="text-2xl font-bold text-white mb-3">Description</h3>
                    <p className="text-[#A3A3A5] text-lg leading-relaxed">
                        {item.description}
                    </p>
                </div>

                {/* 4. Metadata List - Bullet Style & Custom Label Color */}
                <div className="flex flex-col gap-3 mt-2">
                    
                    <div className="flex items-center gap-2 text-lg">
                        <span className="text-zinc-600">•</span>
                        <span className="text-[#A3A3A5]">Year :</span>
                        <span className="text-white font-bold">{item.year}</span>
                    </div>

                    <div className="flex items-center gap-2 text-lg">
                        <span className="text-zinc-600">•</span>
                        <span className="text-[#A3A3A5]">Language :</span>
                        <span className="text-white font-bold">{item.language || 'N/A'}</span>
                    </div>

                    {/* Conditional Subtitles */}
                    {item.subtitles && item.subtitles !== 'None' && (
                        <div className="flex items-center gap-2 text-lg">
                            <span className="text-zinc-600">•</span>
                            <span className="text-[#A3A3A5]">Subtitles :</span>
                            <span className="text-white font-bold">{item.subtitles}</span>
                        </div>
                    )}

                    <div className="flex items-center gap-2 text-lg">
                        <span className="text-zinc-600">•</span>
                        <span className="text-[#A3A3A5]">{item.type === 'series' ? 'Avg Duration :' : 'Duration :'}</span>
                        <span className="text-white font-bold">{item.duration || 'N/A'}</span>
                    </div>

                    {isSeries && (
                        <div className="flex items-center gap-2 text-lg">
                            <span className="text-zinc-600">•</span>
                            <span className="text-[#A3A3A5]">Total Episodes :</span>
                            <span className="text-white font-bold">
                                {(() => {
                                   const count = item.totalEpisodes || (item.episodes ? item.episodes.length : 0);
                                   if (!count) return 'N/A';
                                   return count < 10 ? `0${count}` : count;
                                })()}
                            </span>
                        </div>
                    )}
                </div>

                {/* Actions (Trailer & Download) - Mobile Only (At bottom of Right Column) */}
                <div className="block md:hidden mt-4">
                   {renderActionButtons()}
                </div>

            </div>
        </div>

        {/* Similar Content Section - Bottom Full Width */}
        {similarContent.length > 0 && (
            <div className="pt-12 mt-12 border-t border-zinc-800">
                <h3 className="text-2xl font-bold text-white mb-6">More Like This</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
                    {similarContent.map((sim) => (
                        <div 
                            key={sim.id} 
                            onClick={() => onSimilarClick(sim)} 
                            className={`group relative flex flex-col bg-[#0d0d0f] rounded-xl overflow-hidden transition-all duration-300 active:scale-[0.98] cursor-pointer hover:z-30
                                ${sim.isPremium 
                                    ? 'border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.1)] hover:shadow-[0_0_25px_rgba(245,158,11,0.25)] hover:border-amber-400/50' 
                                    : 'border border-zinc-800 hover:border-zinc-600 hover:shadow-2xl'
                                }
                            `}
                        >
                            <div className="relative aspect-video overflow-hidden rounded-t-xl">
                                <img 
                                  src={sim.thumbnailUrl} 
                                  alt={sim.title} 
                                  className="w-full h-full object-cover opacity-90 transition-all duration-500 group-hover:opacity-60 group-hover:blur-[2px] group-hover:scale-110" 
                                />
                                
                                {sim.isPremium && (
                                    <div className="absolute inset-0 pointer-events-none z-0">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-100/10 to-transparent animate-shine-premium" style={{ width: '200%', left: '-100%' }} />
                                    </div>
                                )}

                                {/* Hover Play Button */}
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 bg-black/20">
                                    <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg shadow-yellow-900/20 transform scale-0 group-hover:scale-100 transition-transform duration-300">
                                        <Play className="w-5 h-5 text-black fill-black ml-0.5" />
                                    </div>
                                </div>

                                {sim.isPremium && (
                                    <div className="absolute top-2 right-2 bg-amber-500 text-black p-1.5 rounded-lg shadow-[0_0_15px_rgba(245,158,11,0.6)] z-20 overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent animate-shine z-10" />
                                        <Crown className="w-4 h-4 fill-black font-bold relative z-20" strokeWidth={2.5} />
                                    </div>
                                )}
                            </div>
                            
                            <div className="p-3 bg-[#0d0d0f] relative z-20">
                                <h4 className="font-bold text-gray-200 group-hover:text-yellow-500 truncate transition-colors text-sm">{sim.title}</h4>
                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                    <span>{sim.year}</span>
                                    <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                                    <span className="capitalize">{sim.type}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default ContentDetails;
