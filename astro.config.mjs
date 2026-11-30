import { defineConfig } from 'astro/config';

const [owner, repository] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const isGitHubBuild = Boolean(owner && repository);
const isUserSite = repository?.toLowerCase().endsWith('.github.io');
const defaultBase = isGitHubBuild && !isUserSite ? `/${repository}/` : '/';
const pagesOrigin = process.env.PAGES_ORIGIN;
const pagesBase = (process.env.PAGES_BASE_PATH ?? '').replace(/^\/+|\/+$/g, '');
const base = pagesOrigin ? (pagesBase ? `/${pagesBase}/` : '/') : defaultBase;
const site = isGitHubBuild
  ? `https://${owner}.github.io`
  : 'http://localhost:4321';

export default defineConfig({
  output: 'static',
  site: pagesOrigin || site,
  base,
  trailingSlash: 'always',
});
