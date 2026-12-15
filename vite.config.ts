import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import legacy from '@vitejs/plugin-legacy';
import { resolve } from 'path';
import { legacyWebViewCssPlugin } from './scripts/legacyWebViewCssPlugin';
import { kugouDevCommonjsPlugin } from './scripts/kugouDevCommonjsPlugin';

const isTauriBuild = Boolean(process.env.TAURI_ENV_PLATFORM);

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    kugouDevCommonjsPlugin(),
    ...(isTauriBuild
      ? []
      : [
          legacy({
            targets: ['chrome >= 55', 'android >= 6'],
            modernTargets: 'chrome >= 61',
            renderLegacyChunks: true,
            modernPolyfills: true,
          }),
          legacyWebViewCssPlugin(),
        ]),
  ],
  define: {
    'process.env.platform': JSON.stringify('lite'),
    'process.env.KUGOU_API_DEV': JSON.stringify('EchoMusic'),
  },
  clearScreen: false,
  resolve: {
    alias: [
      { find: '@', replacement: resolve(__dirname, 'src') },
      { find: '@kugou', replacement: resolve(__dirname, 'server') },
      { find: /^axios$/, replacement: resolve(__dirname, 'src/services/kugou/axiosShim.ts') },
      { find: 'crypto', replacement: resolve(__dirname, 'src/polyfills/nodeCryptoShim.ts') },
      { find: 'zlib', replacement: resolve(__dirname, 'src/polyfills/nodeZlibShim.ts') },
      { find: 'net', replacement: resolve(__dirname, 'src/polyfills/nodeNetShim.ts') },
      { find: 'url', replacement: resolve(__dirname, 'src/polyfills/nodeUrlShim.ts') },
      { find: 'buffer', replacement: 'buffer' },
    ],
  },
  optimizeDeps: {
    include: ['buffer', 'crypto-js', 'node-forge', 'pako', 'big-integer', 'qrcode'],
  },
  build: {
    outDir: 'dist',
    target: ['es2015', 'chrome61'],
    cssTarget: 'chrome61',
    commonjsOptions: {
      include: [/node_modules/, /server[\\/]/],
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'pinia'],
          crypto: ['crypto-js', 'node-forge', 'pako', 'big-integer', 'buffer'],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    host: true,
  },
});
