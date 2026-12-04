# Rheim's Portfolio

An interactive portfolio for Rhazzel Akemie L. Dueñas, built with Astro, React, and TypeScript.

## Local development

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

## Validation

```sh
npm test
npm run test:e2e
npm run build
```

## Deploy to GitHub Pages

This repository is configured for a GitHub Pages project site named `rheimportfolio`. Astro automatically uses `/rheimportfolio/` as the base path in GitHub Actions, while local development stays at `/`.

1. Create a GitHub repository named `rheimportfolio`. If you are using GitHub Pages on the free plan, make it public.
2. Push this local repository's `master` branch to the new GitHub repository.
3. In the GitHub repository, open **Settings → Pages** and set the build and deployment source to **GitHub Actions**.
4. The workflow builds the site and deploys `dist/` to GitHub Pages after each push to `master` or `main`.

Your site will be available at `https://<your-username>.github.io/rheimportfolio/` after the workflow completes.
