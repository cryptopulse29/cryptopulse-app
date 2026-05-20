/**
 * Service de Favoris Persistants
 * Gère l'ajout/suppression de favoris avec AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = 'cryptopulse_favorites';

export interface FavoritesCoin {
  id: number;
  symbol: string;
  name: string;
  addedAt: number;
}

class FavoritesService {
  private favorites: Map<number, FavoritesCoin> = new Map();
  private subscribers: Set<(favorites: FavoritesCoin[]) => void> = new Set();
  private isInitialized = false;

  /**
   * Initialiser le service en chargeant les favoris depuis AsyncStorage
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as FavoritesCoin[];
        this.favorites.clear();
        parsed.forEach(fav => {
          this.favorites.set(fav.id, fav);
        });
      }
      this.isInitialized = true;
    } catch (error) {
      console.error('Erreur lors du chargement des favoris:', error);
      this.isInitialized = true;
    }
  }

  /**
   * Ajouter un coin aux favoris
   */
  async addFavorite(id: number, symbol: string, name: string): Promise<void> {
    const favorite: FavoritesCoin = {
      id,
      symbol,
      name,
      addedAt: Date.now(),
    };

    this.favorites.set(id, favorite);
    await this.persist();
    this.notifySubscribers();
  }

  /**
   * Supprimer un coin des favoris
   */
  async removeFavorite(id: number): Promise<void> {
    this.favorites.delete(id);
    await this.persist();
    this.notifySubscribers();
  }

  /**
   * Vérifier si un coin est dans les favoris
   */
  isFavorite(id: number): boolean {
    return this.favorites.has(id);
  }

  /**
   * Obtenir tous les favoris
   */
  getFavorites(): FavoritesCoin[] {
    return Array.from(this.favorites.values()).sort((a, b) => b.addedAt - a.addedAt);
  }

  /**
   * Basculer le statut de favori
   */
  async toggleFavorite(id: number, symbol: string, name: string): Promise<boolean> {
    if (this.isFavorite(id)) {
      await this.removeFavorite(id);
      return false;
    } else {
      await this.addFavorite(id, symbol, name);
      return true;
    }
  }

  /**
   * S'abonner aux changements de favoris
   */
  subscribe(callback: (favorites: FavoritesCoin[]) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  /**
   * Notifier les abonnés
   */
  private notifySubscribers(): void {
    const favorites = this.getFavorites();
    this.subscribers.forEach(callback => callback(favorites));
  }

  /**
   * Persister les favoris dans AsyncStorage
   */
  private async persist(): Promise<void> {
    try {
      const favorites = Array.from(this.favorites.values());
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des favoris:', error);
    }
  }

  /**
   * Nettoyer le service
   */
  async clear(): Promise<void> {
    this.favorites.clear();
    this.subscribers.clear();
    try {
      await AsyncStorage.removeItem(FAVORITES_KEY);
    } catch (error) {
      console.error('Erreur lors de la suppression des favoris:', error);
    }
  }
}

export const favoritesService = new FavoritesService();
