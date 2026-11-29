import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://shigadove.github.io',
  base: '/my-blog',
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});