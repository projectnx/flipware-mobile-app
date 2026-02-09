import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.app',
  appName: 'Roster App',
  webDir: 'dist',
  plugins: {
  CapacitorHttp: {
    enabled: true,
  },
},
  server: {
    cleartext: true,
    allowNavigation: ['ltempurl.com']
  }
};

export default config;
