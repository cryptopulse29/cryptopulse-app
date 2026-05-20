/**
 * Favorites Service
 * Manages favorite coins and priority notifications
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FavoriteCoin {
  id: string;
  coinSymbol: string;
  coinName: string;
  addedAt: number;
  isPriority: boolean;
  notes?: string;
}

const FAVORITES_STORAGE_KEY = '@cryptopulse/favorites';
const MAX_FAVORITES = 50;

/**
 * Add a coin to favorites
 */
export async function addFavorite(
  coinSymbol: string,
  coinName: string,
  isPriority: boolean = false
): Promise<FavoriteCoin> {
  try {
    const favorites = await getFavorites();

    // Check if already exists
    const existing = favorites.find((f) => f.coinSymbol === coinSymbol);
    if (existing) {
      return existing;
    }

    // Check max limit
    if (favorites.length >= MAX_FAVORITES) {
      throw new Error(`Maximum ${MAX_FAVORITES} favorites allowed`);
    }

    const newFavorite: FavoriteCoin = {
      id: `fav_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      coinSymbol,
      coinName,
      addedAt: Date.now(),
      isPriority,
    };

    favorites.push(newFavorite);
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));

    return newFavorite;
  } catch (error) {
    console.error('Error adding favorite:', error);
    throw error;
  }
}

/**
 * Remove a coin from favorites
 */
export async function removeFavorite(coinSymbol: string): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    const filtered = favorites.filter((f) => f.coinSymbol !== coinSymbol);

    if (filtered.length === favorites.length) {
      return false; // Not found
    }

    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error removing favorite:', error);
    throw error;
  }
}

/**
 * Get all favorites
 */
export async function getFavorites(): Promise<FavoriteCoin[]> {
  try {
    const data = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting favorites:', error);
    return [];
  }
}

/**
 * Get priority favorites
 */
export async function getPriorityFavorites(): Promise<FavoriteCoin[]> {
  try {
    const favorites = await getFavorites();
    return favorites.filter((f) => f.isPriority);
  } catch (error) {
    console.error('Error getting priority favorites:', error);
    return [];
  }
}

/**
 * Check if a coin is favorite
 */
export async function isFavorite(coinSymbol: string): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    return favorites.some((f) => f.coinSymbol === coinSymbol);
  } catch (error) {
    console.error('Error checking favorite:', error);
    return false;
  }
}

/**
 * Toggle favorite status
 */
export async function toggleFavorite(
  coinSymbol: string,
  coinName: string
): Promise<{ isFavorite: boolean; favorite?: FavoriteCoin }> {
  try {
    const isFav = await isFavorite(coinSymbol);

    if (isFav) {
      await removeFavorite(coinSymbol);
      return { isFavorite: false };
    } else {
      const favorite = await addFavorite(coinSymbol, coinName);
      return { isFavorite: true, favorite };
    }
  } catch (error) {
    console.error('Error toggling favorite:', error);
    throw error;
  }
}

/**
 * Set priority status
 */
export async function setPriority(coinSymbol: string, isPriority: boolean): Promise<FavoriteCoin | null> {
  try {
    const favorites = await getFavorites();
    const index = favorites.findIndex((f) => f.coinSymbol === coinSymbol);

    if (index === -1) {
      return null;
    }

    favorites[index].isPriority = isPriority;
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));

    return favorites[index];
  } catch (error) {
    console.error('Error setting priority:', error);
    throw error;
  }
}

/**
 * Add notes to a favorite
 */
export async function addNotes(coinSymbol: string, notes: string): Promise<FavoriteCoin | null> {
  try {
    const favorites = await getFavorites();
    const index = favorites.findIndex((f) => f.coinSymbol === coinSymbol);

    if (index === -1) {
      return null;
    }

    favorites[index].notes = notes;
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));

    return favorites[index];
  } catch (error) {
    console.error('Error adding notes:', error);
    throw error;
  }
}

/**
 * Get favorite by coin symbol
 */
export async function getFavoriteBySymbol(coinSymbol: string): Promise<FavoriteCoin | null> {
  try {
    const favorites = await getFavorites();
    return favorites.find((f) => f.coinSymbol === coinSymbol) || null;
  } catch (error) {
    console.error('Error getting favorite:', error);
    return null;
  }
}

/**
 * Get favorites count
 */
export async function getFavoritesCount(): Promise<number> {
  try {
    const favorites = await getFavorites();
    return favorites.length;
  } catch (error) {
    console.error('Error getting favorites count:', error);
    return 0;
  }
}

/**
 * Clear all favorites
 */
export async function clearFavorites(): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([]));
  } catch (error) {
    console.error('Error clearing favorites:', error);
    throw error;
  }
}
