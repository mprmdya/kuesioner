import type { GoogleAuthUser } from '../types/survey';

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let gsiLoadPromise: Promise<void> | null = null;

export interface GoogleCredentialResponse {
  credential: string;
  select_by?: string;
}

interface GoogleIdInitializeConfig {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
}

interface GoogleRenderButtonOptions {
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  logo_alignment?: 'left' | 'center';
  width?: number;
  locale?: string;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: GoogleIdInitializeConfig) => void;
          renderButton: (
            parent: HTMLElement,
            options: GoogleRenderButtonOptions
          ) => void;
          disableAutoSelect: () => void;
          revoke?: (hint: string, callback?: () => void) => void;
        };
      };
    };
  }
}

export function getGoogleClientId(): string {
  return (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim();
}

function decodeBase64Url(base64Url: string): string {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Mengekstrak profil (email, nama, foto) dari JWT Google Identity Services.
 * Verifikasi kriptografis token tetap dilakukan oleh Google di sisi Apps Script.
 */
export function parseGoogleIdToken(idToken: string): GoogleAuthUser {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Token login Google tidak valid.');
  }

  const payloadJson = decodeBase64Url(parts[1]);
  const payload = JSON.parse(payloadJson) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  if (!payload.email || payload.email_verified === false) {
    throw new Error('Akun Google belum memiliki email terverifikasi.');
  }

  return {
    email: payload.email.trim(),
    name: (payload.name ?? '').trim(),
    picture: payload.picture,
    idToken,
  };
}

export function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Identity hanya tersedia di browser.'));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  if (gsiLoadPromise) {
    return gsiLoadPromise;
  }

  gsiLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GSI_SCRIPT_SRC}"]`
    );

    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Gagal memuat skrip Google Sign-In.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiLoadPromise = null;
      reject(new Error('Gagal memuat Google Sign-In. Periksa koneksi internet Anda.'));
    };
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}
