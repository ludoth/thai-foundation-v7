import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ludoth.thaifoundation',
  appName: 'Thai Foundation',
  webDir: 'www',
  // Match the app's dark background so there is no white flash on launch or overscroll
  backgroundColor: '#100f0d',
  ios: {
    // Safe areas are handled in CSS (viewport-fit=cover + env(safe-area-inset-*))
    contentInset: 'never',
  },
};

export default config;
