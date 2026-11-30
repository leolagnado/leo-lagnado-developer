# Leonardo Mathiazzi Lagnado

Static public developer website built with Astro for GitHub Pages.

## Local development

```sh
npm install
npm run dev
```

Run the complete production build and legal-text verification:

```sh
npm run build
```

During deployment, Astro uses the origin and base path reported by GitHub Pages. The project URL uses `/<repository>/`, and a custom domain uses `/`.

## Publishing

The workflow in `.github/workflows/deploy.yml` builds and deploys every push to `main`. In the repository settings, select **Settings > Pages > Build and deployment > Source: GitHub Actions** if it is not selected automatically.

## Store-link placeholders

- Peko’s Fraction Pizzeria Google Play URL is pending.
- PhotoName App Store URL is pending.
- QuietScript App Store URL is pending.

## Contact form

The contact form posts to the public Formspree endpoint configured in
`src/components/ContactForm.astro`. Manage the recipient and spam filtering
in the Formspree dashboard.
