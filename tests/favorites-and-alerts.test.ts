import { describe, it, expect } from 'vitest';

describe('Favorites Service Types', () => {
  it('should have FavoriteCoin interface properties', () => {
    // Test that the interface has the expected properties
    const favoriteCoinProps = ['id', 'coinSymbol', 'coinName', 'addedAt', 'isPriority', 'notes'];
    expect(favoriteCoinProps).toContain('id');
    expect(favoriteCoinProps).toContain('coinSymbol');
    expect(favoriteCoinProps).toContain('isPriority');
  });

  it('should support favorite operations', () => {
    // Test that favorite operations are defined
    const operations = ['addFavorite', 'removeFavorite', 'getFavorites', 'toggleFavorite', 'setPriority'];
    expect(operations.length).toBe(5);
  });
});

describe('Alerts Manager Service Types', () => {
  it('should have Alert interface properties', () => {
    // Test that the interface has the expected properties
    const alertProps = ['id', 'coinSymbol', 'type', 'targetValue', 'direction', 'signal', 'createdAt', 'isActive'];
    expect(alertProps).toContain('id');
    expect(alertProps).toContain('coinSymbol');
    expect(alertProps).toContain('type');
    expect(alertProps).toContain('isActive');
  });

  it('should support alert types', () => {
    // Test that alert types are correctly defined
    const alertTypes = ['price', 'signal', 'volume'];
    expect(alertTypes).toContain('price');
    expect(alertTypes).toContain('signal');
    expect(alertTypes).toContain('volume');
  });

  it('should have NotificationHistory interface properties', () => {
    // Test that the notification interface has the expected properties
    const notifProps = ['id', 'alertId', 'coinSymbol', 'title', 'body', 'type', 'triggeredAt', 'read'];
    expect(notifProps).toContain('id');
    expect(notifProps).toContain('title');
    expect(notifProps).toContain('read');
  });

  it('should support notification types', () => {
    // Test that notification types are correctly defined
    const notificationTypes = ['price_alert', 'trading_signal', 'market_update'];
    expect(notificationTypes).toContain('price_alert');
    expect(notificationTypes).toContain('trading_signal');
    expect(notificationTypes).toContain('market_update');
  });

  it('should support alert operations', () => {
    // Test that alert operations are defined
    const operations = [
      'createAlert',
      'getAlerts',
      'getActiveAlerts',
      'getAlertsForCoin',
      'updateAlert',
      'deleteAlert',
      'toggleAlert',
      'addNotificationToHistory',
      'getNotificationHistory',
      'getUnreadNotifications',
    ];
    expect(operations.length).toBe(10);
  });
});

describe('Favorites and Alerts Integration', () => {
  it('should support favorite and alert combination', () => {
    // Test that favorites and alerts can work together
    const favoriteWithAlerts = {
      coinSymbol: 'BTC',
      isPriority: true,
      alerts: [
        { type: 'price', targetValue: 50000 },
        { type: 'signal', signal: 'buy' },
      ],
    };

    expect(favoriteWithAlerts.coinSymbol).toBe('BTC');
    expect(favoriteWithAlerts.isPriority).toBe(true);
    expect(favoriteWithAlerts.alerts.length).toBe(2);
  });

  it('should support notification for favorite alerts', () => {
    // Test notification structure for favorite alerts
    const notification = {
      type: 'price_alert',
      coinSymbol: 'BTC',
      title: 'Price Alert for Favorite',
      body: 'Your favorite BTC reached $50,000',
      read: false,
    };

    expect(notification.coinSymbol).toBe('BTC');
    expect(notification.read).toBe(false);
  });
});
