import { useCallback, useEffect, useState } from 'react';
import { apiUrl } from '../config/api';

function getAuthHeader() {
  const token = sessionStorage.getItem('himati_auth') || localStorage.getItem('himati_token');
  return token ? `Bearer ${token}` : '';
}

export default function useOprecAdmin() {
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState({ total: 0, diterima: 0, ditolak: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchEntries = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(apiUrl('/oprec'), {
        headers: {
          Authorization: getAuthHeader(),
        },
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        setError(payload?.message || 'Gagal memuat data pengumuman oprec.');
        return;
      }
      setEntries(Array.isArray(payload.data) ? payload.data : []);
      setSummary(payload.summary || { total: 0, diterima: 0, ditolak: 0 });
    } catch {
      setError('Tidak dapat terhubung ke server backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const addEntry = async (entryData) => {
    try {
      const res = await fetch(apiUrl('/oprec'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: getAuthHeader(),
        },
        body: JSON.stringify(entryData),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        return { success: false, error: payload?.message || 'Gagal menambahkan peserta' };
      }
      await fetchEntries();
      return { success: true, data: payload.data };
    } catch {
      return { success: false, error: 'Gagal menghubungi server' };
    }
  };

  const updateEntry = async (id, entryData) => {
    try {
      const res = await fetch(apiUrl(`/oprec/${id}`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: getAuthHeader(),
        },
        body: JSON.stringify(entryData),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        return { success: false, error: payload?.message || 'Gagal memperbarui peserta' };
      }
      await fetchEntries();
      return { success: true, data: payload.data };
    } catch {
      return { success: false, error: 'Gagal menghubungi server' };
    }
  };

  const deleteEntry = async (id) => {
    try {
      const res = await fetch(apiUrl(`/oprec/${id}`), {
        method: 'DELETE',
        headers: {
          Authorization: getAuthHeader(),
        },
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        return { success: false, error: payload?.message || 'Gagal menghapus peserta' };
      }
      await fetchEntries();
      return { success: true };
    } catch {
      return { success: false, error: 'Gagal menghubungi server' };
    }
  };

  const clearAllEntries = async () => {
    try {
      const res = await fetch(apiUrl('/oprec/clear'), {
        method: 'DELETE',
        headers: {
          Authorization: getAuthHeader(),
        },
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        return { success: false, error: payload?.message || 'Gagal mengosongkan data' };
      }
      await fetchEntries();
      return { success: true, message: payload.message };
    } catch {
      return { success: false, error: 'Gagal menghubungi server' };
    }
  };

  const downloadTemplate = async (format = 'xlsx') => {
    try {
      const normalizedFormat = format === 'csv' ? 'csv' : 'xlsx';
      const res = await fetch(apiUrl(`/oprec/template?format=${normalizedFormat}`), {
        headers: {
          Authorization: getAuthHeader(),
        },
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        return { success: false, error: payload?.message || 'Gagal mengunduh template' };
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `template-pengumuman-oprec-himati.${normalizedFormat}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch {
      return { success: false, error: 'Gagal mengunduh template' };
    }
  };

  const importSheet = async (file, mode = 'upsert') => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('mode', mode);

      const res = await fetch(apiUrl('/oprec/import'), {
        method: 'POST',
        headers: {
          Authorization: getAuthHeader(),
        },
        body: formData,
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        return {
          success: false,
          error: payload?.message || 'Gagal mengimpor file sheet',
          summary: payload?.summary || null,
          errors: payload?.errors || [],
        };
      }

      await fetchEntries();
      return {
        success: true,
        message: payload.message,
        summary: payload.summary,
        errors: payload.errors || [],
      };
    } catch {
      return { success: false, error: 'Gagal mengunggah file ke server', errors: [] };
    }
  };

  return {
    entries,
    summary,
    loading,
    error,
    fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry,
    clearAllEntries,
    downloadTemplate,
    importSheet,
  };
}
