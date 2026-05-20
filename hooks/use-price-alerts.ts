/**
 * Hook React pour les Alertes de Prix
 */

import { useEffect, useState } from 'react';
import { priceAlertsService, PriceAlert } from '@/lib/services/price-alerts-service';

export function usePriceAlerts() {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initAlerts = async () => {
      await priceAlertsService.initialize();
      setAlerts(priceAlertsService.getAlerts());
      setIsInitialized(true);
    };

    initAlerts();

    // S'abonner aux changements
    const unsubscribe = priceAlertsService.subscribe((updatedAlerts) => {
      setAlerts(updatedAlerts);
    });

    return () => unsubscribe();
  }, []);

  const createAlert = async (
    symbol: string,
    name: string,
    targetPrice: number,
    alertType: 'above' | 'below'
  ): Promise<PriceAlert> => {
    const currentPrice = 0; // Sera mis à jour par le service
    return priceAlertsService.createAlert(symbol, name, targetPrice, alertType, currentPrice);
  };

  const deleteAlert = async (id: string): Promise<void> => {
    return priceAlertsService.deleteAlert(id);
  };

  const updatePrice = async (symbol: string, currentPrice: number): Promise<PriceAlert[]> => {
    return priceAlertsService.updatePrice(symbol, currentPrice);
  };

  const resetAlert = async (id: string): Promise<void> => {
    return priceAlertsService.resetAlert(id);
  };

  const getActiveAlerts = (): PriceAlert[] => {
    return priceAlertsService.getActiveAlerts();
  };

  const getTriggeredAlerts = (): PriceAlert[] => {
    return priceAlertsService.getTriggeredAlerts();
  };

  return {
    alerts,
    isInitialized,
    createAlert,
    deleteAlert,
    updatePrice,
    resetAlert,
    getActiveAlerts,
    getTriggeredAlerts,
  };
}
