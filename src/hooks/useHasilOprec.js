import { useCallback, useState } from 'react';
import { apiUrl } from '../config/api';

const NOT_FOUND_MESSAGE = 'NIM tidak terdaftar sebagai peserta open recruitment.';
const REQUEST_ERROR_MESSAGE = 'Terjadi kendala saat memeriksa hasil. Silakan coba lagi beberapa saat.';

export default function useHasilOprec() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cekHasil = useCallback(async (nim) => {
    const normalizedNim = String(nim ?? '').trim();
    setResult(null);
    setError('');

    if (!normalizedNim) {
      setError('NIM wajib diisi.');
      return;
    }

    if (!/^\d+$/.test(normalizedNim)) {
      setError('NIM hanya boleh berisi angka.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(apiUrl('/oprec/check'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nim: normalizedNim }),
      });

      const payload = await response.json().catch(() => null);

      if (response.status === 404) {
        setError(payload?.message || NOT_FOUND_MESSAGE);
        return;
      }

      if (response.status === 429) {
        setError(
          payload?.message ||
            'Terlalu banyak percobaan pengecekan NIM. Silakan coba lagi beberapa menit lagi.'
        );
        return;
      }

      if (!response.ok || !payload?.success || !payload?.data) {
        setError(payload?.message || REQUEST_ERROR_MESSAGE);
        return;
      }

      const normalizedStatus = String(payload.data.status || '').toLowerCase();
      if (normalizedStatus !== 'diterima' && normalizedStatus !== 'ditolak') {
        setError(NOT_FOUND_MESSAGE);
        return;
      }

      setResult({
        nim: payload.data.nim || normalizedNim,
        status: normalizedStatus,
        divisi: payload.data.divisi || null,
        catatan: payload.data.catatan || null,
      });
    } catch {
      setError(REQUEST_ERROR_MESSAGE);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError('');
    setLoading(false);
  }, []);

  return {
    result,
    status: result?.status ?? null,
    loading,
    error,
    cekHasil,
    reset,
  };
}
