/**
 * Alerts Service
 * Manages price alerts and notifications
 */

export type AlertType = 'price_target' | 'score_threshold' | 'volume_spike' | 'trend_change';

export interface PriceAlert {
  id: string;
  coinId: number;
  coinSymbol: string;
  type: AlertType;
  triggerValue: number; // Price target or score threshold
  comparison: 'above' | 'below'; // Trigger when price goes above or below
  isActive: boolean;
  createdAt: Date;
  lastTriggeredAt?: Date;
  notificationSent: boolean;
}

export interface AlertNotification {
  id: string;
  alertId: string;
  title: string;
  message: string;
  coinSymbol: string;
  currentValue: number;
  triggerValue: number;
  timestamp: Date;
  read: boolean;
}

/**
 * Create a new price alert
 */
export function createAlert(
  coinId: number,
  coinSymbol: string,
  type: AlertType,
  triggerValue: number,
  comparison: 'above' | 'below'
): PriceAlert {
  return {
    id: `alert_${Date.now()}_${Math.random()}`,
    coinId,
    coinSymbol,
    type,
    triggerValue,
    comparison,
    isActive: true,
    createdAt: new Date(),
    notificationSent: false,
  };
}

/**
 * Check if an alert should be triggered
 */
export function shouldTriggerAlert(
  alert: PriceAlert,
  currentValue: number
): boolean {
  if (!alert.isActive) {
    return false;
  }

  if (alert.comparison === 'above') {
    return currentValue >= alert.triggerValue;
  } else {
    return currentValue <= alert.triggerValue;
  }
}

/**
 * Generate notification message for alert
 */
export function generateAlertMessage(
  alert: PriceAlert,
  currentValue: number
): { title: string; message: string } {
  const direction = alert.comparison === 'above' ? '↑' : '↓';
  
  switch (alert.type) {
    case 'price_target':
      return {
        title: `${alert.coinSymbol} a atteint votre cible ${direction}`,
        message: `${alert.coinSymbol} est maintenant à $${currentValue.toFixed(2)} (cible: $${alert.triggerValue.toFixed(2)})`,
      };
    
    case 'score_threshold':
      return {
        title: `Score de ${alert.coinSymbol} ${direction} ${alert.triggerValue}`,
        message: `Le score d'analyse de ${alert.coinSymbol} a atteint ${currentValue.toFixed(0)}/100`,
      };
    
    case 'volume_spike':
      return {
        title: `Pic de volume détecté sur ${alert.coinSymbol}`,
        message: `Le volume de trading a augmenté de ${currentValue.toFixed(0)}%`,
      };
    
    case 'trend_change':
      return {
        title: `Changement de tendance sur ${alert.coinSymbol}`,
        message: `La tendance est passée à ${currentValue > 0 ? 'HAUSSIÈRE' : 'BAISSIÈRE'}`,
      };
    
    default:
      return {
        title: `Alerte sur ${alert.coinSymbol}`,
        message: `Valeur actuelle: ${currentValue}`,
      };
  }
}

/**
 * Create alert notification
 */
export function createAlertNotification(
  alert: PriceAlert,
  currentValue: number
): AlertNotification {
  const { title, message } = generateAlertMessage(alert, currentValue);

  return {
    id: `notif_${Date.now()}_${Math.random()}`,
    alertId: alert.id,
    title,
    message,
    coinSymbol: alert.coinSymbol,
    currentValue,
    triggerValue: alert.triggerValue,
    timestamp: new Date(),
    read: false,
  };
}

/**
 * Format alert for display
 */
export function formatAlertDisplay(alert: PriceAlert): string {
  const direction = alert.comparison === 'above' ? '>' : '<';
  const typeLabel = {
    price_target: 'Cible de prix',
    score_threshold: 'Seuil de score',
    volume_spike: 'Pic de volume',
    trend_change: 'Changement de tendance',
  };

  return `${alert.coinSymbol} ${typeLabel[alert.type]} ${direction} ${alert.triggerValue}`;
}

/**
 * Get alert statistics
 */
export function getAlertStats(alerts: PriceAlert[]): {
  total: number;
  active: number;
  triggered: number;
  byType: Record<AlertType, number>;
} {
  const stats = {
    total: alerts.length,
    active: alerts.filter(a => a.isActive).length,
    triggered: alerts.filter(a => a.lastTriggeredAt).length,
    byType: {
      price_target: 0,
      score_threshold: 0,
      volume_spike: 0,
      trend_change: 0,
    },
  };

  alerts.forEach(alert => {
    stats.byType[alert.type]++;
  });

  return stats;
}

/**
 * Delete alert
 */
export function deleteAlert(alerts: PriceAlert[], alertId: string): PriceAlert[] {
  return alerts.filter(a => a.id !== alertId);
}

/**
 * Toggle alert active status
 */
export function toggleAlert(alert: PriceAlert): PriceAlert {
  return {
    ...alert,
    isActive: !alert.isActive,
  };
}

/**
 * Update alert
 */
export function updateAlert(
  alert: PriceAlert,
  updates: Partial<PriceAlert>
): PriceAlert {
  return {
    ...alert,
    ...updates,
  };
}
