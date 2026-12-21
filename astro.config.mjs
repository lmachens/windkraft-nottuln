// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import pagefind from 'astro-pagefind';
import { readdir, readFile, writeFile } from 'node:fs/promises';

/** @type {import('astro').AstroIntegration} */
const feedbackIndex = {
  name: 'abschnittsziele',
  hooks: {
    'astro:build:done': async ({dir}) => {
      const index = {};
      for (const file of await readdir(dir, {recursive:true})) {
        if (!file.endsWith('.html')) continue;
        const path = file.replaceAll('\\', '/');
        const html = await readFile(new URL(path, dir), 'utf8');
        if (!html.includes('id="seitenfeedback"')) continue;
        index['/'+path.replace(/index\.html$/, '')] = Array.from(html.matchAll(/ data-abschnitt="([^"]+)"/g), m => m[1]);
      }
      await writeFile(new URL('abschnitte.json', dir), JSON.stringify(index));
    },
  },
};

export default defineConfig({
  site: 'https://windkraft-nottuln.de',
  trailingSlash: 'ignore',
  build: { format: 'preserve' },
  integrations: [
    mdx(),
    feedbackIndex,
    pagefind(),
    sitemap({
      serialize(item) {
        // Preserve the published .html permalinks. Directory pages use a trailing slash.
        const url = new URL(item.url);
        if (url.pathname.startsWith('/dokumentation/')) {
          url.pathname = url.pathname.replace(/\/$/, '').replace(/(?:\.html)?$/, '.html');
        } else if (!url.pathname.endsWith('/')) url.pathname += '/';
        item.url = url.href;
        return item;
      },
    }),
  ],
});
