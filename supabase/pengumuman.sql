-- Hasil Open Recruitment Kepengurusan HIMA TI
-- Jalankan di Supabase SQL Editor sebelum halaman pengumuman digunakan.

create table if not exists public.hasil_oprec (
  nim text primary key,
  status text not null check (status in ('diterima', 'ditolak'))
);

alter table public.hasil_oprec enable row level security;

-- Klien publik tidak boleh membaca tabel secara langsung.
revoke all on table public.hasil_oprec from public, anon, authenticated;

create or replace function public.cek_hasil_oprec(p_nim text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select hasil.status
  from public.hasil_oprec as hasil
  where hasil.nim = trim(p_nim)
    and trim(p_nim) ~ '^[0-9]+$'
  limit 1;
$$;

revoke all on function public.cek_hasil_oprec(text) from public;
grant execute on function public.cek_hasil_oprec(text) to anon, authenticated;
