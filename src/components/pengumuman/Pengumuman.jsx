import { useEffect, useRef, useState } from 'react';
import logo from '../../assets/logo1.png';
import angkatanBG from '../../assets/Angkatan-2026.jpeg';
import useHasilOprec from '../../hooks/useHasilOprec';

const confettiColors = ['#15803d', '#22c55e', '#facc15', '#f59e0b', '#86efac'];
const confettiPieces = Array.from({ length: 24 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  delay: `${(index % 8) * 0.08}s`,
  drift: `${((index * 17) % 80) - 40}px`,
  rotation: `${index % 2 ? 300 : -300}deg`,
  color: confettiColors[index % confettiColors.length],
}));

function Confetti() {
  return (
    <>
      <style>{`
        @keyframes oprec-confetti-fall {
          0% { opacity: 0; transform: translate3d(0, -12px, 0) rotate(0); }
          12% { opacity: 1; }
          100% { opacity: 0; transform: translate3d(var(--confetti-drift), 180px, 0) rotate(var(--confetti-rotation)); }
        }
        .oprec-confetti-piece {
          animation: oprec-confetti-fall 1.7s ease-out var(--confetti-delay) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .oprec-confetti-piece { animation: none; }
        }
      `}</style>
      {confettiPieces.map((piece) => (
        <span
          key={piece.id}
          aria-hidden="true"
          className="oprec-confetti-piece absolute top-0 h-2.5 w-1.5 rounded-sm"
          style={{
            left: piece.left,
            backgroundColor: piece.color,
            '--confetti-delay': piece.delay,
            '--confetti-drift': piece.drift,
            '--confetti-rotation': piece.rotation,
          }}
        />
      ))}
    </>
  );
}

// Waktu pengumuman dibuka. "+07:00" = WIB, jadi sama untuk pengunjung di zona waktu mana pun.
const WAKTU_BUKA = new Date('2027-01-01T15:00:00+07:00').getTime();

function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  const remaining = Math.max(0, target - now);
  const finished = remaining === 0;

  useEffect(() => {
    if (finished) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [finished]);

  return remaining;
}

function Countdown({ remaining }) {
  const totalSeconds = Math.ceil(remaining / 1000);
  const units = [
    ['Jam', Math.floor(totalSeconds / 3600)],
    ['Menit', Math.floor((totalSeconds % 3600) / 60)],
    ['Detik', totalSeconds % 60],
  ];

  return (
    <div className="mx-auto mt-8 max-w-md">
      <div role="timer" className="grid grid-cols-3 gap-3">
        {units.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-green-900 px-2 py-4 text-white shadow-md">
            <span className="block text-4xl font-extrabold tabular-nums sm:text-5xl">
              {String(value).padStart(2, '0')}
            </span>
            <span className="mt-1 block text-sm font-medium text-green-100">{label}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm font-bold text-green-900">
        Dibuka Jumat, 1 Januari 2027 pukul 15.00 WIB
      </p>
    </div>
  );
}

export default function Pengumuman() {
  const remaining = useCountdown(WAKTU_BUKA);
  const isOpen = remaining === 0;
  const [nim, setNim] = useState('');
  const nimInputRef = useRef(null);
  const { result, status, loading, error, cekHasil, reset } = useHasilOprec();

  const handleSubmit = async (event) => {
    event.preventDefault();
    await cekHasil(nim.trim());
  };

  const handleReset = () => {
    reset();
    setNim('');
    nimInputRef.current?.focus();
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-neutral-950 px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
      <img
        src={angkatanBG}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
        loading="lazy"
        decoding="async"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/60"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-2xl animate-fade-in">
        <div className="overflow-hidden rounded-3xl border border-white/40 bg-white/75 shadow-xl backdrop-blur-xl">
          <div className="p-6 text-center sm:p-10">
            <img
              src={logo}
              alt="Logo HIMA TI"
              className="mx-auto h-[76px] w-[92px] object-contain"
              fetchPriority="high"
            />
            <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.2em] text-green-700">
              HIMA TI Universitas Kuningan
            </p>
            <h1 className="mx-auto mt-3 max-w-xl text-2xl font-extrabold leading-tight text-green-900 sm:text-3xl">
              Pengumuman Open Recruitment Kepengurusan HIMA TI
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-neutral-600 sm:text-base">
              {isOpen
                ? 'Masukkan NIM yang digunakan saat pendaftaran untuk melihat hasil seleksi.'
                : 'Hasil seleksi belum dibuka. Halaman ini akan terbuka otomatis saat hitung mundur selesai.'}
            </p>

            {!isOpen ? (
              <Countdown remaining={remaining} />
            ) : (
              <form onSubmit={handleSubmit} className="mx-auto mt-8 max-w-md space-y-4 text-left">
                <div>
                  <label htmlFor="nim-oprec" className="mb-2 block text-sm font-bold text-green-900">
                    Nomor Induk Mahasiswa (NIM)
                  </label>
                  <input
                    ref={nimInputRef}
                    id="nim-oprec"
                    name="nim"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    value={nim}
                    onChange={(event) => setNim(event.target.value.replace(/\D/g, '').trim())}
                    placeholder="Masukkan NIM"
                    disabled={loading || Boolean(status)}
                    aria-describedby={error ? 'nim-oprec-error' : undefined}
                    className="w-full rounded-xl border border-neutral-200 bg-white/85 px-4 py-3.5 text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-green-500 focus:ring-4 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-neutral-100"
                  />
                </div>

                {error && (
                  <p
                    id="nim-oprec-error"
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
                  >
                    {error}
                  </p>
                )}

                {!status && (
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-500 px-5 py-3.5 font-extrabold text-green-900 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:from-yellow-300 hover:to-yellow-400 hover:shadow-lg disabled:cursor-wait disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-green-900/30 border-t-green-900" aria-hidden="true" />
                        Memeriksa...
                      </>
                    ) : (
                      'Cek Hasil'
                    )}
                  </button>
                )}
              </form>
            )}

            {status === 'diterima' && (
              <div className="relative mt-8 overflow-hidden rounded-2xl border border-green-200 bg-green-50/90 p-5 text-left shadow-sm animate-slide-up sm:p-6" role="status">
                <Confetti />
                <div className="relative z-10">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-600 text-white shadow-sm" aria-hidden="true">
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-green-900 sm:text-xl">Selamat, kamu diterima!</h2>
                      {result?.divisi && (
                        <span className="mt-1 inline-block rounded-full bg-green-600/15 px-3 py-0.5 text-xs font-bold text-green-800">
                          Penempatan: {result.divisi}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-green-950 sm:text-base">
                    Selamat! Peserta dengan NIM <span className="font-bold">{result?.nim || nim.trim()}</span> dinyatakan LOLOS seleksi dan diterima menjadi bagian dari kepengurusan HIMA TI. Selamat bergabung!
                  </p>
                  {result?.catatan && (
                    <div className="mt-4 rounded-xl border border-green-200/80 bg-white/80 p-3.5 text-sm text-green-900">
                      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-green-700">
                        Informasi Lanjutan
                      </p>
                      <p className="whitespace-pre-line leading-relaxed">{result.catatan}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {status === 'ditolak' && (
              <div className="mt-8 rounded-2xl border border-yellow-200 bg-yellow-50/90 p-5 text-left shadow-sm animate-slide-up sm:p-6" role="status">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-green-900" aria-hidden="true">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  <h2 className="text-lg font-extrabold text-green-900 sm:text-xl">Tetap semangat, ya!</h2>
                </div>
                <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
                  Mohon maaf, peserta dengan NIM <span className="font-bold">{result?.nim || nim.trim()}</span> belum lolos seleksi. Jangan putus asa dan tetap semangat!
                </p>
                {result?.catatan && (
                  <div className="mt-4 rounded-xl border border-yellow-200/80 bg-white/80 p-3.5 text-sm text-neutral-700">
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-yellow-800">
                      Catatan Panitia
                    </p>
                    <p className="whitespace-pre-line leading-relaxed">{result.catatan}</p>
                  </div>
                )}
              </div>
            )}

            {status && (
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-white/80 px-5 py-3 font-bold text-green-800 transition hover:border-green-300 hover:bg-green-50 focus:outline-none focus:ring-4 focus:ring-green-100"
              >
                Cek NIM lain
              </button>
            )}
          </div>
        </div>
        <p className="mx-auto mt-5 max-w-lg text-center text-xs leading-relaxed text-white/80 drop-shadow sm:text-sm">
          Hasil ditampilkan secara pribadi berdasarkan NIM yang kamu masukkan. Nama peserta tidak ditampilkan.
        </p>
      </div>
    </section>
  );
}