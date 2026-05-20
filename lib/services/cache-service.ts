/**
 * Service de Cache Optimisé
 * Gère le cache en mémoire et AsyncStorage avec TTL
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live en ms
}

class CacheService {
  private memoryCache = new Map<string, CacheEntry<any>>();
  private readonly maxMemoryCacheSize = 100;
  private readonly defaultTTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Obtenir une valeur du cache (mémoire puis AsyncStorage)
   */
  async get<T>(key: string): Promise<T | null> {
    // Vérifier le cache mémoire d'abord
    const memEntry = this.memoryCache.get(key);
    if (memEntry && !this.isExpired(memEntry)) {
      return memEntry.data as T;
    }

    // Vérifier AsyncStorage
    try {
      const stored = await AsyncStorage.getItem(`cache_${key}`);
      if (stored) {
        const entry: CacheEntry<T> = JSON.parse(stored);
        if (!this.isExpired(entry)) {
          // Remettre en cache mémoire
          this.memoryCache.set(key, entry);
          return entry.data;
        } else {
          // Supprimer l'entrée expirée
          await AsyncStorage.removeItem(`cache_${key}`);
        }
      }
    } catch (error) {
      console.error(`Erreur lors de la lecture du cache ${key}:`, error);
    }

    return null;
  }

  /**
   * Stocker une valeur dans le cache
   */
  async set<T>(key: string, data: T, ttl: number = this.defaultTTL): Promise<void> {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl,
    };

    // Stocker en cache mémoire
    this.memoryCache.set(key, entry);

    // Nettoyer si le cache mémoire est trop grand
    if (this.memoryCache.size > this.maxMemoryCacheSize) {
      this.evictOldestEntry();
    }

    // Stocker en AsyncStorage
    try {
      await AsyncStorage.setItem(`cache_${key}`, JSON.stringify(entry));
    } catch (error) {
      console.error(`Erreur lors de l'écriture du cache ${key}:`, error);
    }
  }

  /**
   * Supprimer une entrée du cache
   */
  async remove(key: string): Promise<void> {
    this.memoryCache.delete(key);
    try {
      await AsyncStorage.removeItem(`cache_${key}`);
    } catch (error) {
      console.error(`Erreur lors de la suppression du cache ${key}:`, error);
    }
  }

  /**
   * Vider tout le cache
   */
  async clear(): Promise<void> {
    this.memoryCache.clear();

    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(k => k.startsWith('cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Erreur lors du vidage du cache:', error);
    }
  }

  /**
   * Obtenir ou calculer une valeur avec cache
   */
  async getOrCompute<T>(
    key: string,
    compute: () => Promise<T>,
    ttl: number = this.defaultTTL
  ): Promise<T> {
    // Vérifier le cache
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    // Calculer la valeur
    const data = await compute();

    // Stocker en cache
    await this.set(key, data, ttl);

    return data;
  }

  /**
   * Vérifier si une entrée est expirée
   */
  private isExpired<T>(entry: CacheEntry<T>): boolean {
    return Date.now() - entry.timestamp > entry.ttl;
  }

  /**
   * Supprimer l'entrée la plus ancienne du cache mémoire
   */
  private evictOldestEntry(): void {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.memoryCache.entries()) {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.memoryCache.delete(oldestKey);
    }
  }

  /**
   * Obtenir les statistiques du cache
   */
  getStats(): {
    memoryCacheSize: number;
    maxMemoryCacheSize: number;
    memoryUsagePercent: number;
  } {
    return {
      memoryCacheSize: this.memoryCache.size,
      maxMemoryCacheSize: this.maxMemoryCacheSize,
      memoryUsagePercent: (this.memoryCache.size / this.maxMemoryCacheSize) * 100,
    };
  }

  /**
   * Nettoyer les entrées expirées
   */
  async cleanup(): Promise<void> {
    // Nettoyer le cache mémoire
    for (const [key, entry] of this.memoryCache.entries()) {
      if (this.isExpired(entry)) {
        this.memoryCache.delete(key);
      }
    }

    // Nettoyer AsyncStorage
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(k => k.startsWith('cache_'));

      for (const key of cacheKeys) {
        const stored = await AsyncStorage.getItem(key);
        if (stored) {
          const entry: CacheEntry<any> = JSON.parse(stored);
          if (this.isExpired(entry)) {
            await AsyncStorage.removeItem(key);
          }
        }
      }
    } catch (error) {
      console.error('Erreur lors du nettoyage du cache:', error);
    }
  }
}

export const cacheService = new CacheService();
