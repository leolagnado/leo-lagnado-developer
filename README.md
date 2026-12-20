# Pepper Plum Publishing

Static public developer website built with Astro for GitHub Pages.

## Local development

```sh
npm ci
npm run dev
```

The production build checks policy text, search metadata, sitemap coverage and product links.

```sh
npm run build
```

During deployment, Astro uses the origin and base path reported by GitHub Pages. The project URL uses `/<repository>/`, and a custom domain uses `/`.

## Publishing

The workflow in `.github/workflows/deploy.yml` builds and deploys every push to `main`. In the repository settings, select **Settings > Pages > Build and deployment > Source: GitHub Actions** if it is not selected automatically.

## Search and catalogue maintenance

Each page supplies its own title and summary to `BaseLayout.astro`. The layout emits a canonical URL, sharing metadata and JSON-LD at build time. Use the same ordered records for catalogue cards and `src/utils/search.ts`. Keep the product slugs stable because they are public fragment links. Only include facts that visitors can verify on the page.

The sitemap includes static `index.astro` routes automatically. For other route formats, update `src/pages/sitemap.xml.ts` and the checks in `scripts/verify-search.mjs`. The plain local build uses `https://pepperplum.ca` for absolute metadata. The production workflow supplies the configured Pages origin and base path.

## Contact form

The contact form posts to the public Formspree endpoint configured in
`src/components/ContactForm.astro`. Manage the recipient and spam filtering
in the Formspree dashboard.
