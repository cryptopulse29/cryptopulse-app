/**
 * Service de Gestion des Erreurs et Résilience
 * Gère les erreurs, retry et fallback
 */

export interface ErrorContext {
  service: string;
  operation: string;
  error: Error;
  timestamp: number;
  retryCount?: number;
}

export interface RetryConfig {
  maxRetries: number;
  initialDelay: number; // ms
  maxDelay: number; // ms
  backoffMultiplier: number;
}

class ErrorHandlerService {
  private errors: ErrorContext[] = [];
  private maxErrorHistory = 100;
  private defaultRetryConfig: RetryConfig = {
    maxRetries: 3,
    initialDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2,
  };

  /**
   * Enregistrer une erreur
   */
  logError(context: ErrorContext): void {
    this.errors.push(context);

    // Garder seulement les N dernières erreurs
    if (this.errors.length > this.maxErrorHistory) {
      this.errors = this.errors.slice(-this.maxErrorHistory);
    }

    console.error(`[${context.service}] ${context.operation}:`, context.error);
  }

  /**
   * Exécuter une fonction avec retry automatique
   */
  async withRetry<T>(
    fn: () => Promise<T>,
    context: { service: string; operation: string },
    config?: Partial<RetryConfig>
  ): Promise<T> {
    const finalConfig = { ...this.defaultRetryConfig, ...config };
    let lastError: Error | null = null;
    let delay = finalConfig.initialDelay;

    for (let attempt = 0; attempt <= finalConfig.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < finalConfig.maxRetries) {
          console.warn(
            `[${context.service}] ${context.operation} - Tentative ${attempt + 1}/${finalConfig.maxRetries}, réessai dans ${delay}ms`
          );
          await this.delay(delay);
          delay = Math.min(delay * finalConfig.backoffMultiplier, finalConfig.maxDelay);
        }
      }
    }

    // Toutes les tentatives ont échoué
    this.logError({
      ...context,
      error: lastError || new Error('Unknown error'),
      timestamp: Date.now(),
      retryCount: finalConfig.maxRetries,
    });

    throw lastError;
  }

  /**
   * Exécuter une fonction avec fallback
   */
  async withFallback<T>(
    primary: () => Promise<T>,
    fallback: () => Promise<T> | T,
    context: { service: string; operation: string }
  ): Promise<T> {
    try {
      return await primary();
    } catch (error) {
      console.warn(
        `[${context.service}] ${context.operation} - Erreur primaire, utilisation du fallback`
      );
      this.logError({
        ...context,
        error: error instanceof Error ? error : new Error(String(error)),
        timestamp: Date.now(),
      });

      try {
        return await fallback();
      } catch (fallbackError) {
        this.logError({
          ...context,
          error: fallbackError instanceof Error ? fallbackError : new Error(String(fallbackError)),
          timestamp: Date.now(),
        });
        throw fallbackError;
      }
    }
  }

  /**
   * Attendre un certain temps
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Obtenir l'historique des erreurs
   */
  getErrorHistory(): ErrorContext[] {
    return [...this.errors];
  }

  /**
   * Obtenir les erreurs récentes
   */
  getRecentErrors(minutes: number = 5): ErrorContext[] {
    const cutoff = Date.now() - minutes * 60 * 1000;
    return this.errors.filter(e => e.timestamp > cutoff);
  }

  /**
   * Vérifier s'il y a des erreurs récentes
   */
  hasRecentErrors(service?: string, minutes: number = 5): boolean {
    const recent = this.getRecentErrors(minutes);
    if (service) {
      return recent.some(e => e.service === service);
    }
    return recent.length > 0;
  }

  /**
   * Nettoyer l'historique des erreurs
   */
  clearErrorHistory(): void {
    this.errors = [];
  }

  /**
   * Obtenir un résumé des erreurs
   */
  getErrorSummary(): Record<string, number> {
    const summary: Record<string, number> = {};

    this.errors.forEach(error => {
      const key = `${error.service}:${error.operation}`;
      summary[key] = (summary[key] || 0) + 1;
    });

    return summary;
  }

  /**
   * Vérifier la santé du système
   */
  getSystemHealth(): {
    status: 'healthy' | 'degraded' | 'critical';
    errorCount: number;
    recentErrors: number;
    services: Record<string, 'ok' | 'warning' | 'error'>;
  } {
    const errorCount = this.errors.length;
    const recentErrors = this.getRecentErrors(5).length;
    const summary = this.getErrorSummary();

    const services: Record<string, 'ok' | 'warning' | 'error'> = {};

    Object.entries(summary).forEach(([key, count]) => {
      const [service] = key.split(':');
      if (count > 5) services[service] = 'error';
      else if (count > 2) services[service] = 'warning';
      else services[service] = 'ok';
    });

    let status: 'healthy' | 'degraded' | 'critical' = 'healthy';
    if (recentErrors > 10) status = 'critical';
    else if (recentErrors > 5) status = 'degraded';

    return {
      status,
      errorCount,
      recentErrors,
      services,
    };
  }
}

export const errorHandlerService = new ErrorHandlerService();
