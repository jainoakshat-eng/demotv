
import React, { useState, useMemo, useRef, useEffect } from 'react';
import Navbar from './components/Navbar';
import UploadModal from './components/UploadModal';
import VideoPlayer from './components/VideoPlayer';
import ContentDetails from './components/ContentDetails';
import AdminPanel from './components/AdminPanel';
import { MediaItem } from './types';
import { Search, ChevronDown, ListFilter, XCircle, Check, User, Bookmark, Baby, Shield, LogOut, X, ArrowUpDown, Play, Palette, Layers, Crown } from 'lucide-react';

type SortOption = 'latest' | 'oldest' | 'az';
type Theme = 'red' | 'blue';

const INITIAL_DATA: MediaItem[] = [
  {
    id: 'bhay-the-gaurav-tiwari-mystery',
    title: 'Bhay : The Gaurav Tiwari Mystery',
    description: 'Bhay: The Gaurav Tiwari Mystery is a supernatural investigative series inspired by the life of renowned paranormal expert Gaurav Tiwari. As a journalist probes his mysterious death, she uncovers chilling real-life cases, haunted locations, and unsettling truths that blur the line between science, fear, and the unknown.',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1SMX78bVIJtckrh0EooZDAoYKraaHEoYK',
    genre: ['Horror', 'Mystery'],
    rating: 9.2,
    year: 2025,
    isOriginal: false,
    isPremium: false,
    type: 'series',
    releaseDate: '2025-12-12',
    language: 'Hindi',
    duration: '33m',
    totalEpisodes: 8,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADDgYAAjpLaUYEqdILZKCKpBYE',
    trailerUrl: 'https://youtu.be/I8pz4rlV-VY?si=H3xQQKki35DFC9Mt',
    views: 0
  },
  {
    id: 'gaming-insaan',
    title: 'Gaming Insaan',
    description: 'Nischay Malhan, aka Triggered Insaan, frustrated by critics who dismiss him as not being a true gamer, seeks help from Tanmay ‘Scout OP’ Singh. After a brutal firsthand taste of the pro gaming world, Nischay embarks on a daring 3-month journey to prove himself. With intense challenges ahead and critics waiting for him to fail, will he rise to the occasion, or will the pressure be too much?',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1ucGN-TSWwVDHjCLzGHMjsbmY3ziHC2EY',
    genre: ['Reality', 'Gaming'],
    rating: 9.5,
    year: 2024,
    isOriginal: false,
    isPremium: false,
    type: 'series',
    releaseDate: '2024-10-25',
    language: 'Hindi',
    duration: '49m',
    totalEpisodes: 6,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADCgcAAjpLaUYR4tBE5Up-PhYE',
    trailerUrl: 'https://youtu.be/_oHhgosFYrw?si=mVtE2MF0OfXh9ud2',
    views: 0
  },
  {
    id: 'doraemon-sky-utopia',
    title: 'Doraemon: Nobita\'s Sky Utopia',
    description: 'Doraemon and friends search for a perfect land in the sky.',
    thumbnailUrl: 'https://picsum.photos/seed/doraemon3/1280/720',
    genre: ['Anime', 'Adventure'],
    rating: 9.1,
    year: 2023,
    isOriginal: false,
    isPremium: true,
    type: 'movie',
    releaseDate: '2023-03-03',
    views: 4500000
  },
  {
    id: 'doraemon-nobitas-dinosaur',
    title: "Doraemon: Nobita's Dinosaur",
    description: "Doraemon: Nobita’s Dinosaur (1980) follows Nobita, who boasts that he will find a real dinosaur. Using Doraemon’s Time Cloth, he revives a fossilized egg, from which a baby plesiosaur named Piisuke hatches. As Piisuke grows too large to hide, Nobita and his friends travel to the Cretaceous period to return him, facing dangerous dinosaur hunters from the future before finally rescuing Piisuke and returning him safely to his own time.",
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1eRzrZvfygWK9JvJmS0M0DXvOzPfOrrfO',
    genre: ['Anime', 'Adventure'],
    rating: 7.8,
    year: 1980,
    isOriginal: false,
    isPremium: false,
    type: 'movie',
    releaseDate: '1980-03-15',
    language: 'Hindi',
    subtitles: 'None',
    duration: '1h 32m',
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADEgoAAtB3cUa55aT_lfnZ1BYE',
    trailerUrl: '',
    views: 0
  },
  {
    id: 'doraemon-records-of-nobita-spaceblazer',
    title: 'Doraemon: The Records of Nobita, Spaceblazer',
    description: "Nobita has been having a weird dream about a boy named Roppel and his strange companion Chami traveling in space. By a twist of fate, he met them in person where it turns out that they are real and that they were being pursued in space, causing their space vehicle to malfunction, connecting the space vehicle itself with Nobita's room. They journeyed to Roppel's planet and amidst their enjoyment, Nobita and Doraemon pledged to help Roppel's planet free from their oppressors.",
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1k_g671URXBWbAPdJu0zjBbrw_3Egx5_2',
    genre: ['Anime', 'Adventure'],
    rating: 7.2,
    year: 1981,
    isOriginal: false,
    isPremium: false,
    type: 'movie',
    releaseDate: '1981-03-14',
    language: 'Japanese',
    subtitles: 'English',
    duration: '1h 31m',
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQAD1wUAAtB3eUa3dc4SpR2cExYE',
    trailerUrl: '',
    views: 0
  },
  {
    id: 'doraemon-nobita-haunts-of-evil',
    title: 'Doraemon: Nobita and the Haunts of Evil',
    description: 'Nobita finds an stray dog and brings him home, little does he knows that the dog is actually a prince in his homeland, a world appart deep in the african "Smokers Forest" were the dogs evolved and have their own empire, so he and his friends take on a journey to take back the young prince to his homeland but when they get there things have changed...',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1gSWWlx-uYBBYCB3Od1PJisoNrmN7Z22h',
    genre: ['Anime', 'Adventure'],
    rating: 7.5,
    year: 1982,
    isOriginal: false,
    isPremium: false,
    type: 'movie',
    releaseDate: '1982-03-13',
    language: 'Japanese',
    subtitles: 'English',
    duration: '1h 31m',
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADFAYAAtB3eUaObbi5iKEGSRYE',
    trailerUrl: '',
    views: 0
  },
  {
    id: 'money-heist-s01',
    title: 'Money Heist S01',
    description: 'Money Heist is a crime-thriller series where a mysterious mastermind known as “The Professor” recruits a group of eight criminals to infiltrate the Royal Mint of Spain. Their audacious plan: take dozens of hostages, lock themselves inside, and print €2.4 billion — all while dodging police and playing a dangerous game of cat-and-mouse filled with tension, betrayal, and high stakes.',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1CyL8YxgZTGJixI4FP8FE4xFtz6iiahfB',
    genre: ['Crime', 'Thriller'],
    rating: 8.3,
    year: 2017,
    isOriginal: false,
    isPremium: true,
    type: 'series',
    releaseDate: '2017-05-02',
    language: 'Hindi',
    subtitles: 'English',
    duration: '48m',
    totalEpisodes: 13,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADTQYAAtB3eUYUAcM4y5_TGRYE',
    trailerUrl: 'https://youtu.be/9HcsCOGZQSE?si=mMIr-pM8knMe9Fez',
    views: 0
  },
  {
    id: 'money-heist-s02',
    title: 'Money Heist S02',
    description: "Money Heist Season 2 shifts focus from planning to pure execution and escape. The season rapidly escalates the stakes inside the Royal Mint as the police net tightens around both the robbers and the Professor outside. It is a thrilling, action-packed conclusion to the initial heist narrative, pushing loyalties to their breaking point as the team fights desperately for their freedom and the staggering amount of money they've printed.",
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1Axz5Lk3wuG84naJD-ZVPWQM7BeBny1ue',
    genre: ['Crime', 'Thriller'],
    rating: 8.5,
    year: 2018,
    isOriginal: false,
    isPremium: true,
    type: 'series',
    releaseDate: '2018-04-06',
    language: 'Hindi',
    subtitles: 'English',
    duration: '46m',
    totalEpisodes: 9,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADggYAAtB3eUbnfw-auseW9hYE',
    trailerUrl: '',
    views: 0
  },
  {
    id: 'money-heist-s03',
    title: 'Money Heist S03',
    description: 'Money Heist Season 3 begins a new chapter after the first heist concludes. The peaceful lives the team built in hiding are shattered when Rio is captured by authorities, forcing the Professor to reunite the gang and recruit new members for an even bigger, riskier operation targeting the Bank of Spain. This season introduces a ruthless new adversary in Inspector Alicia Sierra, escalating the conflict to a global scale as the team initiates a high-stakes "war" for freedom and billions in gold.',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1s9VnOjpomghUsSFg84K0vODrpE0nUin5',
    genre: ['Crime', 'Thriller'],
    rating: 8.5,
    year: 2019,
    isOriginal: false,
    isPremium: true,
    type: 'series',
    releaseDate: '2019-07-19',
    language: 'Hindi',
    subtitles: 'English',
    duration: '49m',
    totalEpisodes: 8,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADlgYAAtB3eUYY_XdzR2_FoBYE',
    trailerUrl: 'https://youtu.be/OfvVEPS6ZQw?si=ExZ3ril-HtYrhHy-',
    views: 0
  },
  {
    id: 'money-heist-s04',
    title: 'Money Heist S04',
    description: 'Season 4 intensifies the chaos inside the Bank of Spain as the gang struggles with internal conflicts and the threat of the ruthless Gandía. The Professor faces his own crisis outside, while inside the bank the team fights to stay united. Shocking twists, heartbreaking losses, and explosive battles push the characters to their breaking point.',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1ithObrQvCLWwA5l2vRzmn9tta1FwJtbw',
    genre: ['Crime', 'Thriller'],
    rating: 8.4,
    year: 2020,
    isOriginal: false,
    isPremium: true,
    type: 'series',
    releaseDate: '2020-04-03',
    language: 'Hindi',
    subtitles: 'English',
    duration: '50m',
    totalEpisodes: 8,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQAD8AYAAtB3eUaNbpgQw97hexYE',
    trailerUrl: '',
    views: 0
  },
  {
    id: 'money-heist-s05',
    title: 'Money Heist S05',
    description: 'Season 5 transforms the heist into an all-out war. Trapped inside the Bank of Spain with the army closing in, the gang must fight for survival while dealing with betrayal, fear, and impossible choices. The Professor races against time to save his team, leading to a dramatic and emotional finale that brings the global phenomenon to a powerful end.',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1NGDTEll6bl4URiqatbjrhsJS2XxTi8Rf',
    genre: ['Crime', 'Thriller'],
    rating: 8.6,
    year: 2021,
    isOriginal: false,
    isPremium: true,
    type: 'series',
    releaseDate: '2021-09-03',
    language: 'Hindi',
    subtitles: 'English',
    duration: '54m',
    totalEpisodes: 10,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADHwcAAtB3eUbq5XxrchTbcxYE',
    trailerUrl: '',
    views: 0
  },
  {
    id: 'stranger-things-s01',
    title: 'Stranger Things S01',
    description: 'Stranger Things S01 follows the mysterious disappearance of a young boy named Will in the small town of Hawkins. As his friends search for him, they encounter a strange girl with supernatural powers, uncover secret government experiments, and discover a terrifying creature from another dimension called the Upside Down.',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1WVWLvtEOxU5gXrIq84Tg4k49iga8nieg',
    genre: ['Sci-Fi', 'Horror'],
    rating: 8.7,
    year: 2016,
    isOriginal: false,
    isPremium: true,
    type: 'series',
    releaseDate: '2016-07-15',
    language: 'Hindi',
    subtitles: 'English',
    duration: '51m',
    totalEpisodes: 8,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADSAcAAtB3eUbRo8QKDyfPNRYE',
    trailerUrl: 'https://youtu.be/Bk_D3Oab75E?si=LZNrNKsmd-ULfUA3',
    views: 0
  },
  {
    id: 'stranger-things-s02',
    title: 'Stranger Things S02',
    description: 'Stranger Things Season 2 dives deeper into the mysteries of Hawkins as the boys face a new threat from the Upside Down — the terrifying Mind Flayer. While Eleven discovers her past and new powers, Will continues to suffer strange visions. With darker twists, bigger danger, and stronger friendships, the season raises the stakes in every episode.',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/13tEqMJfvGGhw5Evtf5ZljzQpPIqmLFSw',
    genre: ['Sci-Fi', 'Horror'],
    rating: 8.8,
    year: 2017,
    isOriginal: false,
    isPremium: true,
    type: 'series',
    releaseDate: '2017-10-27',
    language: 'Hindi',
    subtitles: 'English',
    duration: '52m',
    totalEpisodes: 9,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADxwcAAtB3eUaBEzKW3q_HOhYE',
    trailerUrl: 'https://youtu.be/Q8MXOtMVuHI?si=KuPNt7vgnNJ4NPof',
    views: 0
  },
  {
    id: 'stranger-things-s03',
    title: 'Stranger Things S03',
    description: 'Set in the summer of 1985, Season 3 follows the kids of Hawkins as they navigate growing friendships, first loves, and new jobs at the Starcourt Mall. When strange behavior and secret experiments resurface, Eleven, Mike, Dustin, and their friends uncover a new threat linked to the Mind Flayer, leading to a dangerous battle that puts Hawkins — and their bonds — to the ultimate test.',
    thumbnailUrl: 'https://lh3.googleusercontent.com/d/1ghY7rBPIGnGp_DAkh-UrDTuFDEK9Svdu',
    genre: ['Sci-Fi', 'Horror'],
    rating: 8.5,
    year: 2019,
    isOriginal: false,
    isPremium: true,
    type: 'series',
    releaseDate: '2019-07-04',
    language: 'Hindi',
    subtitles: 'English',
    duration: '56m',
    totalEpisodes: 8,
    downloadUrl: '',
    premiumDownloadUrl: 'https://t.me/least_tv_bot?start=BQADAQADJQgAAtB3eUYiZf7IeuInphYE',
    trailerUrl: 'https://youtu.be/e4XvO7DItmc?si=_uo6XUCpLYOloBio',
    views: 0
  }
];

const App: React.FC = () => {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(INITIAL_DATA);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [homeView, setHomeView] = useState<'series' | 'movie'>('series');
  
  // Theme State
  const [theme, setTheme] = useState<Theme>('red');
  const [isThemeLoading, setIsThemeLoading] = useState(false);
  
  // Footer Date State
  // Initialized to new Date() so it always shows "Today" on app load.
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Sort States
  const [sortBy, setSortBy] = useState<SortOption>('latest'); // Home Sort
  const [searchSortBy, setSearchSortBy] = useState<SortOption>('oldest'); // Search Sort (Default Oldest)
  
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [isSearchSortDropdownOpen, setIsSearchSortDropdownOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const searchSortDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  const [currentVideo, setCurrentVideo] = useState<MediaItem | null>(null);
  const [selectedContent, setSelectedContent] = useState<MediaItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setIsSortDropdownOpen(false);
      }
      if (searchSortDropdownRef.current && !searchSortDropdownRef.current.contains(event.target as Node)) {
        setIsSearchSortDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Theme Helpers
  const isRed = theme === 'red';
  const accentText = isRed ? 'text-red-500' : 'text-blue-500';
  const accentBg = isRed ? 'bg-red-600' : 'bg-blue-600';
  const accentBgHover = isRed ? 'hover:bg-red-500' : 'hover:bg-blue-500';
  const accentBorder = isRed ? 'border-red-600' : 'border-blue-600';
  const accentBorderFocus = isRed ? 'focus:border-red-600' : 'focus:border-blue-600';
  const accentShadow = isRed ? 'shadow-red-900/20' : 'shadow-blue-900/20';
  const accentHoverShadow = isRed ? 'hover:shadow-red-900/20' : 'hover:shadow-blue-900/20';
  const accentHoverBorder = isRed ? 'hover:border-red-600' : 'hover:border-blue-600';

  const handleThemeSwitch = () => {
    const nextTheme = theme === 'red' ? 'blue' : 'red';
    setIsThemeLoading(true);
    setTheme(nextTheme);
    // Simulate refresh for 5 seconds
    setTimeout(() => {
      setIsThemeLoading(false);
    }, 5000);
  };

  // Filter items logic
  const displayItems = useMemo(() => {
    let results = mediaItems;
    let currentSort = sortBy;

    if (searchQuery) {
      results = mediaItems.filter(item => 
        item.title.toLowerCase().startsWith(searchQuery.toLowerCase())
      );
      currentSort = searchSortBy; // Use search-specific sort
    } else {
      results = mediaItems.filter(i => i.type === homeView);
    }

    // Apply Sorting
    return [...results].sort((a, b) => {
      if (currentSort === 'az') return a.title.localeCompare(b.title);
      const dateA = new Date(a.releaseDate || `${a.year}-01-01`).getTime();
      const dateB = new Date(b.releaseDate || `${b.year}-01-01`).getTime();
      return currentSort === 'latest' ? dateB - dateA : dateA - dateB;
    });
  }, [mediaItems, searchQuery, homeView, sortBy, searchSortBy]);

  // Determine if the "Search/Profile" button should be visible based on first-letter match
  const shouldShowProfileButton = useMemo(() => {
    if (!searchQuery) return true;
    return mediaItems.some(item => 
      item.title.toLowerCase().startsWith(searchQuery.toLowerCase())
    );
  }, [mediaItems, searchQuery]);

  const handleUploadOrUpdate = (item: MediaItem) => {
    // Check if new content before updating state
    const isNew = !mediaItems.some(i => i.id === item.id);

    setMediaItems(prev => {
      const exists = prev.some(i => i.id === item.id);
      return exists ? prev.map(i => i.id === item.id ? item : i) : [item, ...prev];
    });
    setEditingItem(null);

    // Update date only if new content added
    if (isNew) {
      setLastUpdated(new Date());
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const renderCard = (item: MediaItem) => (
    <div 
      key={item.id} 
      onClick={() => setSelectedContent(item)}
      className={`group relative flex flex-col bg-[#0d0d0f] rounded-2xl overflow-hidden transition-all duration-300 active:scale-[0.98] cursor-pointer hover:z-30
        ${item.isPremium 
          ? 'border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.1)] hover:shadow-[0_0_25px_rgba(245,158,11,0.25)] hover:border-amber-400/50' 
          : `border border-white/5 ${accentHoverBorder} hover:shadow-2xl ${accentHoverShadow}`
        }
      `}
    >
      <div className="relative aspect-video overflow-hidden rounded-t-2xl">
        <img 
          src={item.thumbnailUrl} 
          alt={item.title} 
          className="w-full h-full object-cover opacity-90 transition-all duration-500 group-hover:opacity-60 group-hover:blur-[2px] group-hover:scale-110" 
        />

        {/* Premium Gold Shine Overlay on Image */}
        {item.isPremium && (
          <div className="absolute inset-0 pointer-events-none z-0">
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-100/10 to-transparent animate-shine-premium" style={{ width: '200%', left: '-100%' }} />
          </div>
        )}
        
        {/* Hover Overlay with Play Button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 bg-black/20">
          <div className={`w-12 h-12 ${
            item.isPremium ? 'bg-amber-500' : accentBg
          } rounded-full flex items-center justify-center shadow-lg ${
            item.isPremium ? 'shadow-[0_0_15px_rgba(245,158,11,0.4)]' : accentShadow
          } transform scale-0 group-hover:scale-100 transition-transform duration-300`}>
             <Play className={`w-5 h-5 ${item.isPremium ? 'text-black fill-black' : 'text-white fill-white'} ml-0.5`} />
          </div>
        </div>

        {item.isPremium && (
          <div className="absolute top-2 right-2 bg-amber-500 text-black p-1.5 rounded-lg shadow-[0_0_15px_rgba(245,158,11,0.6)] z-20 overflow-hidden">
             {/* Shining Animation Layer */}
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/70 to-transparent animate-shine z-10" />
             <Crown className="w-5 h-5 fill-black font-bold relative z-20" strokeWidth={2.5} />
          </div>
        )}
      </div>
      <div className="p-4 bg-[#0d0d0f] relative z-20">
        <h3 className={`text-sm lg:text-base font-bold text-gray-100 line-clamp-2 ${
          item.isPremium ? 'group-hover:text-amber-500' : (isRed ? 'group-hover:text-red-500' : 'group-hover:text-blue-500')
        } transition-colors leading-tight`}>{item.title}</h3>
        <p className="text-xs text-gray-500 mt-1">{item.year}</p>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen bg-black text-white ${isRed ? 'selection:bg-red-500' : 'selection:bg-blue-500'} pb-20 relative`}>
      
      {/* Loading Overlay */}
      {isThemeLoading && (
        <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center animate-in fade-in duration-500">
           <div className={`bg-[#1a1c23] p-4 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden animate-pulse`}>
              <div className={`absolute inset-0 blur-xl opacity-30 ${isRed ? 'bg-red-600' : 'bg-blue-600'}`}></div>
              <Layers className={`w-12 h-12 ${isRed ? 'text-red-600' : 'text-blue-600'} relative z-10`} />
           </div>
           <p className="mt-8 text-gray-400 font-bold tracking-widest text-sm uppercase">Applying Theme...</p>
        </div>
      )}

      <Navbar onLogoClick={() => { setSearchQuery(''); setHomeView('series'); }} theme={theme}>
          {/* Search Bar & Profile - Moved inside Navbar */}
          <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input 
                  type="text"
                  placeholder="Search movies, shows..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full bg-[#111114] border border-zinc-800 rounded-2xl pl-10 pr-10 py-2.5 text-sm text-gray-200 focus:outline-none ${accentBorderFocus} transition-all placeholder-gray-600 shadow-sm`}
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div className="relative md:mr-10" ref={profileDropdownRef}>
                {shouldShowProfileButton && (
                  <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className={`w-10 h-10 rounded-full ${accentBg} ${accentBgHover} flex items-center justify-center font-bold text-white shadow-lg ${accentShadow} active:scale-95 transition-all animate-in fade-in duration-300 text-sm border ${isRed ? 'border-red-400/20' : 'border-blue-400/20'}`}
                  >
                    S
                  </button>
                )}

                {isProfileOpen && (
                  <div className="absolute right-0 mt-3 w-56 bg-[#16161a] border border-zinc-800 rounded-2xl shadow-2xl py-2 z-[100] animate-in fade-in zoom-in duration-200">
                    <div className="px-4 py-3 border-b border-zinc-800 mb-1">
                      <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Account</p>
                    </div>
                    <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-zinc-800 transition-colors">
                      <User className="w-4 h-4 text-zinc-500" /> Profile
                    </button>
                    
                    {/* Theme Switcher in Dropdown */}
                    <button 
                      onClick={() => { setIsProfileOpen(false); handleThemeSwitch(); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-zinc-800 transition-colors"
                    >
                      <Palette className="w-4 h-4 text-zinc-500" /> Switch Theme
                    </button>

                    <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-zinc-800 transition-colors">
                      <Bookmark className="w-4 h-4 text-zinc-500" /> Watchlist
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-pink-300 hover:bg-pink-900/20 hover:text-pink-200 transition-colors">
                      <Baby className="w-4 h-4 text-pink-500" /> Kids Mode
                    </button>
                    <div className="h-px bg-zinc-800 my-1 mx-2"></div>
                    <button 
                      onClick={() => { setIsAdminPanelOpen(true); setIsProfileOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-zinc-800 transition-colors"
                    >
                      <Shield className={`w-4 h-4 ${accentText}`} /> Admin Panel
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-500/10 transition-colors">
                      <LogOut className="w-4 h-4" /> Log Out
                    </button>
                  </div>
                )}
              </div>
          </div>
      </Navbar>

      <main className="px-4 md:px-8 max-w-7xl mx-auto space-y-6 pt-6 min-h-[calc(100vh-160px)]">
        
        {/* Row 2: Toggles (Left) and Sort (Right) */}
        {!searchQuery && (
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Left: Series/Movies Toggle */}
            <div className="flex bg-[#111114] p-1 rounded-2xl border border-zinc-800 w-full md:w-fit">
              <button
                onClick={() => setHomeView('series')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  homeView === 'series' ? `${accentBg} text-white shadow-lg ${accentShadow}` : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                All Series
              </button>
              <button
                onClick={() => setHomeView('movie')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  homeView === 'movie' ? `${accentBg} text-white shadow-lg ${accentShadow}` : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                All Movies
              </button>
            </div>

            {/* Right: Sort Dropdown (Main) */}
            <div className="relative w-full md:w-56" ref={sortDropdownRef}>
              <button 
                onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                className={`w-full flex items-center justify-between bg-[#111114] border-2 rounded-2xl px-4 py-2.5 cursor-pointer transition-all ${isSortDropdownOpen ? `${accentBorder} border-opacity-50` : 'border-zinc-800 hover:border-zinc-700'}`}
              >
                <div className="flex items-center gap-2">
                   <ArrowUpDown className="w-4 h-4 text-gray-400" />
                   <span className="text-gray-200 font-medium capitalize text-sm">
                      {sortBy === 'latest' ? 'Latest' : sortBy === 'oldest' ? 'Oldest' : 'A-Z'}
                   </span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isSortDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isSortDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#16161a] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                  {[
                    { label: 'Latest', value: 'latest' },
                    { label: 'Oldest', value: 'oldest' },
                    { label: 'A-Z', value: 'az' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => { setSortBy(opt.value as SortOption); setIsSortDropdownOpen(false); }}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-800 transition-colors"
                    >
                      <span className={`text-sm font-medium ${sortBy === opt.value ? accentText : 'text-gray-400'}`}>
                        {opt.label}
                      </span>
                      {sortBy === opt.value && <Check className={`w-4 h-4 ${accentText}`} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {searchQuery && (
          <div className="flex flex-col md:flex-row items-center justify-between py-2 border-b border-zinc-800 mb-2 gap-4">
             <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-widest self-start md:self-center">Search Results</h2>
             
             {/* Search Sort Dropdown */}
             <div className="relative w-full md:w-56 self-end" ref={searchSortDropdownRef}>
                <button 
                  onClick={() => setIsSearchSortDropdownOpen(!isSearchSortDropdownOpen)}
                  className={`w-full flex items-center justify-between bg-[#111114] border-2 rounded-xl px-4 py-2 cursor-pointer transition-all ${isSearchSortDropdownOpen ? `${accentBorder} border-opacity-50` : 'border-zinc-800 hover:border-zinc-700'}`}
                >
                  <div className="flex items-center gap-2">
                    <ArrowUpDown className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-200 font-medium capitalize text-sm">
                        {searchSortBy === 'latest' ? 'Latest' : searchSortBy === 'oldest' ? 'Oldest' : 'A-Z'}
                    </span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isSearchSortDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isSearchSortDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#16161a] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                    {[
                      { label: 'Latest', value: 'latest' },
                      { label: 'Oldest', value: 'oldest' },
                      { label: 'A-Z', value: 'az' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => { setSearchSortBy(opt.value as SortOption); setIsSearchSortDropdownOpen(false); }}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-800 transition-colors"
                      >
                        <span className={`text-sm font-medium ${searchSortBy === opt.value ? accentText : 'text-gray-400'}`}>
                          {opt.label}
                        </span>
                        {searchSortBy === opt.value && <Check className={`w-4 h-4 ${accentText}`} />}
                      </button>
                    ))}
                  </div>
                )}
             </div>
          </div>
        )}

        {/* Row 3: Content Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 pt-2">
          {displayItems.map(renderCard)}
        </div>

        {displayItems.length === 0 && (
          <div className="text-center py-20 text-gray-500 flex flex-col items-center gap-4">
             <XCircle className="w-12 h-12 text-zinc-800" />
             <p>No titles found starting with "{searchQuery}"</p>
          </div>
        )}
      </main>

      {/* Footer - Last Updated */}
      <div className="w-full flex justify-center py-8 text-gray-500 text-xs font-medium tracking-wide">
          Least TV • Last Updated : {formatDate(lastUpdated)}
      </div>

      {/* MODALS */}
      <UploadModal 
        isOpen={isUploadModalOpen} 
        onClose={() => { setIsUploadModalOpen(false); setEditingItem(null); }} 
        onUpload={handleUploadOrUpdate}
        initialData={editingItem}
        availableItems={mediaItems}
        theme={theme}
      />

      <AdminPanel 
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        items={mediaItems}
        onEdit={(item) => { setEditingItem(item); setIsUploadModalOpen(true); }}
        onDelete={(id) => setMediaItems(prev => prev.filter(i => i.id !== id))}
        onUpload={() => { setEditingItem(null); setIsUploadModalOpen(true); }}
        theme={theme}
      />

      {selectedContent && (
        <ContentDetails 
          item={selectedContent}
          onClose={() => setSelectedContent(null)}
          onPlay={(item) => { setCurrentVideo(item); }}
          similarContent={mediaItems.filter(i => i.id !== selectedContent.id && i.genre[0] === selectedContent.genre[0]).slice(0, 3)}
          onSimilarClick={(item) => setSelectedContent(item)}
        />
      )}

      {currentVideo && (
        <VideoPlayer 
          item={currentVideo} 
          onClose={() => setCurrentVideo(null)} 
          theme={theme}
        />
      )}
    </div>
  );
};

export default App;
