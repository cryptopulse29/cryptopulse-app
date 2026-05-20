/**
 * useFavorites Hook
 * Manages favorite coins and priority notifications
 */

import { useEffect, useState, useCallback } from 'react';
import {
  getFavorites,
  getPriorityFavorites,
  isFavorite,
  toggleFavorite,
  setPriority,
  addNotes,
  getFavoriteBySymbol,
  getFavoritesCount,
  type FavoriteCoin,
} from '@/lib/services/favorites';

export interface UseFavoritesReturn {
  favorites: FavoriteCoin[];
  priorityFavorites: FavoriteCoin[];
  loading: boolean;
  error: string | null;
  isFavorite: (coinSymbol: string) => Promise<boolean>;
  toggleFavorite: (coinSymbol: string, coinName: string) => Promise<void>;
  setPriority: (coinSymbol: string, isPriority: boolean) => Promise<void>;
  addNotes: (coinSymbol: string, notes: string) => Promise<void>;
  getFavoriteBySymbol: (coinSymbol: string) => Promise<FavoriteCoin | null>;
  getFavoritesCount: () => Promise<number>;
  refresh: () => Promise<void>;
}

export function useFavorites(): UseFavoritesReturn {
  const [favorites, setFavorites] = useState<FavoriteCoin[]>([]);
  const [priorityFavorites, setPriorityFavs] = useState<FavoriteCoin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const favs = await getFavorites();
      const priorityFavs = await getPriorityFavorites();
      setFavorites(favs);
      setPriorityFavs(priorityFavs);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error loading favorites';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const handleToggleFavorite = useCallback(
    async (coinSymbol: string, coinName: string) => {
      try {
        setError(null);
        await toggleFavorite(coinSymbol, coinName);
        await loadFavorites();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error toggling favorite';
        setError(errorMessage);
      }
    },
    [loadFavorites]
  );

  const handleSetPriority = useCallback(
    async (coinSymbol: string, isPriority: boolean) => {
      try {
        setError(null);
        await setPriority(coinSymbol, isPriority);
        await loadFavorites();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error setting priority';
        setError(errorMessage);
      }
    },
    [loadFavorites]
  );

  const handleAddNotes = useCallback(
    async (coinSymbol: string, notes: string) => {
      try {
        setError(null);
        await addNotes(coinSymbol, notes);
        await loadFavorites();
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error adding notes';
        setError(errorMessage);
      }
    },
    [loadFavorites]
  );

  const handleGetFavoriteBySymbol = useCallback(
    async (coinSymbol: string) => {
      try {
        setError(null);
        return await getFavoriteBySymbol(coinSymbol);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Error getting favorite';
        setError(errorMessage);
        return null;
      }
    },
    []
  );

  const handleGetFavoritesCount = useCallback(async () => {
    try {
      setError(null);
      return await getFavoritesCount();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error getting count';
      setError(errorMessage);
      return 0;
    }
  }, []);

  const handleIsFavorite = useCallback(async (coinSymbol: string) => {
    try {
      return await isFavorite(coinSymbol);
    } catch (err) {
      console.error('Error checking favorite:', err);
      return false;
    }
  }, []);

  return {
    favorites,
    priorityFavorites,
    loading,
    error,
    isFavorite: handleIsFavorite,
    toggleFavorite: handleToggleFavorite,
    setPriority: handleSetPriority,
    addNotes: handleAddNotes,
    getFavoriteBySymbol: handleGetFavoriteBySymbol,
    getFavoritesCount: handleGetFavoritesCount,
    refresh: loadFavorites,
  };
}
