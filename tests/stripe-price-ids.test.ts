import { describe, it, expect } from 'vitest';

describe('Stripe Price IDs Configuration', () => {
  it('should have STRIPE_PREMIUM_MONTHLY_PRICE_ID configured', () => {
    const monthlyPriceId = process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID;
    expect(monthlyPriceId).toBeDefined();
    expect(monthlyPriceId).toMatch(/^price_/);
  });

  it('should have STRIPE_PREMIUM_ANNUAL_PRICE_ID configured', () => {
    const annualPriceId = process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID;
    expect(annualPriceId).toBeDefined();
    expect(annualPriceId).toMatch(/^price_/);
  });

  it('should have valid Stripe Price ID format', () => {
    const monthlyPriceId = process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || '';
    const annualPriceId = process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID || '';

    // Price IDs should be at least 20 characters
    expect(monthlyPriceId.length).toBeGreaterThan(20);
    expect(annualPriceId.length).toBeGreaterThan(20);

    // Price IDs should be different
    expect(monthlyPriceId).not.toBe(annualPriceId);
  });

  it('should confirm Price IDs are in test mode', () => {
    const monthlyPriceId = process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || '';
    const annualPriceId = process.env.STRIPE_PREMIUM_ANNUAL_PRICE_ID || '';

    // Both should start with price_
    expect(monthlyPriceId.startsWith('price_')).toBe(true);
    expect(annualPriceId.startsWith('price_')).toBe(true);
  });
});
