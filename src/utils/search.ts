import type { App } from '../data/apps';
import { bookAuthors, type books } from '../data/books';
import { steamStatus, type upcomingGames } from '../data/games';

export const publisherName = 'Pepper Plum Publishing';
export const logoPath = 'assets/publishing/pepper-plum.png';

type Product = App | (typeof books)[number] | (typeof upcomingGames)[number];

export interface PageDetails {
  title: string;
  description: string;
  pageType?: 'ContactPage' | 'CollectionPage';
  catalogue?: Product[];
  policies?: App[];
  policyFor?: App;
}

function productData(product: Product, root: URL, canonical: string) {
  const url = canonical + '#' + product.slug;
  const common = {
    '@id': url,
    url,
    description: product.description,
  };

  if ('cover' in product) {
    const bnIsbn = new URL(product.barnesAndNobleUrl).searchParams.get('ean');
    return {
      ...common,
      '@type': 'Book',
      datePublished: product.datePublished,
      // Each ISBN identifies one binding. The two stores can link to different editions.
      workExample: product.editions.map(({ format, isbn }) => ({
        '@type': 'Book',
        name: product.title,
        bookFormat: 'https://schema.org/' + format,
        isbn,
        sameAs: [
          ...(isbn === bnIsbn ? [product.barnesAndNobleUrl] : []),
          ...(format === product.indigoFormat ? [product.indigoUrl] : []),
        ],
      })),
      name: product.title,
      author: bookAuthors.map(name => ({ '@type': 'Person', name })),
      image: new URL(product.cover, root).href,
      sameAs: [product.barnesAndNobleUrl, product.indigoUrl],
    };
  }
  if ('storeLinks' in product) {
    const policy = { '@id': new URL(product.legalPath, root).href };
    const story = product.story;
    return {
      ...common,
      '@type': product.category === 'game' ? ['VideoGame', 'MobileApplication'] : 'MobileApplication',
      name: product.name,
      image: new URL(product.gameArt ?? product.icon, root).href,
      operatingSystem: product.platforms,
      applicationCategory: product.applicationCategory,
      sameAs: product.storeLinks.flatMap(link => link.href && !link.disabled ? [link.href] : []),
      subjectOf: story ? [policy, {
        '@type': 'Article',
        '@id': story.url,
        url: story.url,
        name: story.title.join(' '),
        datePublished: story.datePublished,
        publisher: { '@type': 'Organization', name: story.publisher },
        mentions: { '@id': url },
      }] : policy,
    };
  }
  return {
    ...common,
    '@type': 'VideoGame',
    name: product.name,
    image: new URL(product.art, root).href,
    genre: 'Management simulation',
    gamePlatform: 'Steam',
    creativeWorkStatus: steamStatus,
  };
}

// Keep every entry in the same order as the page, including regional book links.
function itemList(items: object[]) {
  return {
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })),
  };
}

export function pageGraph(root: URL, canonical: string, page: PageDetails) {
  const publisher = { '@id': root.href + '#publisher' };
  const website = { '@id': root.href + '#website' };
  const { catalogue, policies, policyFor } = page;
  const mainEntity = catalogue
    ? itemList(catalogue.map(item => productData(item, root, canonical)))
    : policies && itemList(policies.map(app => ({
        '@type': 'WebPage',
        '@id': new URL(app.legalPath, root).href,
        url: new URL(app.legalPath, root).href,
        name: app.name + ' Legal Policy',
      })));
  let about;
  if (policyFor) {
    const collection = policyFor.category === 'game' ? 'games' : 'apps';
    about = { '@id': new URL(`${collection}/#${policyFor.slug}`, root).href, name: policyFor.name };
  } else if (canonical === root.href || page.pageType === 'ContactPage') {
    about = publisher;
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...publisher,
        '@type': 'Organization',
        name: publisherName,
        url: root.href,
        logo: new URL(logoPath, root).href,
        location: { '@type': 'Place', name: 'Toronto, Canada' },
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'Customer support',
          url: new URL('contact/', root).href,
        },
      },
      { ...website, '@type': 'WebSite', name: publisherName, url: root.href, publisher, inLanguage: 'en' },
      {
        '@id': canonical,
        '@type': catalogue ? 'CollectionPage' : page.pageType ?? 'WebPage',
        url: canonical,
        name: page.title,
        description: page.description,
        isPartOf: website,
        publisher,
        inLanguage: 'en',
        mainEntity,
        about,
      },
    ],
  };
}
