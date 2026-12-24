import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export default defineConfig({
  plugins: [
    react(),
    basicSsl(),
    {
      name: 'tracker-offline-shell',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        const files = Object.keys(bundle).filter(file => /\.(js|css)$/.test(file)).sort();
        const template = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8');
        const version = createHash('sha256').update(template).update(JSON.stringify(files))
          .update(readFileSync('index.html')).digest('hex').slice(0, 16);
        this.emitFile({
          type: 'asset', fileName: 'sw.js',
          source: template.replace('__VERSION__', version)
            .replace('__ASSETS__', JSON.stringify(files.map(file => '/' + file))),
        });
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    chunkSizeWarningLimit: 2000,
  },
});
