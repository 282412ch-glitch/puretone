import '@/polyfills/setupGlobals';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './styles/apple-music.css';
import './styles/apple-native-glass.css';
import { isApplePlatform, isIosUiMode, isMacDesktopRuntime } from '@/platform/runtime';

if (typeof document !== 'undefined') {
  const rootEl = document.documentElement;
  if (isApplePlatform()) rootEl.classList.add('is-apple-platform');
  if (isIosUiMode()) rootEl.classList.add('is-ios');
  if (isMacDesktopRuntime()) rootEl.classList.add('is-macos');
}

const windowRole =
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('window') : null;

if (windowRole === 'desktop-lyrics' || windowRole === 'tray-menu') {
  // Synchronously force transparent root canvas before mount so WebView2 never flashes #000/#fff outer boxes
  document.documentElement.classList.add('is-transparent-window');
  document.documentElement.style.background = 'transparent';
  document.body.style.background = 'transparent';
  const appEl = document.getElementById('app');
  if (appEl) appEl.style.background = 'transparent';
}

if (windowRole === 'desktop-lyrics') {
  void Promise.all([
    import('./desktop/DesktopLyricsOverlayWindow.vue'),
    import('./desktop/desktop-glass.css'),
  ]).then(([{ default: DesktopLyricsOverlayWindow }]) => {
    const overlayApp = createApp(DesktopLyricsOverlayWindow);
    overlayApp.use(createPinia());
    overlayApp.mount('#app');
  });
} else if (windowRole === 'tray-menu') {
  void Promise.all([
    import('./desktop/DesktopTrayMenuWindow.vue'),
    import('./desktop/desktop-glass.css'),
  ]).then(([{ default: DesktopTrayMenuWindow }]) => {
    const trayApp = createApp(DesktopTrayMenuWindow);
    trayApp.use(createPinia());
    trayApp.mount('#app');
  });
} else {
  const app = createApp(App);
  app.use(createPinia());
  app.use(router);
  app.mount('#app');
}
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__MELUNE_APP_MOUNTED__ = true;
}
