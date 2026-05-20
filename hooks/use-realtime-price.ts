/**
 * Hook React pour les Mises à Jour de Prix en Temps Réel
 */

import { useEffect, useState, useCallback } from 'react';
import { realtimePriceService, PriceUpdate, PriceAnimationState } from '@/lib/services/realtime-price-service';

export interface UseRealtimePriceOptions {
  symbol: string;
  initialPrice?: number;
  initialScore?: number;
  updateInterval?: number;
}

export function useRealtimePrice({
  symbol,
  initialPrice = 0,
  initialScore = 50,
  updateInterval = 2000,
}: UseRealtimePriceOptions) {
  const [priceUpdate, setPriceUpdate] = useState<PriceUpdate | undefined>(undefined);
  const [animationState, setAnimationState] = useState<PriceAnimationState>({
    isAnimating: false,
    animationDirection: 'neutral',
    animationIntensity: 0,
  });

  useEffect(() => {
    // Initialiser la pièce si elle ne l'est pas déjà
    if (!realtimePriceService.getPrice(symbol)) {
      realtimePriceService.initializeCoin(symbol, initialPrice, initialScore);
    }

    // Obtenir le prix initial
    const initialUpdate = realtimePriceService.getPrice(symbol);
    if (initialUpdate) {
      setPriceUpdate(initialUpdate);
    }

    // S'abonner aux mises à jour de prix
    const unsubscribePrice = realtimePriceService.subscribe((update) => {
      if (update.symbol === symbol) {
        setPriceUpdate(update);
      }
    });

    // S'abonner aux mises à jour d'animation
    const unsubscribeAnimation = realtimePriceService.subscribeToAnimation((sym, state) => {
      if (sym === symbol) {
        setAnimationState(state);
      }
    });

    // Démarrer les mises à jour en temps réel
    realtimePriceService.startRealtimeUpdates(symbol, updateInterval);

    // Nettoyage
    return () => {
      unsubscribePrice();
      unsubscribeAnimation();
      realtimePriceService.stopRealtimeUpdates(symbol);
    };
  }, [symbol, initialPrice, initialScore, updateInterval]);

  return {
    priceUpdate,
    animationState,
    isUp: priceUpdate?.isUp ?? false,
    price: priceUpdate?.price ?? initialPrice,
    changePercent24h: priceUpdate?.changePercent24h ?? 0,
    score: priceUpdate?.score ?? initialScore,
    scoreChange: priceUpdate?.scoreChange ?? 0,
  };
}

/**
 * Hook pour obtenir tous les prix en temps réel
 */
export function useAllRealtimePrices() {
  const [prices, setPrices] = useState<PriceUpdate[]>([]);

  useEffect(() => {
    // Obtenir les prix initiaux
    setPrices(realtimePriceService.getAllPrices());

    // S'abonner aux mises à jour
    const unsubscribe = realtimePriceService.subscribe(() => {
      setPrices(realtimePriceService.getAllPrices());
    });

    return () => unsubscribe();
  }, []);

  return prices;
}
