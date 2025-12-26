
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { X, Upload, Calendar, Clock, Globe, Type as TypeIcon, Hash, Link, Download, Crown, Film, Save, Search, Plus, ChevronDown, Check, ListFilter, Baby } from 'lucide-react';
import { MediaItem, Episode } from '../types';
import { generateMediaMetadata } from '../services/gemini';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (item: MediaItem) => void;
  initialData?: MediaItem | null;
  availableItems?: MediaItem[]; // List of other items for "More Like This"
  theme: 'red' | 'blue';
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload, initialData, availableItems = [], theme }) => {
  // Form State
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'series' | 'movie'>('series');
  const [isPremium, setIsPremium] = useState(false);
  const [isKids, setIsKids] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  
  // Generic Media URLs
  const [downloadUrl, setDownloadUrl] = useState(''); // Normal User Link
  const [premiumDownloadUrl, setPremiumDownloadUrl] = useState(''); // Premium User Link

  const [description, setDescription] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [duration, setDuration] = useState(''); 
  
  const [language, setLanguage] = useState('Hindi');
  const [subtitles, setSubtitles] = useState('None');
  const [totalEpisodes, setTotalEpisodes] = useState<string>(''); 
  
  // Auxiliary State
  const [genreInput, setGenreInput] = useState(''); 
  const [rating, setRating] = useState<number>(7.0); // Internal default, removed from UI
  
  // Dropdown States
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);
  const [isCustomLang, setIsCustomLang] = useState(false);
  const [isCustomSub, setIsCustomSub] = useState(false);

  const typeRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);

  // Recommendation State
  const [similarContentIds, setSimilarContentIds] = useState<string[]>([]);
  const [recSearchQuery, setRecSearchQuery] = useState('');

  const isRed = theme === 'red';
  const accentText = isRed ? 'text-red-500' : 'text-blue-500';
  const accentTextHover = isRed ? 'hover:text-red-500' : 'hover:text-blue-500';
  const accentTextDark = isRed ? 'text-red-600' : 'text-blue-600';
  const accentBorderFocus = isRed ? 'focus:border-red-500' : 'focus:border-blue-500';
  const accentBg = isRed ? 'bg-red-600 hover:bg-red-700 shadow-red-900/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/20';
  const accentIcon = isRed ? 'text-red-600' : 'text-blue-600';

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (typeRef.current && !typeRef.current.contains(event.target as Node)) setIsTypeOpen(false);
      if (langRef.current && !langRef.current.contains(event.target as Node)) setIsLangOpen(false);
      if (subRef.current && !subRef.current.contains(event.target as Node)) setIsSubOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Initialize form
  useEffect(() => {
    if (isOpen) {
        if (initialData) {
            setTitle(initialData.title);
            setType(initialData.type);
            setIsPremium(initialData.isPremium);
            setIsKids(initialData.isKids || false);
            setImageUrl(initialData.thumbnailUrl);
            setTrailerUrl(initialData.trailerUrl || '');
            setDescription(initialData.description);
            setReleaseDate(initialData.releaseDate || '');
            setDuration(initialData.duration || '');
            setLanguage(initialData.language || 'Hindi');
            setSubtitles(initialData.subtitles || 'None');
            setGenreInput(initialData.genre.join(', '));
            setRating(initialData.rating);
            setSimilarContentIds(initialData.similarContentIds || []);
            
            // Unified URL loading
            if (initialData.type === 'movie') {
                setDownloadUrl(initialData.downloadUrl || '');
                setPremiumDownloadUrl(initialData.premiumDownloadUrl || '');
            } else {
                const epCount = initialData.totalEpisodes || (initialData.episodes?.length || 0);
                setTotalEpisodes(epCount > 0 && epCount < 10 ? `0${epCount}` : epCount.toString());
                
                if (initialData.episodes && initialData.episodes.length > 0) {
                     setDownloadUrl(initialData.episodes[0].downloadUrl || '');
                     setPremiumDownloadUrl(initialData.episodes[0].premiumDownloadUrl || '');
                } else {
                     setDownloadUrl(initialData.downloadUrl || '');
                     setPremiumDownloadUrl(initialData.premiumDownloadUrl || '');
                }
            }

            // Check if lang/sub are custom
            const defaultLangs = ['Hindi', 'English'];
            const defaultSubs = ['None', 'English'];
            
            setIsCustomLang(!defaultLangs.includes(initialData.language || 'Hindi'));
            setIsCustomSub(!defaultSubs.includes(initialData.subtitles || 'None'));

        } else {
            // Reset
            setTitle('');
            setType('series');
            setIsPremium(false);
            setIsKids(false);
            setImageUrl('');
            setTrailerUrl('');
            setDownloadUrl('');
            setPremiumDownloadUrl('');
            setDescription('');
            setReleaseDate('');
            setDuration('');
            setLanguage('Hindi');
            setSubtitles('None');
            setTotalEpisodes('');
            setGenreInput('');
            setRating(7.0);
            setSimilarContentIds([]);
            setIsCustomLang(false);
            setIsCustomSub(false);
        }
        setRecSearchQuery('');
        setIsTypeOpen(false);
        setIsLangOpen(false);
        setIsSubOpen(false);
    }
  }, [isOpen, initialData]);

  // Handle Title Blur for AI (Silent fetch)
  const handleTitleBlur = async () => {
    if (!title || initialData) return;
    try {
      const metadata = await generateMediaMetadata(title);
      if (metadata) {
        setRating(metadata.rating);
        if (!description) setDescription(metadata.description);
        if (!genreInput) setGenreInput(metadata.genres.join(', '));
      }
    } catch (error) {
      console.error("Failed to auto-fetch metadata", error);
    }
  };

  const handleEpisodeBlur = () => {
    if (totalEpisodes.length === 1 && /^\d+$/.test(totalEpisodes)) {
        setTotalEpisodes('0' + totalEpisodes);
    }
  };

  // Logic for Recommendation Search
  const filteredRecommendations = useMemo(() => {
    if (!recSearchQuery) return [];
    return availableItems.filter(item => 
       item.id !== initialData?.id &&
       !similarContentIds.includes(item.id) &&
       // Changed includes to startsWith for search logic consistency
       item.title.toLowerCase().startsWith(recSearchQuery.toLowerCase())
    ).slice(0, 5);
  }, [availableItems, recSearchQuery, similarContentIds, initialData]);

  const selectedRecommendations = useMemo(() => {
     return availableItems.filter(item => similarContentIds.includes(item.id));
  }, [availableItems, similarContentIds]);

  const toggleRecommendation = (id: string) => {
     setSimilarContentIds(prev => 
        prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
     );
     setRecSearchQuery('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    
    let finalEpisodes: Episode[] | undefined = undefined;

    // Use priority for videoUrl: Premium Link > Normal Link
    // NOTE: Always prioritizing Premium Link now since user migrated everything there
    const finalVideoUrl = premiumDownloadUrl || downloadUrl;

    if (type === 'series') {
        const count = parseInt(totalEpisodes) || 0;
        if (count > 0) {
            finalEpisodes = Array.from({ length: count }, (_, i) => ({
                id: Date.now() + i + '', 
                episodeNumber: i + 1,
                title: `Episode ${i + 1}`,
                videoUrl: finalVideoUrl, 
                downloadUrl: downloadUrl,
                premiumDownloadUrl: premiumDownloadUrl,
                duration: duration || '45m', 
                description: `Episode ${i + 1} of ${title}`
            }));
        }
    }

    const year = releaseDate ? new Date(releaseDate).getFullYear() : new Date().getFullYear();

    const newItem: MediaItem = {
      id: initialData ? initialData.id : Date.now().toString(),
      title,
      description: description || 'No description provided.',
      thumbnailUrl: imageUrl || `https://picsum.photos/seed/${title.replace(' ', '')}/500/300`,
      videoUrl: finalVideoUrl,
      downloadUrl: downloadUrl,
      premiumDownloadUrl: premiumDownloadUrl,
      trailerUrl: trailerUrl,
      episodes: finalEpisodes,
      genre: genreInput ? genreInput.split(',').map(g => g.trim()).filter(g => g) : ['Drama'],
      rating: rating,
      year: year,
      isOriginal: initialData ? initialData.isOriginal : false,
      isPremium,
      isKids,
      type: type,
      releaseDate,
      duration,
      language,
      subtitles,
      totalEpisodes: type === 'series' && totalEpisodes ? parseInt(totalEpisodes) : undefined,
      views: initialData ? initialData.views : 0,
      downloads: initialData ? initialData.downloads : 0,
      similarContentIds: similarContentIds
    };

    onUpload(newItem);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      
      {/* Changed max-w-2xl to md:max-w-4xl for wider layout on laptops */}
      <div className="relative bg-zinc-900 border border-zinc-700 w-full max-w-2xl md:max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800 shrink-0">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            {initialData ? <Save className="w-5 h-5 text-blue-500" /> : <Upload className={`w-5 h-5 ${accentText}`} />}
            {initialData ? 'Edit Content' : 'Upload Content'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 scrollbar-hide">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Row 1: Title and Type Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Title */}
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Title</label>
                    <input 
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      onBlur={handleTitleBlur}
                      placeholder="Enter Title"
                      className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                    />
                </div>

                {/* 2. Type (Dropdown) */}
                <div className="space-y-1" ref={typeRef}>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Type</label>
                    <div className="relative">
                        <button 
                            type="button"
                            onClick={() => setIsTypeOpen(!isTypeOpen)}
                            className={`w-full flex items-center justify-between bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                        >
                            <span className="capitalize">{type}</span>
                            <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isTypeOpen ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {isTypeOpen && (
                            <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#16161a] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                                {['series', 'movie'].map((opt) => (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => { setType(opt as 'series' | 'movie'); setIsTypeOpen(false); }}
                                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-800 transition-colors"
                                    >
                                        <span className={`text-sm font-medium capitalize ${type === opt ? accentTextDark : 'text-gray-400'}`}>
                                            {opt}
                                        </span>
                                        {type === opt && <Check className={`w-4 h-4 ${accentIcon}`} />}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 3. Thumbnail URL */}
            <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Thumbnail URL</label>
                <input 
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Enter Drive Url"
                  className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                />
            </div>

            {/* 4. Description */}
            <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter Description"
                  rows={3}
                  className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors resize-none`}
                />
            </div>

            {/* Row: Release Date and Duration Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 5. Release Date */}
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Release Date</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input 
                            type="date"
                            value={releaseDate}
                            onChange={(e) => setReleaseDate(e.target.value)}
                            className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors [&::-webkit-calendar-picker-indicator]:invert`}
                        />
                    </div>
                </div>
                 {/* Duration */}
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">
                        {type === 'series' ? 'Avg Duration' : 'Duration'}
                    </label>
                    <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input 
                            type="text"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            placeholder={type === 'series' ? "e.g. 45m (Avg)" : "e.g. 2h"}
                            className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                        />
                    </div>
                </div>
            </div>

            {/* Row: Language and Subtitle Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 6. Language */}
                <div className="space-y-1" ref={langRef}>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Language</label>
                    {isCustomLang ? (
                         <div className="relative">
                            <input 
                                type="text"
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                placeholder="Type Language"
                                autoFocus
                                className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                            />
                             <button 
                                type="button"
                                onClick={() => { setIsCustomLang(false); setLanguage('Hindi'); }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                            >
                                <X className="w-4 h-4" />
                            </button>
                         </div>
                    ) : (
                        <div className="relative">
                            <button 
                                type="button"
                                onClick={() => setIsLangOpen(!isLangOpen)}
                                className={`w-full flex items-center justify-between bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                            >
                                <span>{language}</span>
                                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
                            </button>
                            
                            {isLangOpen && (
                                <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#16161a] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                                    {['Hindi', 'English', 'Custom'].map((opt) => (
                                        <button
                                            key={opt}
                                            type="button"
                                            onClick={() => { 
                                                if (opt === 'Custom') {
                                                    setIsCustomLang(true);
                                                    setLanguage('');
                                                } else {
                                                    setLanguage(opt);
                                                }
                                                setIsLangOpen(false); 
                                            }}
                                            className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-800 transition-colors"
                                        >
                                            <span className={`text-sm font-medium ${language === opt ? accentTextDark : 'text-gray-400'}`}>
                                                {opt}
                                            </span>
                                            {language === opt && <Check className={`w-4 h-4 ${accentIcon}`} />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* 7. Subtitles (Optional) */}
                <div className="space-y-1" ref={subRef}>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Subtitles (Optional)</label>
                    {isCustomSub ? (
                         <div className="relative">
                            <input 
                                type="text"
                                value={subtitles}
                                onChange={(e) => setSubtitles(e.target.value)}
                                placeholder="Type Subtitles"
                                autoFocus
                                className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                            />
                            <button 
                                type="button"
                                onClick={() => { setIsCustomSub(false); setSubtitles('None'); }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                            >
                                <X className="w-4 h-4" />
                            </button>
                         </div>
                    ) : (
                        <div className="relative">
                            <button 
                                type="button"
                                onClick={() => setIsSubOpen(!isSubOpen)}
                                className={`w-full flex items-center justify-between bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                            >
                                <span>{subtitles}</span>
                                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isSubOpen ? 'rotate-180' : ''}`} />
                            </button>
                            
                            {isSubOpen && (
                                <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#16161a] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                                    {['None', 'English', 'Custom'].map((opt) => (
                                        <button
                                            key={opt}
                                            type="button"
                                            onClick={() => { 
                                                if (opt === 'Custom') {
                                                    setIsCustomSub(true);
                                                    setSubtitles('');
                                                } else {
                                                    setSubtitles(opt);
                                                }
                                                setIsSubOpen(false); 
                                            }}
                                            className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-800 transition-colors"
                                        >
                                            <span className={`text-sm font-medium ${subtitles === opt ? accentTextDark : 'text-gray-400'}`}>
                                                {opt}
                                            </span>
                                            {subtitles === opt && <Check className={`w-4 h-4 ${accentIcon}`} />}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* 8. Total Episodes (Conditional - Series Only) */}
            {type === 'series' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Total Episodes</label>
                        <div className="relative">
                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input 
                            type="number"
                            value={totalEpisodes}
                            onChange={(e) => setTotalEpisodes(e.target.value)}
                            onBlur={handleEpisodeBlur}
                            placeholder="0"
                            className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                        />
                        </div>
                    </div>
                </div>
            )}

            {/* 11. Download Links (Separate Normal & Premium Inputs) */}
            <div className="space-y-4 border-t border-zinc-800 pt-4">
                <div className="flex items-center gap-2 mb-2">
                   <Download className="w-4 h-4 text-gray-400" />
                   <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Download Links</label>
                </div>

                <div className="grid grid-cols-1 gap-4">
                      {/* Free User Link */}
                      <div className="space-y-1">
                          <label className="block text-xs font-medium text-gray-400">
                              Normal User Link {isPremium && <span className="text-zinc-600 ml-2">(Disabled for Premium)</span>}
                          </label>
                          <div className="relative">
                            <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input 
                                type="url"
                                value={downloadUrl}
                                onChange={(e) => setDownloadUrl(e.target.value)}
                                disabled={isPremium}
                                placeholder={isPremium ? "Not available for Premium content" : "https://..."}
                                className={`w-full bg-zinc-950 border border-zinc-700 text-white rounded-lg pl-10 pr-4 py-2.5 focus:outline-none ${accentBorderFocus} transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                            />
                          </div>
                      </div>

                      {/* Premium User Link */}
                      <div className="space-y-1">
                          <label className="block text-xs font-medium text-amber-500 flex items-center gap-1">
                            <Crown className="w-3 h-3" /> Premium User Link
                          </label>
                          <div className="relative">
                             <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
                             <input 
                                type="url"
                                value={premiumDownloadUrl}
                                onChange={(e) => setPremiumDownloadUrl(e.target.value)}
                                // REMOVED disabled={!isPremium} to allow editing always
                                placeholder="https://..."
                                className={`w-full bg-zinc-950 border border-amber-900/50 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none focus:border-amber-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                             />
                          </div>
                      </div>
                  </div>
            </div>

            {/* 12. Trailer (Moved before Toggles) */}
            <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">Trailer (Optional)</label>
                <div className="relative">
                  <Film className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input 
                    type="url"
                    value={trailerUrl}
                    onChange={(e) => setTrailerUrl(e.target.value)}
                    placeholder="https://youtube.com/..."
                    className={`w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none ${accentBorderFocus} transition-colors`}
                  />
                </div>
            </div>

            {/* Toggles (Premium & Kids) Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 9. Premium Toggle */}
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-900/20 to-transparent rounded-xl border border-amber-500/30">
                  <div className="flex items-center gap-2">
                     <span className="text-sm font-bold text-amber-100">Premium Content</span>
                     <span className="text-lg">👑</span>
                  </div>
                  <button
                      type="button"
                      onClick={() => setIsPremium(!isPremium)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isPremium ? 'bg-amber-500' : 'bg-zinc-700'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isPremium ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                </div>

                {/* 10. Kids Mode Toggle */}
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-900/20 to-transparent rounded-xl border border-pink-500/30">
                  <div className="flex items-center gap-2">
                     <span className="text-sm font-bold text-pink-100">Kids Mode</span>
                     <Baby className="w-5 h-5 text-pink-400" />
                  </div>
                  <button
                      type="button"
                      onClick={() => setIsKids(!isKids)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isKids ? 'bg-pink-500' : 'bg-zinc-700'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isKids ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                </div>
            </div>

            {/* 13. More Like This */}
            <div className="space-y-3 bg-zinc-950/50 p-4 rounded-xl border border-zinc-800">
                 <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider">
                     More Like This
                 </label>
                 
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input 
                      type="text"
                      value={recSearchQuery}
                      onChange={(e) => setRecSearchQuery(e.target.value)}
                      placeholder="Search for similar content..."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                    {/* Dropdown Results */}
                    {filteredRecommendations.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                           {filteredRecommendations.map(item => (
                               <button 
                                 key={item.id}
                                 type="button"
                                 onClick={() => toggleRecommendation(item.id)}
                                 className="w-full text-left px-4 py-2 hover:bg-zinc-800 flex items-center gap-3"
                               >
                                  <img src={item.thumbnailUrl} className="w-8 h-8 rounded object-cover" alt="" />
                                  <span className="text-sm text-white truncate">{item.title}</span>
                                  <Plus className="w-4 h-4 text-blue-500 ml-auto" />
                               </button>
                           ))}
                        </div>
                    )}
                 </div>

                 {/* Selected List */}
                 {selectedRecommendations.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mt-2">
                        {selectedRecommendations.map(item => (
                             <div key={item.id} className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 pr-2 rounded-full overflow-hidden">
                                <img src={item.thumbnailUrl} className="w-8 h-8 object-cover" alt="" />
                                <span className="text-xs text-white max-w-[100px] truncate">{item.title}</span>
                                <button 
                                  type="button"
                                  onClick={() => toggleRecommendation(item.id)}
                                  className={`text-gray-400 ${accentTextHover}`}
                                >
                                    <X className="w-3 h-3" />
                                </button>
                             </div>
                        ))}
                    </div>
                 ) : (
                     <p className="text-xs text-gray-600 italic">No recommendations selected.</p>
                 )}
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-zinc-800 bg-zinc-900 shrink-0 flex justify-end gap-4">
           <button 
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-lg text-gray-300 hover:text-white font-medium hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleSubmit}
              className={`px-8 py-2 rounded-lg font-medium transition-colors shadow-lg ${initialData ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/20' : accentBg} text-white`}
            >
              {initialData ? 'Save Changes' : 'Add Content'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
