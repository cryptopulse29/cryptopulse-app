/**
 * Affiliate Service
 * Manages affiliate links and partnership tracking
 */

export interface AffiliateLink {
  id: string;
  partner: 'binance' | 'kraken' | 'other';
  url: string;
  referralCode?: string;
  commissionRate: number; // Percentage
  description: string;
}

export interface AffiliateTracking {
  linkId: string;
  userId: string;
  clickedAt: Date;
  convertedAt?: Date;
  amount?: number;
  status: 'clicked' | 'converted' | 'pending';
}

/**
 * Affiliate links configuration
 * In production, these would come from a backend API
 */
export const AFFILIATE_LINKS: Record<string, AffiliateLink> = {
  binance_signup: {
    id: 'binance_signup',
    partner: 'binance',
    url: 'https://www.binance.com/en/register',
    referralCode: 'YOUR_BINANCE_REFERRAL_CODE', // Replace with actual code
    commissionRate: 20, // 20% commission on trading fees
    description: 'Inscrivez-vous sur Binance et obtenez 20% de réduction sur les frais de trading',
  },
  kraken_signup: {
    id: 'kraken_signup',
    partner: 'kraken',
    url: 'https://www.kraken.com/signup',
    referralCode: 'YOUR_KRAKEN_REFERRAL_CODE', // Replace with actual code
    commissionRate: 15, // 15% commission
    description: 'Rejoignez Kraken et bénéficiez de réductions exclusives',
  },
};

/**
 * Get all affiliate links
 */
export function getAffiliateLinks(): AffiliateLink[] {
  return Object.values(AFFILIATE_LINKS);
}

/**
 * Get affiliate link by ID
 */
export function getAffiliateLink(linkId: string): AffiliateLink | undefined {
  return AFFILIATE_LINKS[linkId];
}

/**
 * Get links by partner
 */
export function getLinksByPartner(partner: 'binance' | 'kraken' | 'other'): AffiliateLink[] {
  return Object.values(AFFILIATE_LINKS).filter(link => link.partner === partner);
}

/**
 * Format affiliate URL with tracking
 * In production, this would use a URL shortener and tracking service
 */
export function formatAffiliateUrl(link: AffiliateLink, userId: string): string {
  const url = new URL(link.url);
  
  // Add referral code if available
  if (link.referralCode) {
    if (link.partner === 'binance') {
      url.searchParams.append('ref', link.referralCode);
    } else if (link.partner === 'kraken') {
      url.searchParams.append('ref', link.referralCode);
    }
  }
  
  // Add tracking parameters
  url.searchParams.append('utm_source', 'cryptopulse');
  url.searchParams.append('utm_medium', 'app');
  url.searchParams.append('utm_campaign', 'affiliate');
  url.searchParams.append('user_id', userId);
  
  return url.toString();
}

/**
 * Track affiliate click
 */
export function trackAffiliateClick(linkId: string, userId: string): AffiliateTracking {
  return {
    linkId,
    userId,
    clickedAt: new Date(),
    status: 'clicked',
  };
}

/**
 * Track affiliate conversion
 */
export function trackAffiliateConversion(
  tracking: AffiliateTracking,
  amount: number
): AffiliateTracking {
  return {
    ...tracking,
    convertedAt: new Date(),
    amount,
    status: 'converted',
  };
}

/**
 * Calculate estimated earnings
 */
export function calculateEstimatedEarnings(
  conversions: AffiliateTracking[],
  links: Record<string, AffiliateLink> = AFFILIATE_LINKS
): number {
  return conversions.reduce((total, conversion) => {
    const link = links[conversion.linkId];
    if (link && conversion.amount) {
      return total + (conversion.amount * link.commissionRate) / 100;
    }
    return total;
  }, 0);
}

/**
 * Get affiliate dashboard stats
 */
export function getAffiliateStats(conversions: AffiliateTracking[]) {
  const totalClicks = conversions.filter(c => c.status === 'clicked').length;
  const totalConversions = conversions.filter(c => c.status === 'converted').length;
  const totalEarnings = calculateEstimatedEarnings(conversions);
  const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;

  return {
    totalClicks,
    totalConversions,
    totalEarnings,
    conversionRate,
  };
}

/**
 * Get partner-specific stats
 */
export function getPartnerStats(conversions: AffiliateTracking[], partner: 'binance' | 'kraken' | 'other') {
  const partnerConversions = conversions.filter(c => {
    const link = AFFILIATE_LINKS[c.linkId];
    return link && link.partner === partner;
  });

  return {
    clicks: partnerConversions.filter(c => c.status === 'clicked').length,
    conversions: partnerConversions.filter(c => c.status === 'converted').length,
    earnings: calculateEstimatedEarnings(partnerConversions),
  };
}
