import 'dotenv/config';

const appName = 'Musify';
const appSlug = 'musify';

export default () => ({
  expo: {
    name: appName,
    slug: appSlug,
    scheme: appSlug,
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    newArchEnabled: true,
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#0b1224',
    },
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0b1224',
      },
      edgeToEdgeEnabled: true,
    },
    web: {
      favicon: './assets/favicon.png',
    },
    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
      jamendoClientId: process.env.EXPO_PUBLIC_JAMENDO_CLIENT_ID ?? '',
      pixabayApiKey: process.env.EXPO_PUBLIC_PIXABAY_API_KEY ?? '',
      googleAiKey: process.env.EXPO_PUBLIC_GOOGLE_AI_KEY ?? '',
    },
  },
});

