/**
 * Background Tasks Service
 * Handles background jobs and periodic alerts
 */

import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import { getActiveAlerts } from '@/lib/services/alerts-manager';
import { type Alert } from '@/lib/services/alerts-manager';

const BACKGROUND_FETCH_TASK = 'cryptopulse-background-fetch';
const CHECK_INTERVAL = 60 * 60; // 1 hour in seconds

/**
 * Register background fetch task
 */
export async function registerBackgroundFetchTask(): Promise<void> {
  try {
    // Define the background task
    TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
      try {
        console.log('[Background] Checking price alerts...');

        // Get all active alerts
        const alerts = await getActiveAlerts();

        if (alerts.length === 0) {
          console.log('[Background] No active alerts');
          return BackgroundFetch.BackgroundFetchResult.NoData;
        }

        // Check each alert
        let alertsTriggered = 0;

        for (const alert of alerts) {
          const triggered = await checkAlert(alert);
          if (triggered) {
            alertsTriggered++;
          }
        }

        console.log(`[Background] Triggered ${alertsTriggered} alerts`);

        return alertsTriggered > 0
          ? BackgroundFetch.BackgroundFetchResult.NewData
          : BackgroundFetch.BackgroundFetchResult.NoData;
      } catch (error) {
        console.error('[Background] Error in background task:', error);
        return BackgroundFetch.BackgroundFetchResult.Failed;
      }
    });

    // Register the background fetch
    await BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
      minimumInterval: CHECK_INTERVAL,
      stopOnTerminate: false,
      startOnBoot: true,
    });

    console.log('[Background] Background fetch task registered');
  } catch (error) {
    console.error('[Background] Error registering background task:', error);
  }
}

/**
 * Unregister background fetch task
 */
export async function unregisterBackgroundFetchTask(): Promise<void> {
  try {
    await BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
    console.log('[Background] Background fetch task unregistered');
  } catch (error) {
    console.error('[Background] Error unregistering background task:', error);
  }
}

/**
 * Check if an alert should be triggered
 */
async function checkAlert(alert: Alert): Promise<boolean> {
  try {
    // TODO: Fetch current price from API
    const currentPrice = 0; // Placeholder

    switch (alert.type) {
      case 'price':
        return checkPriceAlert(alert, currentPrice);

      case 'signal':
        return checkSignalAlert(alert);

      case 'volume':
        return checkVolumeAlert(alert);

      default:
        return false;
    }
  } catch (error) {
    console.error('[Background] Error checking alert:', error);
    return false;
  }
}

/**
 * Check price alert
 */
async function checkPriceAlert(alert: Alert, currentPrice: number): Promise<boolean> {
  if (!alert.targetValue) return false;

  const shouldTrigger =
    (alert.direction === 'above' && currentPrice >= alert.targetValue) ||
    (alert.direction === 'below' && currentPrice <= alert.targetValue);

  if (shouldTrigger) {
    // TODO: Send price alert notification
    console.log(`[Background] Price alert triggered for ${alert.coinSymbol}`);
    return true;
  }

  return false;
}

/**
 * Check signal alert
 */
async function checkSignalAlert(alert: Alert): Promise<boolean> {
  // TODO: Check for trading signals
  // This would involve analyzing technical indicators
  return false;
}

/**
 * Check volume alert
 */
async function checkVolumeAlert(alert: Alert): Promise<boolean> {
  // TODO: Check for volume spikes
  // This would involve comparing current volume to historical average
  return false;
}

/**
 * Get background fetch status
 */
export async function getBackgroundFetchStatus(): Promise<BackgroundFetch.BackgroundFetchStatus | null> {
  try {
    return await BackgroundFetch.getStatusAsync();
  } catch (error) {
    console.error('[Background] Error getting status:', error);
    return null;
  }
}

/**
 * Start periodic alert checks
 */
export async function startPeriodicAlertChecks(): Promise<void> {
  try {
    const status = await getBackgroundFetchStatus();

    if (status && status !== null) {
      await registerBackgroundFetchTask();
    } else {
      console.warn('[Background] Background fetch not available');
    }
  } catch (error) {
    console.error('[Background] Error starting periodic checks:', error);
  }
}

/**
 * Stop periodic alert checks
 */
export async function stopPeriodicAlertChecks(): Promise<void> {
  try {
    await unregisterBackgroundFetchTask();
  } catch (error) {
    console.error('[Background] Error stopping periodic checks:', error);
  }
}

/**
 * Manual alert check (for testing)
 */
export async function manualAlertCheck(): Promise<number> {
  try {
    console.log('[Background] Manual alert check started');

    const alerts = await getActiveAlerts();
    let triggeredCount = 0;

    for (const alert of alerts) {
      const triggered = await checkAlert(alert);
      if (triggered) {
        triggeredCount++;
      }
    }

    console.log(`[Background] Manual check completed: ${triggeredCount} alerts triggered`);
    return triggeredCount;
  } catch (error) {
    console.error('[Background] Error in manual alert check:', error);
    return 0;
  }
}
