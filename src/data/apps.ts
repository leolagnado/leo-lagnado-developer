export type StoreLink = {
  label: string;
  store: 'ios' | 'android';
  href?: string;
  disabled?: boolean;
};

export type App = {
  slug: string;
  applicationCategory: string;
  policyTitle: string;
  policyDescription: string;
  name: string;
  category: 'app' | 'game';
  description: string;
  platforms: string[];
  icon: string;
  gameArt?: string;
  accent: 'coral' | 'gold' | 'violet' | 'blue';
  storeLinks: StoreLink[];
  story?: {
    publisher: string;
    datePublished: string;
    title: [string, string, string];
    url: string;
  };
  legalPath: string;
};

export const apps: App[] = [
  {
    slug: 'neurohub',
    applicationCategory: 'Navigation',
    name: 'NeuroHub',
    policyTitle: 'Privacy Policy',
    policyDescription: 'Learn how NeuroHub uses optional location access, map coordinates and community ratings to help people find sensory-friendly places.',
    category: 'app',
    description:
      'Explore a more inclusive world with NeuroHub, a collaborative app that lets you find sensory-friendly places nearby and share autism accessibility ratings worldwide. Developed for and in consultation with the autistic community.',
    story: {
      publisher: 'Apple',
      // Publication time of the App Store story, from Apple's Article metadata.
      datePublished: '2025-08-08T19:38:26Z',
      title: ['Explore', 'Awesome Indie Apps', 'and Games'],
      url: 'https://apps.apple.com/ca/story/id1704907835',
    },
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
    slug: 'peko',
    applicationCategory: 'Education',
    name: 'Peko’s Fraction Pizzeria',
    policyTitle: 'Privacy & Terms',
    policyDescription: 'Read how Peko’s Fraction Pizzeria handles children’s privacy, keeps pizza orders and fraction practice on the device, and explains pretend food safety.',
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
    slug: 'photoname',
    applicationCategory: 'Photo & Video',
    name: 'PhotoName',
    policyTitle: 'Privacy, Terms & Photo Safety',
    policyDescription: 'Learn how PhotoName suggests filenames on your iPhone, creates renamed copies after approval and lets you decide whether to keep the originals.',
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
    slug: 'quietscript',
    applicationCategory: 'Utilities',
    name: 'QuietScript',
    policyTitle: 'Privacy, Terms & Audio Safety',
    policyDescription: 'Learn how QuietScript transcribes recordings and imported audio or video on your iPhone. Review microphone access, local storage and model downloads.',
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
    slug: 'tersa',
    applicationCategory: 'Finance',
    name: 'Tersa',
    policyTitle: 'Privacy, Terms & Financial Safety',
    policyDescription: 'Read how Tersa plans cash flow without a bank login, stores financial records on your device and handles optional iCloud sync and household sharing.',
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

// Keep the home page artwork in its original positions. New apps follow the
// curated entries and games always come last in the legal index.
const order = new Map(['neurohub', 'tersa', 'quietscript', 'photoname'].map((slug, i) => [slug, i]));
const rank = (app: App) => order.get(app.slug) ?? order.size;
export const mobileApps = apps.filter(app => app.category === 'app').sort((a, b) => rank(a) - rank(b));
export const policyApps = [...mobileApps, ...apps.filter(app => app.category === 'game')];
