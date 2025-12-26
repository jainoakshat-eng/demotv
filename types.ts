
export interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  description?: string;
  videoUrl: string;
  downloadUrl?: string;
  premiumDownloadUrl?: string;
  duration?: string;
  thumbnailUrl?: string;
}

export interface MediaItem {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl?: string; // Used for Movies
  trailerUrl?: string;
  downloadUrl?: string; // Used for Movies (Normal Link)
  premiumDownloadUrl?: string; // Used for Movies (Premium Link)
  episodes?: Episode[]; // Used for Series
  genre: string[];
  rating: number; // 0 to 10
  year: number;
  isOriginal: boolean;
  isPremium: boolean;
  isKids?: boolean; // New Kids Mode flag
  type: 'movie' | 'series';
  releaseDate?: string;
  duration?: string;
  language?: string;
  subtitles?: string;
  totalEpisodes?: number;
  alternateTitles?: string[]; // For synonyms like "Money Heist" <-> "La Casa De Papel"
  views?: number; // For popularity ranking
  downloads?: number; // New metric for admin panel
  ageRating?: 'U' | 'UA' | '13+' | '16+' | '18+' | 'R';
  similarContentIds?: string[]; // Manual override for "More Like This"
}

export interface AIGeneratedMetadata {
  description: string;
  genres: string[];
  rating: number;
  tagline: string;
}

export interface SearchFilters {
  type: 'all' | 'movie' | 'series';
  genre: string | 'all';
  language: string | 'all';
}

export enum ViewState {
  HOME = 'HOME',
  SEARCH = 'SEARCH',
  WATCH = 'WATCH',
  UPLOAD = 'UPLOAD' // Handled via modal, but can be a state
}
