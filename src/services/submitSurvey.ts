import type { SurveyPayload } from '../types/survey';

export interface SubmitResponse {
  status: 'success' | 'error';
  message: string;
  timestamp?: string;
}

export function getGasEndpointUrl(): string {
  return (import.meta.env.VITE_GAS_WEBAPP_URL ?? '').trim();
}

/**
 * Mengirim payload JSON via HTTP POST ke Google Apps Script Web App.
 * Menggunakan Content-Type text/plain;charset=utf-8 agar browser tidak memicu
 * preflight CORS OPTIONS yang tidak didukung Google Apps Script Web App,
 * sementara body tetap berupa string JSON valid yang diparse oleh JSON.parse(e.postData.contents).
 */
export async function submitSurveyToGas(
  payload: SurveyPayload,
  endpointUrl: string = getGasEndpointUrl()
): Promise<SubmitResponse> {
  if (!endpointUrl) {
    throw new Error(
      'URL Google Apps Script (VITE_GAS_WEBAPP_URL) belum dikonfigurasi pada file .env.'
    );
  }

  const response = await fetch(endpointUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(`Server merespons dengan status HTTP ${response.status}.`);
  }

  const text = await response.text();
  let parsed: SubmitResponse;

  try {
    parsed = JSON.parse(text) as SubmitResponse;
  } catch {
    throw new Error(
      'Respons dari Google Apps Script bukan JSON valid. Pastikan deployment Web App diatur ke "Anyone" dan sudah New Deployment.'
    );
  }

  if (parsed.status !== 'success') {
    throw new Error(parsed.message || 'Gagal menyimpan data ke Google Sheets.');
  }

  return parsed;
}
