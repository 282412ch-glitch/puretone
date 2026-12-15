import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.xhd2005.puretone',
  appName: 'MELUNE',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
    errorPath: 'webview-legacy-rescue.html',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#0B1336',
    webContentsDebuggingEnabled: false,
  },
  ios: {
    contentInset: 'never',
    allowsLinkPreview: false,
    scrollEnabled: false,
    backgroundColor: '#0B1336',
    preferredContentMode: 'mobile',
  },
};

export default config;
