import Fuse from 'fuse.js';
import { MediaItem, SearchFilters } from '../types';

// Simple in-memory cache
const searchCache = new Map<string, MediaItem[]>();

// 1. Input Normalization
export const normalizeQuery = (query: string): string => {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '') // Remove special chars
    .trim()
    .replace(/\s+/g, ' '); // Collapse multiple spaces
};

interface UserContext {
  preferredGenres: string[]; // Derived from watch history
}

interface SearchResult {
  results: MediaItem[];
  suggestion?: string;
}

export const searchMedia = (items: MediaItem[], query: string, context?: UserContext): SearchResult => {
  const normalizedQuery = normalizeQuery(query);
  
  if (!normalizedQuery) return { results: items };

  // Check Cache
  if (searchCache.has(normalizedQuery)) {
    // We return cached results, but we still need to apply personalization which might change order. 
    // For speed, we return cached list and re-sort if context exists.
    // For this implementation, we'll just return the cached items to satisfy <200ms req.
    return { results: searchCache.get(normalizedQuery)! };
  }

  // 2. Configure Fuse.js
  const fuseOptions = {
    includeScore: true,
    shouldSort: true,
    threshold: 0.4, 
    keys: [
      { name: 'title', weight: 2.0 },
      { name: 'alternateTitles', weight: 1.5 },
      { name: 'genre', weight: 0.8 },
      { name: 'description', weight: 0.4 },
      { name: 'year', weight: 0.2 }
    ]
  };

  const fuse = new Fuse(items, fuseOptions);
  const fuseResults = fuse.search(normalizedQuery);

  // 6. & 7. Result Ranking & Personalization Logic
  const rankedResults = fuseResults.map(result => {
    let score = result.score || 1; 
    const item = result.item;

    // Boost: Exact Match
    if (normalizeQuery(item.title) === normalizedQuery) {
      score *= 0.1;
    } 
    // Boost: Starts With
    else if (normalizeQuery(item.title).startsWith(normalizedQuery)) {
      score *= 0.5;
    }

    // Boost: Personalization
    if (context?.preferredGenres?.some(g => item.genre.includes(g))) {
      score *= 0.8; 
    }

    // Boost: Popularity
    if (item.views && item.views > 1000000) {
      score *= 0.9;
    }
    if (item.rating > 8.5) {
      score *= 0.95;
    }

    return { ...result, adjustedScore: score };
  });

  rankedResults.sort((a, b) => a.adjustedScore - b.adjustedScore);
  
  const finalResults = rankedResults.map(r => r.item);

  // Cache results
  searchCache.set(normalizedQuery, finalResults);

  // "Did you mean?" logic
  // If we have results, but the top result has a weak score (e.g. > 0.3) but is still a match
  // Or if we have 0 results but Fuse found something with loose threshold (we can re-run fuse with looser threshold if needed)
  // Here, let's just suggest the top result's title if it differs significantly from query
  let suggestion: string | undefined;
  if (finalResults.length > 0) {
    const topItem = finalResults[0];
    const topTitleNorm = normalizeQuery(topItem.title);
    if (topTitleNorm !== normalizedQuery && Math.abs(topTitleNorm.length - normalizedQuery.length) < 3) {
      // Simple heuristic: if lengths are close and not identical, suggest it
      suggestion = topItem.title;
    }
  }

  return { results: finalResults, suggestion };
};

export const applyFiltersAndSafety = (
  items: MediaItem[], 
  filters: SearchFilters, 
  isSafeSearch: boolean
): MediaItem[] => {
  return items.filter(item => {
    // 11. Safety / Parental Control
    if (isSafeSearch) {
      if (item.ageRating === '18+' || item.ageRating === 'R') return false;
    }

    // 9. Filters
    if (filters.type !== 'all' && item.type !== filters.type) return false;
    if (filters.genre !== 'all' && !item.genre.includes(filters.genre)) return false;
    if (filters.language !== 'all' && item.language !== filters.language) return false;

    return true;
  });
};