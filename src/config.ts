import Constants from 'expo-constants';

// Resolution order for the API base URL:
// 1) EXPO_PUBLIC_API_URL env (baked at build time) — best for production APKs.
// 2) app.json → expo.extra.apiUrl — also baked into the build.
// 3) Expo dev host (hostUri) — auto-detects your PC's LAN IP in Expo Go / dev builds.
// 4) localhost — last resort (web / misconfig).
const API_PORT = 4000;

function deriveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv;

  const fromExtra = (Constants.expoConfig?.extra as any)?.apiUrl;
  if (fromExtra) return fromExtra;

  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest?.debuggerHost ||
    '';
  const host = hostUri.split(':')[0];
  if (host) return `http://${host}:${API_PORT}`;

  return `http://localhost:${API_PORT}`;
}

export const API_URL = deriveApiUrl();
