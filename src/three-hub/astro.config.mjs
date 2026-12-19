import { defineConfig } from 'astro/config';
export default defineConfig({
  srcDir: '.',
  outDir: '../../.local/three-hub-dist',
  publicDir: './public',
  cacheDir: '../../node_modules/.astro-three-hub',
  output: 'static',
  server: { host: '127.0.0.1', port: 4326 },
});
