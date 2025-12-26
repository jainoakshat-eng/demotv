
import React, { useState, useEffect } from 'react';
import { ArrowLeft, List, X, Download, Crown } from 'lucide-react';
import { MediaItem, Episode } from '../types';

interface VideoPlayerProps {
  item: MediaItem;
  initialEpisode?: Episode;
  onClose: () => void;
  theme: 'red' | 'blue';
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ item, initialEpisode, onClose, theme }) => {
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [showEpisodeList, setShowEpisodeList] = useState(true);

  // LOGIC: Set to 'true' so everyone is Premium by default (until login system is added).
  // Change this to 'false' to test Free User restrictions.
  const isUserPremium = true;

  const isRed = theme === 'red';
  const activeBorder = isRed ? 'border-red-500/50' : 'border-blue-500/50';
  const activeText = isRed ? 'text-red-400' : 'text-blue-400';

  // Initialize episode
  useEffect(() => {
    if (item.type === 'series' && item.episodes && item.episodes.length > 0) {
      if (initialEpisode) {
        setCurrentEpisode(initialEpisode);
      } else {
        setCurrentEpisode(item.episodes[0]);
      }
    }
  }, [item, initialEpisode]);

  // Determine current video source
  const rawVideoSource = item.type === 'series' && currentEpisode 
    ? currentEpisode.videoUrl 
    : item.videoUrl;

  // Determine Download URLs for the specific episode/movie
  const currentDownloadUrl = item.type === 'series' && currentEpisode
    ? currentEpisode.downloadUrl
    : item.downloadUrl;
  
  const currentPremiumDownloadUrl = item.type === 'series' && currentEpisode
    ? currentEpisode.premiumDownloadUrl
    : item.premiumDownloadUrl;

  // LOGIC: Determine final download link
  // If user is premium, they get the best link.
  // If user is free, they get the standard link (unless locked).
  const finalDownloadLink = (isUserPremium && currentPremiumDownloadUrl)
    ? currentPremiumDownloadUrl
    : currentDownloadUrl;

  // LOGIC: Locked State
  const isContentLocked = item.isPremium && !isUserPremium;

  const currentTitle = item.type === 'series' && currentEpisode
    ? `${item.title}: ${currentEpisode.title}`
    : item.title;

  // Helper: Detect Google Drive Links and convert to Embed URL
  const getGoogleDriveEmbedUrl = (url: string | undefined) => {
    if (!url) return null;
    if (url.includes('drive.google.com')) {
      // Extract ID from /d/ID/ or id=ID
      const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
      }
    }
    return null;
  };

  const driveEmbedUrl = getGoogleDriveEmbedUrl(rawVideoSource);

  const handleDownloadClick = (e: React.MouseEvent) => {
    if (isContentLocked) {
      e.preventDefault();
      alert("This content is Premium. Please upgrade to download.");
      // In a real app, this would trigger the same UpgradeModal as ContentDetails
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex">
      {/* Video Area */}
      <div className={`relative flex-1 bg-black flex items-center justify-center transition-all duration-300 ${showEpisodeList && item.type === 'series' ? 'mr-0 md:mr-80' : ''}`}>
        
        {/* Top Controls Overlay */}
        <div className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-20 bg-gradient-to-b from-black/90 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-auto">
          <div className="flex items-center gap-4">
            <button 
                onClick={onClose}
                className="bg-zinc-800/50 hover:bg-zinc-700 p-2 rounded-full backdrop-blur text-white transition-colors"
            >
                <ArrowLeft className="w-8 h-8" />
            </button>
            <div>
                <h1 className="text-xl font-bold text-white shadow-black drop-shadow-lg">{currentTitle}</h1>
                <p className="text-sm text-gray-300 shadow-black drop-shadow-lg">
                    {item.genre[0]}
                    {item.type === 'series' && currentEpisode && ` • Ep ${currentEpisode.episodeNumber}`}
                </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
             {/* Single Consolidated Download Button with Premium Logic */}
             {(finalDownloadLink || isContentLocked) && (
               <a 
                 href={isContentLocked ? '#' : finalDownloadLink}
                 target={isContentLocked ? undefined : "_blank"}
                 rel="noopener noreferrer"
                 onClick={handleDownloadClick}
                 className={`px-4 py-2 rounded-lg backdrop-blur text-white transition-colors flex items-center gap-2 
                    ${isContentLocked ? 'bg-amber-600/50 hover:bg-amber-600' : 'bg-zinc-800/50 hover:bg-zinc-700'}
                 `}
                 title={isContentLocked ? "Premium Only" : "Download Video"}
               >
                 {isContentLocked ? <Crown className="w-5 h-5 fill-white" /> : <Download className="w-5 h-5" />}
                 <span className="hidden sm:inline">{isContentLocked ? 'Premium' : 'Download'}</span>
               </a>
             )}

             {/* Toggle Episodes Button (Only for Series) */}
             {item.type === 'series' && (
                <button 
                  onClick={() => setShowEpisodeList(!showEpisodeList)}
                  className="bg-zinc-800/50 hover:bg-zinc-700 px-4 py-2 rounded-lg backdrop-blur text-white transition-colors flex items-center gap-2"
                >
                    {showEpisodeList ? <X className="w-5 h-5" /> : <List className="w-5 h-5" />}
                    <span className="hidden sm:inline">{showEpisodeList ? 'Hide Episodes' : 'Episodes'}</span>
                </button>
             )}
          </div>
        </div>

        {/* The Player Logic */}
        {driveEmbedUrl ? (
             // Google Drive Embed Player
             <iframe 
               src={driveEmbedUrl}
               className="w-full h-full max-h-screen border-none"
               allow="autoplay; encrypted-media; fullscreen"
               allowFullScreen
               title="Video Player"
             />
        ) : rawVideoSource ? (
             // Standard Direct File Player (mp4, webm, blob)
             <video 
             key={rawVideoSource} // Force reload on source change
             controls 
             autoPlay 
             className="w-full h-full max-h-screen object-contain"
             src={rawVideoSource}
           >
             Your browser does not support the video tag.
           </video>
        ) : (
           // Fallback Placeholder
           <video 
             controls 
             autoPlay 
             className="w-full h-full max-h-screen object-contain"
             poster={item.thumbnailUrl}
           >
             <source src="http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" type="video/mp4" />
             Your browser does not support the video tag.
           </video>
        )}
      </div>

      {/* Episode Sidebar */}
      {item.type === 'series' && item.episodes && (
          <div className={`fixed right-0 top-0 bottom-0 w-80 bg-zinc-900 border-l border-zinc-800 transform transition-transform duration-300 z-30 flex flex-col ${showEpisodeList ? 'translate-x-0' : 'translate-x-full'}`}>
              <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
                  <h3 className="font-bold text-lg text-white">Episodes</h3>
                  <button onClick={() => setShowEpisodeList(false)} className="md:hidden text-gray-400">
                      <X className="w-6 h-6" />
                  </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin scrollbar-thumb-zinc-700">
                  {item.episodes.map((ep) => (
                      <div 
                        key={ep.id}
                        onClick={() => setCurrentEpisode(ep)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors flex gap-3 ${
                            currentEpisode?.id === ep.id 
                            ? `bg-zinc-800 border ${activeBorder}` 
                            : 'hover:bg-zinc-800 border border-transparent'
                        }`}
                      >
                          <div className="w-24 h-14 bg-black rounded overflow-hidden flex-shrink-0 relative">
                             <img src={item.thumbnailUrl} className="w-full h-full object-cover opacity-70" alt={`Ep ${ep.episodeNumber}`} />
                             <div className="absolute inset-0 flex items-center justify-center">
                                 <span className="text-xs font-bold text-white bg-black/50 px-1 rounded">{ep.episodeNumber}</span>
                             </div>
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-center">
                              <h4 className={`text-sm font-medium truncate ${currentEpisode?.id === ep.id ? activeText : 'text-gray-200'}`}>
                                  {ep.title}
                              </h4>
                              <p className="text-xs text-gray-500">{ep.duration || '45m'}</p>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}
    </div>
  );
};

export default VideoPlayer;
