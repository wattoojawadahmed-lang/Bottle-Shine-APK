import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bottleshine.game',
  appName: 'Bottle Shine',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#120d2b'
  }
};

export default config;
