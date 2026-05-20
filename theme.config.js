/** @type {const} */
const themeColors = {
  // CryptoPulse brand colors - Dark mode by default with pure black background
  primary: { light: '#0A7EA4', dark: '#00D9FF' },      // Cyan blue - brighter in dark mode
  background: { light: '#FFFFFF', dark: '#000000' },   // Pure black background for dark mode
  surface: { light: '#F8FAFC', dark: '#111827' },      // Light surface / dark surface (near black)
  foreground: { light: '#0F1419', dark: '#FFFFFF' },   // Dark text / white text
  muted: { light: '#64748B', dark: '#9CA3AF' },        // Muted gray for secondary text
  border: { light: '#E2E8F0', dark: '#374151' },       // Light border / dark border
  success: { light: '#22C55E', dark: '#4ADE80' },      // Green - gains, uptrends
  warning: { light: '#F59E0B', dark: '#FBBF24' },      // Amber - caution, alerts
  error: { light: '#EF4444', dark: '#F87171' },        // Red - losses, downtrends
};

module.exports = { themeColors };
