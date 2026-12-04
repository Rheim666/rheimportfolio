// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1];
const base = repositoryName && !repositoryName.endsWith('.github.io')
  ? `/${repositoryName}/`
  : '/';

// https://astro.build/config
export default defineConfig({
  base,
  integrations: [react()]
});