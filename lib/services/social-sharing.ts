/**
 * Social Sharing Service
 * Manages social sharing and referral links
 */

import { Share } from 'react-native';

export interface ShareContent {
  title: string;
  message: string;
  url?: string;
}

export interface ReferralLink {
  code: string;
  url: string;
  platform: 'twitter' | 'telegram' | 'email' | 'whatsapp' | 'generic';
}

/**
 * Generate referral code for user
 */
export function generateReferralCode(userId: string): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substr(2, 5);
  return `${userId.substr(0, 4)}${timestamp}${randomStr}`.toUpperCase();
}

/**
 * Build referral URL
 */
export function buildReferralUrl(baseUrl: string, referralCode: string): string {
  const params = new URLSearchParams({
    ref: referralCode,
    utm_source: 'app',
    utm_medium: 'referral',
    utm_campaign: 'user_share',
  });

  return `${baseUrl}?${params.toString()}`;
}

/**
 * Share alert on social media
 */
export async function shareAlert(
  coinSymbol: string,
  alertType: string,
  targetValue?: number,
  referralCode?: string
): Promise<boolean> {
  try {
    const baseUrl = 'https://cryptopulse.app';
    const referralUrl = referralCode ? buildReferralUrl(baseUrl, referralCode) : baseUrl;

    let message = '';
    switch (alertType) {
      case 'price':
        message = `🚨 Alerte Prix CryptoPulse\n\n${coinSymbol} a atteint $${targetValue?.toFixed(2)}\n\nSuivez les altcoins prometteurs avec CryptoPulse!\n\n${referralUrl}`;
        break;
      case 'signal':
        message = `📊 Signal de Trading CryptoPulse\n\n${coinSymbol} - Signal détecté!\n\nAnalysez les altcoins avec des indicateurs techniques avancés.\n\n${referralUrl}`;
        break;
      default:
        message = `💰 Découvrez CryptoPulse\n\nAnalysez les altcoins et identifiez les opportunités de croissance.\n\n${referralUrl}`;
    }

    const result = await Share.share({
      message,
      title: `CryptoPulse - ${coinSymbol}`,
      url: referralUrl,
    });

    return result.action !== Share.dismissedAction;
  } catch (error) {
    console.error('Error sharing alert:', error);
    return false;
  }
}

/**
 * Share favorite on social media
 */
export async function shareFavorite(
  coinSymbol: string,
  coinName: string,
  notes?: string,
  referralCode?: string
): Promise<boolean> {
  try {
    const baseUrl = 'https://cryptopulse.app';
    const referralUrl = referralCode ? buildReferralUrl(baseUrl, referralCode) : baseUrl;

    const message = `⭐ Favori CryptoPulse\n\n${coinSymbol} - ${coinName}\n${notes ? `📝 ${notes}\n` : ''}\nSuivez les altcoins prometteurs avec CryptoPulse!\n\n${referralUrl}`;

    const result = await Share.share({
      message,
      title: `CryptoPulse - ${coinSymbol} Favori`,
      url: referralUrl,
    });

    return result.action !== Share.dismissedAction;
  } catch (error) {
    console.error('Error sharing favorite:', error);
    return false;
  }
}

/**
 * Generate Twitter share link
 */
export function generateTwitterShareLink(
  text: string,
  referralCode?: string
): string {
  const baseUrl = 'https://cryptopulse.app';
  const referralUrl = referralCode ? buildReferralUrl(baseUrl, referralCode) : baseUrl;

  const twitterText = encodeURIComponent(`${text}\n\n${referralUrl}`);
  return `https://twitter.com/intent/tweet?text=${twitterText}`;
}

/**
 * Generate Telegram share link
 */
export function generateTelegramShareLink(
  text: string,
  referralCode?: string
): string {
  const baseUrl = 'https://cryptopulse.app';
  const referralUrl = referralCode ? buildReferralUrl(baseUrl, referralCode) : baseUrl;

  const telegramText = encodeURIComponent(`${text}\n\n${referralUrl}`);
  return `https://t.me/share/url?url=${encodeURIComponent(referralUrl)}&text=${telegramText}`;
}

/**
 * Generate WhatsApp share link
 */
export function generateWhatsAppShareLink(
  text: string,
  referralCode?: string
): string {
  const baseUrl = 'https://cryptopulse.app';
  const referralUrl = referralCode ? buildReferralUrl(baseUrl, referralCode) : baseUrl;

  const whatsappText = encodeURIComponent(`${text}\n\n${referralUrl}`);
  return `https://wa.me/?text=${whatsappText}`;
}

/**
 * Generate email share link
 */
export function generateEmailShareLink(
  subject: string,
  text: string,
  referralCode?: string
): string {
  const baseUrl = 'https://cryptopulse.app';
  const referralUrl = referralCode ? buildReferralUrl(baseUrl, referralCode) : baseUrl;

  const emailBody = encodeURIComponent(`${text}\n\n${referralUrl}`);
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${emailBody}`;
}

/**
 * Track referral click
 */
export async function trackReferralClick(
  referralCode: string,
  platform: string
): Promise<void> {
  try {
    // TODO: Send to analytics service
    console.log(`[Referral] Click tracked: ${referralCode} from ${platform}`);
  } catch (error) {
    console.error('Error tracking referral click:', error);
  }
}

/**
 * Track referral conversion
 */
export async function trackReferralConversion(
  referralCode: string,
  userId: string,
  subscriptionTier: string
): Promise<void> {
  try {
    // TODO: Send to analytics service
    console.log(`[Referral] Conversion tracked: ${referralCode} -> ${userId} (${subscriptionTier})`);
  } catch (error) {
    console.error('Error tracking referral conversion:', error);
  }
}

/**
 * Get referral statistics
 */
export interface ReferralStats {
  totalClicks: number;
  totalConversions: number;
  conversionRate: number;
  estimatedEarnings: number;
}

export async function getReferralStats(referralCode: string): Promise<ReferralStats> {
  try {
    // TODO: Fetch from backend
    return {
      totalClicks: 0,
      totalConversions: 0,
      conversionRate: 0,
      estimatedEarnings: 0,
    };
  } catch (error) {
    console.error('Error getting referral stats:', error);
    return {
      totalClicks: 0,
      totalConversions: 0,
      conversionRate: 0,
      estimatedEarnings: 0,
    };
  }
}
