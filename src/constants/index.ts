import { Feature, Language, NavItem, TrustIndicator } from "../types";

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "My Wallet", href: "#wallet" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export const FEATURES: Feature[] = [
  {
    title: "Military-Grade Security",
    description: "Advanced encryption and multi-layer protection keeps your assets safe from threats.",
    icon: "ShieldCheck",
  },
  {
    title: "Fast TRY Conversion",
    description: "Convert to Turkish Lira instantly with the best rates for gaming purchases.",
    icon: "RefreshCw",
  },
  {
    title: "Local Bank Integration",
    description: "Seamlessly connect with Turkish banks for quick deposits and withdrawals.",
    icon: "Building2",
  },
  {
    title: "Gaming Optimized",
    description: "Built with gamers in mind. One-click payments for Discord, Steam, Epic Games and more.",
    icon: "Gamepad2",
  },
];

export const PRICING_TIERS = [
  {
    name: 'Beginner',
    price: '$9.99',
    interval: 'month',
    description: 'Perfect for getting started',
    features: [
      '5 Free Virtual Cards',
      'Basic support',
      'Standard analytics',
      'Manual card creation',
      '3DS Code Support',
      '$3 per card after credits'
    ],
    level: 1,
    vccCredits: 5
  },
  {
    name: 'Premium',
    defaultPrice: '$39.99',
    upgradeFromBasic: '$20.00',
    upgradeFromBeginner: '$30.00',
    interval: 'month',
    description: 'For power users',
    features: [
      '50 Free Virtual Cards ',
      '24/7 priority support',
      'Instant card creation',
      'Custom card limits',
      '3DS Code Support',
      'Auto-buy features',
      '$3 per card after credits'
    ],
    highlighted: true,
    level: 3,
    vccCredits: 50
  },
  {
    name: 'Basic',
    price: '$19.99',
    upgradeFromBeginner: '$10.00',
    interval: 'month',
    description: 'Best for active gamers',
    features: [
      '30 Free Virtual Cards',
      'Priority support',
      'Instant card creation',
      'Auto-buy features',
      '3DS Code Support',
      '$3 per card after credits'
    ],
    level: 2,
    vccCredits: 30
  }
];

export const TRUST_INDICATORS: TrustIndicator[] = [
  {
    title: "Active Users",
    value: "2K+",
    description: "Trusted by gamers worldwide"
  },
  {
    title: "Transactions",
    value: "10K+",
    description: "Processed monthly"
  },
  {
    title: "Savings",
    value: "70%",
    description: "Average user savings"
  },
];

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "tr", name: "Türkçe", flag: "🇹🇷" },
  { code: "ru", name: "Русский", flag: "🇷🇺" },
  { code: "ar", name: "العربية", flag: "🇸🇦" },
];

export const HERO_TRANSLATIONS = {
  en: "Access gaming content at Turkish prices. Save up to 70%.",
  tr: "Türk fiyatlarıyla oyun içeriğine erişin. %70'e varan tasarruf edin.",
  ru: "Доступ к игровому контенту по турецким ценам. Экономия до 70%.",
  ar: "الوصول إلى محتوى الألعاب بأسعار تركية. وفر حتى 70٪."
};

export const PARTNERS = [
  "Binance Pay",
  "Discord",
  "Steam",
  "Epic Games",
  "Netflix",
  "Xbox Game Pass"
];