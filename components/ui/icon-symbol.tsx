// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  // Portefeuille
  "briefcase.fill": "account-balance-wallet",
  // Alertes
  "bell.fill": "notifications",
  // Graphiques / Marché
  "chart.bar.fill": "bar-chart",
  "chart.line.uptrend.xyaxis": "trending-up",
  // Paramètres
  "gearshape.fill": "settings",
  // Comparaison
  "arrow.left.arrow.right": "compare-arrows",
  // Étoile / Favoris
  "star.fill": "star",
  "star": "star-border",
  // Recherche
  "magnifyingglass": "search",
  // Plus
  "plus": "add",
  "plus.circle.fill": "add-circle",
  // Corbeille
  "trash.fill": "delete",
  // Fermer
  "xmark": "close",
  "xmark.circle.fill": "cancel",
  // Flèches
  "arrow.up": "arrow-upward",
  "arrow.down": "arrow-downward",
  "arrow.up.right": "north-east",
  "arrow.down.right": "south-east",
  // Info
  "info.circle.fill": "info",
  // Portefeuille / Finance
  "dollarsign.circle.fill": "monetization-on",
  "creditcard.fill": "credit-card",
  // Notifications
  "bell.badge.fill": "notification-important",
  // Partage
  "square.and.arrow.up": "share",
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
