import { useCallback, useState } from 'react';
import { supabase } from '../config/supabase';

const NOT_FOUND_MESSAGE = 'NIM tidak terdaftar sebagai peserta open recruitment';
const REQUEST_ERROR_MESSAGE = 'Terjadi kendala saat memeriksa hasil. Silakan coba lagi beberapa saat.';

export default function useHasilOprec() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cekHasil = useCallback(async (nim) => {
    const normalizedNim = String(nim ?? '').trim();
    setStatus(null);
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
      const { data, error: rpcError } = await supabase.rpc('cek_hasil_oprec', {
        p_nim: normalizedNim,
      });

      if (rpcError) throw rpcError;

      const normalizedStatus = typeof data === 'string' ? data.toLowerCase() : null;
      if (normalizedStatus !== 'diterima' && normalizedStatus !== 'ditolak') {
        setError(NOT_FOUND_MESSAGE);
        return;
      }

      setStatus(normalizedStatus);
    } catch {
      setError(REQUEST_ERROR_MESSAGE);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setStatus(null);
    setError('');
    setLoading(false);
  }, []);

  return { status, loading, error, cekHasil, reset };
}
