/**
 * CoinMarketCap API Service
 * Handles all interactions with the CoinMarketCap API
 * Note: For production, you'll need to set COINMARKETCAP_API_KEY in environment variables
 */

export interface CoinData {
  id: number;
  name: string;
  symbol: string;
  slug: string;
  cmc_rank: number;
  circulating_supply: number;
  total_supply: number;
  max_supply: number | null;
  last_updated: string;
  quote: {
    USD: {
      price: number;
      volume_24h: number;
      volume_change_24h: number;
      percent_change_1h: number;
      percent_change_24h: number;
      percent_change_7d: number;
      percent_change_30d: number;
      market_cap: number;
      market_cap_dominance: number;
      fully_diluted_market_cap: number;
      last_updated: string;
    };
  };
}

export interface GlobalMetrics {
  active_cryptocurrencies: number;
  total_market_cap: number;
  total_volume_24h: number;
  btc_dominance: number;
  eth_dominance: number;
  fear_and_greed_index?: number;
}

export interface CoinListResponse {
  data: CoinData[];
  status: {
    timestamp: string;
    error_code: number;
    error_message: string | null;
    elapsed: number;
    credit_count: number;
  };
}

export interface GlobalResponse {
  data: {
    btc_dominance: number;
    eth_dominance: number;
    active_cryptocurrencies: number;
    total_market_cap: {
      USD: number;
    };
    total_volume_24h: {
      USD: number;
    };
    last_updated: string;
  };
  status: {
    timestamp: string;
    error_code: number;
    error_message: string | null;
    elapsed: number;
    credit_count: number;
  };
}

const BASE_URL = 'https://pro-api.coinmarketcap.com/v1';

// Cache de la clé API en mémoire
let cachedApiKey: string | null = null;

/**
 * Charger la clé API depuis AsyncStorage (configurée dans les Paramètres)
 */
export async function loadApiKeyFromStorage(): Promise<string> {
  try {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const settings = await AsyncStorage.getItem('app_settings');
    if (settings) {
      const parsed = JSON.parse(settings);
      if (parsed.apiKey) {
        cachedApiKey = parsed.apiKey;
        return parsed.apiKey;
      }
    }
  } catch (error) {
    // Silently fail
  }
  return '';
}

/**
 * Get the API key from environment or use a demo key
 * In production, this should be stored securely
 */
function getApiKey(): string {
  // Priorité : cache mémoire > variable d'environnement
  return cachedApiKey || process.env.COINMARKETCAP_API_KEY || '';
}

/**
 * Fetch latest cryptocurrency listings with price data
 * @param limit - Number of cryptocurrencies to fetch (default: 100)
 * @param start - Starting position (default: 1)
 */
export async function getLatestListings(limit: number = 100, start: number = 1): Promise<CoinData[]> {
  try {
    const apiKey = getApiKey();
    
    // If no API key, return mock data for development
    if (!apiKey) {
      console.warn('CoinMarketCap API key not set, using mock data with 100+ coins');
      const allCoins = getMockCoinData();
      return allCoins.slice(start - 1, start - 1 + limit);
    }

    const url = new URL(`${BASE_URL}/cryptocurrency/listings/latest`);
    url.searchParams.append('start', start.toString());
    url.searchParams.append('limit', limit.toString());
    url.searchParams.append('convert', 'USD');

    const response = await fetch(url.toString(), {
      headers: {
        'X-CMC_PRO_API_KEY': apiKey,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`CoinMarketCap API error: ${response.status}`);
    }

    const data: CoinListResponse = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching CoinMarketCap listings:', error);
    const allCoins = getMockCoinData();
    return allCoins.slice(start - 1, start - 1 + limit);
  }
}

/**
 * Fetch global market metrics
 */
export async function getGlobalMetrics(): Promise<GlobalMetrics> {
  try {
    const apiKey = getApiKey();
    
    if (!apiKey) {
      console.warn('CoinMarketCap API key not set, using mock data');
      return getMockGlobalMetrics();
    }

    const url = new URL(`${BASE_URL}/global-metrics/quotes/latest`);
    url.searchParams.append('convert', 'USD');

    const response = await fetch(url.toString(), {
      headers: {
        'X-CMC_PRO_API_KEY': apiKey,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`CoinMarketCap API error: ${response.status}`);
    }

    const data: GlobalResponse = await response.json();
    return {
      active_cryptocurrencies: data.data.active_cryptocurrencies,
      total_market_cap: data.data.total_market_cap.USD,
      total_volume_24h: data.data.total_volume_24h.USD,
      btc_dominance: data.data.btc_dominance,
      eth_dominance: data.data.eth_dominance,
    };
  } catch (error) {
    console.error('Error fetching global metrics:', error);
    return getMockGlobalMetrics();
  }
}

/**
 * Fetch specific coin data by ID
 */
export async function getCoinById(id: number): Promise<CoinData | null> {
  try {
    const apiKey = getApiKey();
    
    if (!apiKey) {
      const mockData = getMockCoinData();
      return mockData.find(coin => coin.id === id) || null;
    }

    const url = new URL(`${BASE_URL}/cryptocurrency/quotes/latest`);
    url.searchParams.append('id', id.toString());
    url.searchParams.append('convert', 'USD');

    const response = await fetch(url.toString(), {
      headers: {
        'X-CMC_PRO_API_KEY': apiKey,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`CoinMarketCap API error: ${response.status}`);
    }

    const data: CoinListResponse = await response.json();
    return data.data[0] || null;
  } catch (error) {
    console.error('Error fetching coin data:', error);
    return null;
  }
}

/**
 * Mock data for development when API key is not available
 * Generates 100+ realistic coins with varying prices and trends
 */
function getMockCoinData(): CoinData[] {
  const coinNames = [
    { name: 'Bitcoin', symbol: 'BTC', id: 1, basePrice: 45000 },
    { name: 'Ethereum', symbol: 'ETH', id: 1027, basePrice: 2800 },
    { name: 'Tether', symbol: 'USDT', id: 825, basePrice: 1.0 },
    { name: 'BNB', symbol: 'BNB', id: 1839, basePrice: 620 },
    { name: 'XRP', symbol: 'XRP', id: 52, basePrice: 2.5 },
    { name: 'Solana', symbol: 'SOL', id: 5426, basePrice: 180 },
    { name: 'Cardano', symbol: 'ADA', id: 2010, basePrice: 1.2 },
    { name: 'Dogecoin', symbol: 'DOGE', id: 74, basePrice: 0.35 },
    { name: 'Polkadot', symbol: 'DOT', id: 6636, basePrice: 38 },
    { name: 'Polygon', symbol: 'MATIC', id: 3890, basePrice: 1.1 },
    { name: 'Litecoin', symbol: 'LTC', id: 2, basePrice: 2100 },
    { name: 'Bitcoin Cash', symbol: 'BCH', id: 1831, basePrice: 580 },
    { name: 'Chainlink', symbol: 'LINK', id: 1975, basePrice: 28 },
    { name: 'Uniswap', symbol: 'UNI', id: 7083, basePrice: 18 },
    { name: 'Avalanche', symbol: 'AVAX', id: 5805, basePrice: 85 },
    { name: 'Cosmos', symbol: 'ATOM', id: 3794, basePrice: 12 },
    { name: 'Monero', symbol: 'XMR', id: 328, basePrice: 185 },
    { name: 'Stellar', symbol: 'XLM', id: 512, basePrice: 0.35 },
    { name: 'Vechain', symbol: 'VET', id: 3077, basePrice: 0.08 },
    { name: 'Filecoin', symbol: 'FIL', id: 2280, basePrice: 18 },
    { name: 'Theta', symbol: 'THETA', id: 3945, basePrice: 3.5 },
    { name: 'Aave', symbol: 'AAVE', id: 7060, basePrice: 380 },
    { name: 'Curve', symbol: 'CRV', id: 6538, basePrice: 1.2 },
    { name: 'Maker', symbol: 'MKR', id: 1518, basePrice: 2800 },
    { name: 'Compound', symbol: 'COMP', id: 5692, basePrice: 185 },
    { name: 'Yearn Finance', symbol: 'YFI', id: 5864, basePrice: 8500 },
    { name: 'Balancer', symbol: 'BAL', id: 5728, basePrice: 18 },
    { name: 'Synthetix', symbol: 'SNX', id: 2586, basePrice: 8.5 },
    { name: 'Sushiswap', symbol: 'SUSHI', id: 6758, basePrice: 2.2 },
    { name: 'Pancakeswap', symbol: 'CAKE', id: 7111, basePrice: 3.8 },
    { name: 'Decentraland', symbol: 'MANA', id: 1966, basePrice: 0.85 },
    { name: 'Sandbox', symbol: 'SAND', id: 6210, basePrice: 0.65 },
    { name: 'Axie Infinity', symbol: 'AXS', id: 6783, basePrice: 12 },
    { name: 'Enjin Coin', symbol: 'ENJ', id: 2130, basePrice: 0.65 },
    { name: 'Flow', symbol: 'FLOW', id: 4558, basePrice: 2.8 },
    { name: 'Tezos', symbol: 'XTZ', id: 2011, basePrice: 1.8 },
    { name: 'Algorand', symbol: 'ALGO', id: 4030, basePrice: 0.45 },
    { name: 'Hedera', symbol: 'HBAR', id: 7659, basePrice: 0.12 },
    { name: 'Harmony', symbol: 'ONE', id: 3945, basePrice: 0.028 },
    { name: 'Fantom', symbol: 'FTM', id: 3513, basePrice: 0.85 },
    { name: 'Elrond', symbol: 'EGLD', id: 6892, basePrice: 185 },
    { name: 'Zilliqa', symbol: 'ZIL', id: 2469, basePrice: 0.065 },
    { name: 'Waves', symbol: 'WAVES', id: 1274, basePrice: 12 },
    { name: 'NEO', symbol: 'NEO', id: 1376, basePrice: 28 },
    { name: 'TRON', symbol: 'TRX', id: 1958, basePrice: 0.12 },
    { name: 'EOS', symbol: 'EOS', id: 1765, basePrice: 2.2 },
    { name: 'Iota', symbol: 'IOTA', id: 1720, basePrice: 0.35 },
    { name: 'Dash', symbol: 'DASH', id: 131, basePrice: 185 },
    { name: 'Zcash', symbol: 'ZEC', id: 1437, basePrice: 185 },
    { name: 'Quant', symbol: 'QNT', id: 3155, basePrice: 185 },
    { name: 'Loopring', symbol: 'LRC', id: 1934, basePrice: 0.35 },
    { name: 'Immutable X', symbol: 'IMX', id: 10603, basePrice: 2.2 },
    { name: 'Arbitrum', symbol: 'ARB', id: 11841, basePrice: 1.8 },
    { name: 'Optimism', symbol: 'OP', id: 11840, basePrice: 2.5 },
    { name: 'Starknet', symbol: 'STRK', id: 13133, basePrice: 0.85 },
    { name: 'Aptos', symbol: 'APT', id: 12360, basePrice: 12 },
    { name: 'Sui', symbol: 'SUI', id: 20947, basePrice: 1.2 },
    { name: 'Sei', symbol: 'SEI', id: 20187, basePrice: 0.35 },
    { name: 'Celestia', symbol: 'TIA', id: 22861, basePrice: 12 },
    { name: 'Dydx', symbol: 'DYDX', id: 28324, basePrice: 2.8 },
    { name: 'Injective', symbol: 'INJ', id: 7226, basePrice: 28 },
    { name: 'Kava', symbol: 'KAVA', id: 4846, basePrice: 2.2 },
    { name: 'Osmosis', symbol: 'OSMO', id: 12220, basePrice: 1.2 },
    { name: 'Juno', symbol: 'JUNO', id: 12570, basePrice: 8.5 },
    { name: 'Akash', symbol: 'AKT', id: 10176, basePrice: 3.8 },
    { name: 'Sentinel', symbol: 'DVPN', id: 7039, basePrice: 0.065 },
    { name: 'Rune', symbol: 'RUNE', id: 4157, basePrice: 8.5 },
    { name: 'Celo', symbol: 'CELO', id: 5567, basePrice: 1.2 },
    { name: 'Gnosis', symbol: 'GNO', id: 1659, basePrice: 380 },
    { name: 'Metis', symbol: 'METIS', id: 9640, basePrice: 185 },
    { name: 'Linea', symbol: 'LINEA', id: 27659, basePrice: 0.85 },
    { name: 'Scroll', symbol: 'SCROLL', id: 28326, basePrice: 0.65 },
    { name: 'Base', symbol: 'BASE', id: 28325, basePrice: 0.45 },
    { name: 'Mantle', symbol: 'MNT', id: 27303, basePrice: 0.85 },
    { name: 'Blast', symbol: 'BLAST', id: 28328, basePrice: 0.35 },
    { name: 'Mode', symbol: 'MODE', id: 28329, basePrice: 0.28 },
    { name: 'Worldcoin', symbol: 'WLD', id: 13502, basePrice: 8.5 },
    { name: 'Fetch.ai', symbol: 'FET', id: 7891, basePrice: 2.8 },
    { name: 'Render', symbol: 'RNDR', id: 5690, basePrice: 8.5 },
    { name: 'Livepeer', symbol: 'LPT', id: 3640, basePrice: 28 },
    { name: 'Arweave', symbol: 'AR', id: 5632, basePrice: 38 },
    { name: 'Helium', symbol: 'HNT', id: 7720, basePrice: 8.5 },
    { name: 'Bonk', symbol: 'BONK', id: 23095, basePrice: 0.000028 },
    { name: 'Floki', symbol: 'FLOKI', id: 24586, basePrice: 0.000085 },
    { name: 'Shiba Inu', symbol: 'SHIB', id: 5994, basePrice: 0.000012 },
    { name: 'Pepe', symbol: 'PEPE', id: 24478, basePrice: 0.0000065 },
    { name: 'Gala', symbol: 'GALA', id: 7080, basePrice: 0.065 },
    { name: 'Blur', symbol: 'BLUR', id: 24693, basePrice: 0.65 },
    { name: 'Lido', symbol: 'LDO', id: 8000, basePrice: 2.8 },
    { name: 'Rocket Pool', symbol: 'RPL', id: 5807, basePrice: 38 },
    { name: 'Stader', symbol: 'SD', id: 24693, basePrice: 0.85 },
    { name: 'Pendle', symbol: 'PENDLE', id: 28324, basePrice: 2.2 },
    { name: 'Ondo', symbol: 'ONDO', id: 28325, basePrice: 0.85 },
    { name: 'Eigenlayer', symbol: 'EIGEN', id: 28326, basePrice: 3.8 },
    { name: 'Symbiotic', symbol: 'SYM', id: 28327, basePrice: 1.2 },
    { name: 'Meme', symbol: 'MEME', id: 28328, basePrice: 0.000085 },
    { name: 'Pixel', symbol: 'PIXEL', id: 28329, basePrice: 0.85 },
    { name: 'Degen', symbol: 'DEGEN', id: 28330, basePrice: 0.000065 },
    { name: 'Retardio', symbol: 'RETARD', id: 28331, basePrice: 0.000028 },
  ];

  return coinNames.map((coin, index) => {
    const variance = 0.8 + Math.random() * 0.4; // 80% to 120% variance
    const price = coin.basePrice * variance;
    const change24h = (Math.random() - 0.5) * 20;
    const volume = Math.random() * 1000000000 + 1000000;
    const marketCap = price * (Math.random() * 1000000000 + 1000000);

    return {
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      slug: coin.name.toLowerCase().replace(/\s+/g, '-'),
      cmc_rank: index + 1,
      circulating_supply: Math.random() * 1000000000 + 1000000,
      total_supply: Math.random() * 1000000000 + 1000000,
      max_supply: Math.random() > 0.5 ? null : Math.random() * 1000000000 + 1000000,
      last_updated: new Date().toISOString(),
      quote: {
        USD: {
          price,
          volume_24h: volume,
          volume_change_24h: (Math.random() - 0.5) * 30,
          percent_change_1h: (Math.random() - 0.5) * 5,
          percent_change_24h: change24h,
          percent_change_7d: (Math.random() - 0.5) * 50,
          percent_change_30d: (Math.random() - 0.5) * 100,
          market_cap: marketCap,
          market_cap_dominance: Math.random() * 5,
          fully_diluted_market_cap: marketCap * 1.2,
          last_updated: new Date().toISOString(),
        },
      },
    };
  });
}

function getMockGlobalMetrics(): GlobalMetrics {
  return {
    active_cryptocurrencies: 12500,
    total_market_cap: 1960000000000,
    total_volume_24h: 92500000000,
    btc_dominance: 48.5,
    eth_dominance: 17.5,
    fear_and_greed_index: 65,
  };
}
