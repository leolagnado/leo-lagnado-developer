// Optional WebMCP lookup. Never submit a form or forward search terms, even to our own server.
import { withBase } from '../utils/paths';

type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  annotations: { readOnlyHint: boolean };
  execute: (args: Record<string, unknown>) => Promise<{
    content: { type: 'text'; text: string }[];
    isError?: boolean;
  }>;
};

// Match values, never property names, identifiers in links, or asset paths.
function searchable(value: unknown): string {
  if (typeof value === 'string') return value.startsWith('https:') ? '' : value.toLowerCase();
  return value && typeof value === 'object' ? Object.values(value).map(searchable).join(' ') : '';
}

// Chrome uses document.modelContext. Older implementations used navigator.
type ContextHost = { modelContext?: { registerTool: (tool: Tool) => Promise<void> | void } };
const modelContext = (document as Document & ContextHost).modelContext
  ?? (navigator as Navigator & ContextHost).modelContext;
const categories = ['apps', 'books', 'games'];
const result = (text: string, isError = false) => ({
  content: [{ type: 'text' as const, text }], isError,
});

if (typeof modelContext?.registerTool === 'function') {
  try {
    await modelContext.registerTool({
      name: 'find_pepper_plum_products',
      description: 'List Pepper Plum Publishing products or filter by category and keywords. Returns official sources, stores, platforms and policy links. Omit filters for the entire catalogue.',
      inputSchema: {
        type: 'object',
        properties: {
          category: { type: 'string', enum: categories },
          keywords: { type: 'string', maxLength: 100, description: 'Words to match together, e.g. sensory, Steam, or iOS.' },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      async execute(args) {
        if (!args || typeof args !== 'object' || Array.isArray(args) ||
            Object.keys(args).some(key => key !== 'category' && key !== 'keywords') ||
            (args.category !== undefined && (typeof args.category !== 'string' || !categories.includes(args.category))) ||
            (args.keywords !== undefined && (typeof args.keywords !== 'string' || args.keywords.length > 100))) {
          return result('Use apps, books or games for category and up to 100 characters for keywords.', true);
        }
        const words = String(args.keywords ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
        try {
          const response = await fetch(withBase('catalog.json'), {
            mode: 'same-origin', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
            signal: AbortSignal.timeout(5000),
          });
          if (!response.ok) throw new Error();
          const { products } = await response.json();
          const matches = products.filter((item: { category: string }) => {
            if (args.category && item.category !== args.category) return false;
            const text = searchable(item);
            return words.every(word => text.includes(word));
          });
          return result(JSON.stringify({ products: matches }));
        } catch {
          return result('Catalogue unavailable. See the Books, Apps or Games page.', true);
        }
      },
    });
  } catch {
    // Some browsers expose the experimental API but disallow registration.
  }
}
