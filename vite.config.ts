import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

function inlineBuiltCssPlugin(): Plugin {
  return {
    name: 'inline-built-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') {
        return;
      }

      let html = htmlAsset.source;
      const linkRegex = /<link\s+rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>\s*/gi;
      const inlinedStyles: string[] = [];

      html = html.replace(linkRegex, (match, href: string) => {
        const fileName = href.replace(/^\//, '');
        const cssAsset = bundle[fileName];
        if (cssAsset && cssAsset.type === 'asset' && typeof cssAsset.source === 'string') {
          inlinedStyles.push(`<style>${cssAsset.source}</style>`);
          delete bundle[fileName];
          return '';
        }
        return match;
      });

      if (inlinedStyles.length > 0) {
        html = html.replace('</head>', `  ${inlinedStyles.join('\n')}\n  </head>`);
        htmlAsset.source = html;
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), inlineBuiltCssPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
