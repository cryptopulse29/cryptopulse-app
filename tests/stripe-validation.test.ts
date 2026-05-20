import { describe, it, expect } from 'vitest';

describe('Stripe Configuration Validation', () => {
  it('should have STRIPE_PUBLISHABLE_KEY configured', () => {
    const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY;
    expect(publishableKey).toBeDefined();
    expect(publishableKey).toMatch(/^pk_test_/);
  });

  it('should have STRIPE_SECRET_KEY_CUSTOM configured', () => {
    const secretKey = process.env.STRIPE_SECRET_KEY_CUSTOM;
    expect(secretKey).toBeDefined();
    expect(secretKey).toMatch(/^sk_test_/);
  });

  it('should validate Stripe key format', () => {
    const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY || '';
    const secretKey = process.env.STRIPE_SECRET_KEY_CUSTOM || '';

    // Publishable key should be at least 50 characters
    expect(publishableKey.length).toBeGreaterThan(50);

    // Secret key should be at least 50 characters
    expect(secretKey.length).toBeGreaterThan(50);
  });

  it('should confirm Stripe is in test mode', () => {
    const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY || '';
    const secretKey = process.env.STRIPE_SECRET_KEY_CUSTOM || '';

    // Both keys should be in test mode (pk_test_ and sk_test_)
    expect(publishableKey.startsWith('pk_test_')).toBe(true);
    expect(secretKey.startsWith('sk_test_')).toBe(true);
  });
});
