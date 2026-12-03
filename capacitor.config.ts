import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.guerrilhaurbana.rpg',
  appName: 'Guerrilha Urbana',
  webDir: 'www',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#1f1f1f',
    },
    Keyboard: {
      resizeOnFullScreen: true,
    },
  },
};

export default config;
