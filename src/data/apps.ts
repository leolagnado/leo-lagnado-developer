export type StoreLink = {
  label: string;
  store: 'ios' | 'android';
  href?: string;
  disabled?: boolean;
};

export type App = {
  name: string;
  category: 'app' | 'game';
  description: string;
  platforms: string[];
  icon: string;
  gameArt?: string;
  accent: 'coral' | 'gold' | 'violet' | 'blue';
  storeLinks: StoreLink[];
  legalPath: string;
};

export const apps: App[] = [
  {
    name: 'NeuroHub',
    category: 'app',
    description:
      'Practical tools and resources designed to support neurodivergent users, families, and caregivers.',
    platforms: ['iOS', 'Android'],
    icon: 'assets/publishing/neurohub.webp',
    accent: 'coral',
    storeLinks: [
      {
        label: 'App Store',
        store: 'ios',
        href: 'https://apps.apple.com/ca/app/neurohub/id1621792528',
      },
      {
        label: 'Google Play',
        store: 'android',
        href: 'https://play.google.com/store/apps/details?id=com.app.neurohub',
        // disabled: true,
      },
    ],
    legalPath: 'legal/neurohub/',
  },
  {
    name: 'Peko’s Fraction Pizzeria',
    category: 'game',
    description:
      'A child-friendly educational game that helps children practise fractions through playful pizza-building activities.',
    platforms: ['iOS', 'Android'],
    icon: 'assets/publishing/peko.webp',
    gameArt: 'assets/games/peko-fraction-pizzeria.webp',
    accent: 'gold',
    storeLinks: [
      {
        label: 'App Store',
        store: 'ios',
        href: 'https://apps.apple.com/us/app/pekos-fraction-pizzeria/id6787588180',
      },
      {
        label: 'Google Play',
        store: 'android',
        href: 'https://play.google.com/store/apps/details?id=com.app.pizzamath',
        // disabled: true,
      },
    ],
    legalPath: 'legal/peko/',
  },
  {
    name: 'PhotoName',
    category: 'app',
    description:
      'An iPhone app that helps turn confusing photo filenames into clear, useful names using on-device AI.',
    platforms: ['iOS'],
    icon: 'assets/publishing/photoname.webp',
    accent: 'violet',
    storeLinks: [
      {
        label: 'App Store',
        store: 'ios',
        href: 'https://apps.apple.com/us/app/photoname/id6785927397',
        // disabled: true,
      },
    ],
    legalPath: 'legal/photoname/',
  },
  {
    name: 'QuietScript',
    category: 'app',
    description:
      'Private, on-device AI transcription for recordings, imported audio, and videos, with searchable history and TXT, PDF, or SRT export.',
    platforms: ['iOS'],
    icon: 'assets/publishing/clearscribe.webp',
    accent: 'blue',
    storeLinks: [
      {
        label: 'App Store',
        store: 'ios',
        href: 'https://apps.apple.com/us/app/quietscript/id6789757625',
        // disabled: true,
      },
    ],
    legalPath: 'legal/quietscript/',
  },
  {
    name: 'Tersa',
    category: 'app',
    description:
      'Private financial clarity, on your device. Bring upcoming bills, planned spending, and projected cash flow into one view. Tersa pairs a robust financial engine with private, local AI, giving you a clearer view of your money without sacrificing control.',
    platforms: ['iOS'],
    icon: 'assets/publishing/tersa.webp',
    accent: 'gold',
    storeLinks: [
      {
        label: 'App Store',
        store: 'ios',
        href: 'https://apps.apple.com/app/tersa-budget-money-planner/id6790876034',
        // disabled: true,
      },
    ],
    legalPath: 'legal/tersa/',
  },
];
