import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import useOprecAdmin from '../../hooks/useOprecAdmin';
import DeleteConfirmModal from './DeleteConfirmModal';

const PUBLIC_OPREC_URL = 'https://hima-ti.uniku.ac.id/rekruitmen/pengumuman';

function OprecEntryModal({ entry, onSubmit, onCancel, submitting, submitError }) {
  const [nim, setNim] = useState(entry?.nim || '');
  const [nama, setNama] = useState(entry?.nama || '');
  const [divisi, setDivisi] = useState(entry?.divisi || '');
  const [status, setStatus] = useState(entry?.status || 'diterima');
  const [catatan, setCatatan] = useState(entry?.catatan || '');

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit({
      nim: nim.trim(),
      nama: nama.trim() || null,
      divisi: divisi.trim() || null,
      status,
      catatan: catatan.trim() || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-green-900">
          {entry ? 'Edit Data Peserta' : 'Tambah Peserta Open Recruitment'}
        </h3>
        <p className="mt-1 text-xs text-neutral-500">
          Nama peserta hanya tampil di Portal Pengurus dan tidak ditampilkan ke publik.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="oprec-nim" className="mb-1 block text-xs font-bold text-green-900">
                NIM <span className="text-red-500">*</span>
              </label>
              <input
                id="oprec-nim"
                type="text"
                inputMode="numeric"
                required
                value={nim}
                onChange={(e) => setNim(e.target.value.replace(/\D/g, ''))}
                placeholder="20240810001"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div>
              <label htmlFor="oprec-status" className="mb-1 block text-xs font-bold text-green-900">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                id="oprec-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              >
                <option value="diterima">Diterima (Lolos)</option>
                <option value="ditolak">Ditolak (Belum Lolos)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="oprec-nama" className="mb-1 block text-xs font-bold text-green-900">
                Nama Lengkap (Internal)
              </label>
              <input
                id="oprec-nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Opsional (khusus admin)"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div>
              <label htmlFor="oprec-divisi" className="mb-1 block text-xs font-bold text-green-900">
                Divisi Penempatan
              </label>
              <input
                id="oprec-divisi"
                type="text"
                value={divisi}
                onChange={(e) => setDivisi(e.target.value)}
                placeholder="Contoh: Divisi IPTEK"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="oprec-catatan" className="mb-1 block text-xs font-bold text-green-900">
              Catatan / Instruksi Lanjutan (Opsional)
            </label>
            <textarea
              id="oprec-catatan"
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Silakan bergabung ke grup koordinasi melalui link dari panitia."
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          {submitError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {submitError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-green-600 to-green-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:from-green-500 hover:to-green-600 disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : entry ? 'Simpan Perubahan' : 'Tambah Peserta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OprecManager() {
  const {
    entries,
    summary,
    loading,
    error,
    addEntry,
    updateEntry,
    deleteEntry,
    clearAllEntries,
    downloadTemplate,
    importSheet,
  } = useOprecAdmin();

  const fileInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedFile, setSelectedFile] = useState(null);
  const [importMode, setImportMode] = useState('upsert');
  const [importing, setImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState(null);
  const [downloadingFormat, setDownloadingFormat] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return entries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!query) return true;
      return (
        String(item.nim || '').toLowerCase().includes(query) ||
        String(item.nama || '').toLowerCase().includes(query) ||
        String(item.divisi || '').toLowerCase().includes(query)
      );
    });
  }, [entries, searchQuery, statusFilter]);

  const handleCopyPublicUrl = async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_OPREC_URL);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadTemplate = async (format) => {
    setDownloadingFormat(format);
    const res = await downloadTemplate(format);
    setDownloadingFormat(null);
    if (!res.success) {
      setImportFeedback({
        success: false,
        message: res.error || 'Gagal mengunduh template.',
        errors: [],
      });
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    setImportFeedback(null);
  };

  const handleImportSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile) return;

    setImporting(true);
    setImportFeedback(null);
    const res = await importSheet(selectedFile, importMode);
    setImporting(false);

    if (res.success) {
      setImportFeedback({
        success: true,
        message: res.message,
        summary: res.summary,
        errors: res.errors || [],
      });
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } else {
      setImportFeedback({
        success: false,
        message: res.error || 'Gagal mengimpor sheet.',
        summary: res.summary,
        errors: res.errors || [],
      });
    }
  };

  const handleSaveNew = async (data) => {
    setModalSubmitting(true);
    setModalError('');
    const res = await addEntry(data);
    setModalSubmitting(false);
    if (res.success) {
      setShowAddModal(false);
    } else {
      setModalError(res.error);
    }
  };

  const handleSaveEdit = async (data) => {
    if (!editingEntry) return;
    setModalSubmitting(true);
    setModalError('');
    const res = await updateEntry(editingEntry.id, data);
    setModalSubmitting(false);
    if (res.success) {
      setEditingEntry(null);
    } else {
      setModalError(res.error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Public Link */}
      <div className="flex flex-col gap-4 rounded-2xl border border-green-200/60 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-green-900">Pengumuman Open Recruitment</h2>
          <p className="mt-0.5 text-sm text-green-700/70">
            Kelola hasil seleksi peserta melalui upload sheet (.xlsx / .csv) atau input manual.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyPublicUrl}
            className="inline-flex items-center gap-1.5 rounded-xl border border-green-200 bg-green-50 px-3.5 py-2 text-xs font-semibold text-green-800 transition hover:bg-green-100"
          >
            <Copy className="h-3.5 w-3.5" />
            {copiedUrl ? 'URL Disalin!' : 'Salin URL Pengumuman'}
          </button>
          <a
            href="/rekruitmen/pengumuman"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-green-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-green-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Buka Halaman
          </a>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-green-200/60 bg-white p-5 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Total Peserta</p>
            <p className="text-2xl font-extrabold text-green-900">{summary.total}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-emerald-200/70 bg-white p-5 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Diterima</p>
            <p className="text-2xl font-extrabold text-emerald-700">{summary.diterima}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-amber-200/70 bg-white p-5 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Belum Lolos</p>
            <p className="text-2xl font-extrabold text-amber-700">{summary.ditolak}</p>
          </div>
        </div>
      </div>

      {/* Sheet Import & Template Card */}
      <div className="rounded-2xl border border-green-200/60 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 border-b border-neutral-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-green-900">Import Data via Sheet (Excel / CSV)</h3>
              <p className="text-xs text-neutral-500">
                Unduh template resmi agar format kolom sesuai, lalu unggah file .xlsx atau .csv (maks. 5 MB).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleDownloadTemplate('xlsx')}
              disabled={Boolean(downloadingFormat)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-green-200 bg-green-50 px-3.5 py-2 text-xs font-bold text-green-800 transition hover:bg-green-100 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              {downloadingFormat === 'xlsx' ? 'Mengunduh...' : 'Template Excel (.xlsx)'}
            </button>
            <button
              type="button"
              onClick={() => handleDownloadTemplate('csv')}
              disabled={Boolean(downloadingFormat)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs font-bold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              {downloadingFormat === 'csv' ? 'Mengunduh...' : 'Template CSV (.csv)'}
            </button>
          </div>
        </div>

        <form onSubmit={handleImportSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label
                htmlFor="oprec-sheet-file"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-green-200 bg-green-50/40 px-4 py-6 text-center transition hover:border-green-400 hover:bg-green-50/80"
              >
                <Upload className="h-6 w-6 text-green-600" />
                <span className="mt-2 text-sm font-semibold text-green-900">
                  {selectedFile ? selectedFile.name : 'Pilih file .xlsx atau .csv'}
                </span>
                <span className="mt-1 text-xs text-neutral-500">
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB • siap diunggah`
                    : 'Kolom wajib: nim, status (diterima/ditolak). Opsional: nama, divisi, catatan.'}
                </span>
                <input
                  ref={fileInputRef}
                  id="oprec-sheet-file"
                  type="file"
                  accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-600">Mode Import</p>
                <label className="flex cursor-pointer items-start gap-2 text-xs text-neutral-700">
                  <input
                    type="radio"
                    name="importMode"
                    value="upsert"
                    checked={importMode === 'upsert'}
                    onChange={() => setImportMode('upsert')}
                    className="mt-0.5 accent-green-600"
                  />
                  <span>
                    <strong className="text-green-900">Tambah &amp; Perbarui (Upsert)</strong> — menambah NIM baru &amp; memperbarui NIM yang sudah ada.
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-2 text-xs text-neutral-700">
                  <input
                    type="radio"
                    name="importMode"
                    value="replace"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="mt-0.5 accent-red-600"
                  />
                  <span>
                    <strong className="text-red-700">Ganti Semua Data</strong> — menghapus data lama lalu mengganti seluruhnya dengan isi sheet.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!selectedFile || importing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-green-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:from-green-500 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                {importing ? 'Mengimpor...' : 'Upload & Import Sheet'}
              </button>
            </div>
          </div>

          {importFeedback && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                importFeedback.success
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              <p className="font-bold">{importFeedback.message}</p>
              {importFeedback.summary && (
                <p className="mt-1 text-xs opacity-90">
                  Total baris dibaca: {importFeedback.summary.totalRows} • Berhasil: {importFeedback.summary.imported}
                  {importFeedback.summary.duplicateCount > 0 && ` • Duplikat NIM digabung: ${importFeedback.summary.duplicateCount}`}
                  {importFeedback.summary.errorCount > 0 && ` • Baris dilewati (error): ${importFeedback.summary.errorCount}`}
                </p>
              )}
              {importFeedback.errors?.length > 0 && (
                <div className="mt-3 max-h-36 overflow-y-auto rounded-lg bg-white/80 p-2.5 text-xs text-neutral-800">
                  <p className="mb-1 font-bold text-red-700">Detail baris bermasalah:</p>
                  <ul className="space-y-1">
                    {importFeedback.errors.map((err, idx) => (
                      <li key={`${err.row}-${idx}`}>
                        Baris {err.row} (NIM: {err.nim}): {err.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </form>
      </div>

      {/* Table Controls & Data List */}
      <div className="rounded-2xl border border-green-200/60 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari NIM, nama, atau divisi..."
                className="w-full rounded-xl border border-neutral-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div className="flex rounded-xl bg-neutral-100 p-1 text-xs font-semibold">
              {[
                { key: 'all', label: 'Semua' },
                { key: 'diterima', label: 'Diterima' },
                { key: 'ditolak', label: 'Ditolak' },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setStatusFilter(option.key)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    statusFilter === option.key
                      ? 'bg-white text-green-900 shadow-sm'
                      : 'text-neutral-600 hover:text-green-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus Semua
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setModalError('');
                setShowAddModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-600 to-green-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-green-500 hover:to-green-600"
            >
              <Plus className="h-4 w-4" />
              Tambah Manual
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-sm text-neutral-500">Memuat data peserta...</div>
        ) : filteredEntries.length === 0 ? (
          <div className="py-12 text-center">
            <p className="font-semibold text-green-900">
              {entries.length === 0 ? 'Belum ada data pengumuman oprec' : 'Tidak ada peserta yang cocok dengan filter'}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              {entries.length === 0
                ? 'Unduh template di atas, isi daftar NIM & status, lalu upload sheet.'
                : 'Coba ubah kata kunci pencarian atau filter status.'}
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-500">
                  <th className="py-3 pr-4 font-bold">NIM</th>
                  <th className="py-3 pr-4 font-bold">Nama (Internal)</th>
                  <th className="py-3 pr-4 font-bold">Divisi</th>
                  <th className="py-3 pr-4 font-bold">Status</th>
                  <th className="py-3 pr-4 font-bold">Catatan</th>
                  <th className="py-3 text-right font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredEntries.map((item) => (
                  <tr key={item.id} className="hover:bg-green-50/40">
                    <td className="py-3 pr-4 font-mono font-semibold text-neutral-900">{item.nim}</td>
                    <td className="py-3 pr-4 text-neutral-700">{item.nama || <span className="text-neutral-400">-</span>}</td>
                    <td className="py-3 pr-4 text-neutral-700">{item.divisi || <span className="text-neutral-400">-</span>}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          item.status === 'diterima'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.status === 'diterima' ? 'Diterima' : 'Ditolak'}
                      </span>
                    </td>
                    <td className="max-w-xs truncate py-3 pr-4 text-xs text-neutral-600" title={item.catatan || ''}>
                      {item.catatan || <span className="text-neutral-400">-</span>}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setModalError('');
                            setEditingEntry(item);
                          }}
                          className="rounded-lg p-1.5 text-blue-600 transition hover:bg-blue-50"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg p-1.5 text-red-600 transition hover:bg-red-50"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddModal && (
        <OprecEntryModal
          onSubmit={handleSaveNew}
          onCancel={() => {
            if (!modalSubmitting) setShowAddModal(false);
          }}
          submitting={modalSubmitting}
          submitError={modalError}
        />
      )}

      {editingEntry && (
        <OprecEntryModal
          entry={editingEntry}
          onSubmit={handleSaveEdit}
          onCancel={() => {
            if (!modalSubmitting) setEditingEntry(null);
          }}
          submitting={modalSubmitting}
          submitError={modalError}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          programName={`Peserta NIM ${deleteTarget.nim}${deleteTarget.nama ? ` (${deleteTarget.nama})` : ''}`}
          onConfirm={async () => {
            await deleteEntry(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {showClearConfirm && (
        <DeleteConfirmModal
          programName={`SELURUH (${summary.total}) data pengumuman Open Recruitment`}
          onConfirm={async () => {
            await clearAllEntries();
            setShowClearConfirm(false);
          }}
          onCancel={() => setShowClearConfirm(false)}
        />
      )}
    </div>
  );
}
