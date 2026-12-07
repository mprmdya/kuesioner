import type { SubmissionRecord } from '../types/survey';

const STORAGE_KEY = 'wifi_kampus_kuesioner_submitted_v1';
const COOKIE_NAME = 'wifi_kampus_kuesioner_submitted_v1';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, days = 365): void {
  if (typeof document === 'undefined') return;
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function getSubmissionRecord(): SubmissionRecord | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SubmissionRecord;
        if (parsed && parsed.submittedAt) {
          return parsed;
        }
      }
    }
  } catch {
    // Abaikan error akses storage (mis. private mode ketat) dan lanjut cek cookie
  }

  const cookieVal = readCookie(COOKIE_NAME);
  if (cookieVal) {
    try {
      const parsed = JSON.parse(cookieVal) as SubmissionRecord;
      if (parsed && parsed.submittedAt) return parsed;
    } catch {
      return {
        submittedAt: new Date().toISOString(),
        referenceId: 'RECORDED',
        mode: 'live',
      };
    }
  }

  return null;
}

export function hasSubmittedBefore(): boolean {
  return getSubmissionRecord() !== null;
}

export function markAsSubmitted(record: SubmissionRecord): void {
  const serialized = JSON.stringify(record);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    }
  } catch {
    // Fallback ke cookie di bawah
  }
  writeCookie(COOKIE_NAME, serialized, 365);
}
