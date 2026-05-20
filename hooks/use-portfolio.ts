/**
 * Hook React pour le Portefeuille
 */

import { useState, useEffect, useCallback } from 'react';
import { portfolioService, PortfolioPosition, PortfolioStats } from '@/lib/services/portfolio-service';

export function usePortfolio() {
  const [positions, setPositions] = useState<PortfolioPosition[]>([]);
  const [stats, setStats] = useState<PortfolioStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialiser le service
  useEffect(() => {
    const init = async () => {
      await portfolioService.initialize();
      updatePositions();
    };
    init();
  }, []);

  // Mettre à jour les positions
  const updatePositions = useCallback(() => {
    const positions = portfolioService.getPositions();
    const stats = portfolioService.calculateStats();
    setPositions(positions);
    setStats(stats);
    setLoading(false);
  }, []);

  // Ajouter une position
  const addPosition = useCallback(
    async (symbol: string, name: string, quantity: number, buyPrice: number, notes?: string) => {
      await portfolioService.addPosition(symbol, name, quantity, buyPrice, notes);
      updatePositions();
    },
    [updatePositions]
  );

  // Mettre à jour une position
  const updatePosition = useCallback(
    async (id: string, updates: Partial<PortfolioPosition>) => {
      await portfolioService.updatePosition(id, updates);
      updatePositions();
    },
    [updatePositions]
  );

  // Supprimer une position
  const removePosition = useCallback(
    async (id: string) => {
      await portfolioService.removePosition(id);
      updatePositions();
    },
    [updatePositions]
  );

  // Mettre à jour les prix actuels
  const updateCurrentPrices = useCallback(
    async (priceMap: Record<string, number>) => {
      await portfolioService.updateCurrentPrices(priceMap);
      updatePositions();
    },
    [updatePositions]
  );

  // Obtenir la répartition
  const getAllocation = useCallback(() => {
    return portfolioService.getPortfolioAllocation();
  }, []);

  // Obtenir la performance d'une position
  const getPositionPerformance = useCallback((id: string) => {
    return portfolioService.getPositionPerformance(id);
  }, []);

  // Vider le portefeuille
  const clearPortfolio = useCallback(async () => {
    await portfolioService.clear();
    updatePositions();
  }, [updatePositions]);

  return {
    positions,
    stats,
    loading,
    addPosition,
    updatePosition,
    removePosition,
    updateCurrentPrices,
    getAllocation,
    getPositionPerformance,
    clearPortfolio,
  };
}
