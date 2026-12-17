-- ============================================================================
-- Tigalapan Learning Center - Setup database Supabase
-- Cara pakai: Supabase > SQL Editor > New query > tempel seluruh isi file ini > Run.
-- Aman dijalankan ulang (tidak menghapus data).
--
-- Keamanan:
--  * Semua tabel tertutup (RLS aktif tanpa policy). Kunci "anon" di web TIDAK bisa
--    membaca/menulis tabel langsung, hanya memanggil fungsi di bawah.
--  * Password disimpan sebagai hash bcrypt (tidak pernah dikirim ke peramban).
--  * Login dibatasi: 5 kali salah dalam 10 menit mengunci NIK tersebut 10 menit.
--  * Karyawan hanya bisa menyimpan progres miliknya sendiri; perubahan karyawan,
--    materi, kuis, dan data master hanya bisa dilakukan akun Admin.
-- ============================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- Tabel ----------
create table if not exists tlc_employees (
  nik     text primary key,
  pw_hash text  not null,
  data    jsonb not null default '{}'::jsonb      -- nama, role, posisi, jabatan, divisi, lokasi, level, joinDate, active
);

create table if not exists tlc_sessions (
  token      uuid primary key default gen_random_uuid(),
  nik        text not null references tlc_employees(nik) on delete cascade on update cascade,
  created_at timestamptz not null default now()
);

create table if not exists tlc_docs (            -- courses, quizzes, settings, ann, master
  key   text primary key,
  value jsonb not null
);

create table if not exists tlc_progress (
  nik      text primary key references tlc_employees(nik) on delete cascade on update cascade,
  progress jsonb not null default '{}'::jsonb,
  activity jsonb not null default '[]'::jsonb
);

create table if not exists tlc_attempts (        -- percobaan login gagal
  id  bigserial primary key,
  nik text not null,
  at  timestamptz not null default now()
);
create index if not exists tlc_attempts_nik_at on tlc_attempts (nik, at);

alter table tlc_employees enable row level security;
alter table tlc_sessions  enable row level security;
alter table tlc_docs      enable row level security;
alter table tlc_progress  enable row level security;
alter table tlc_attempts  enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on tlc_employees, tlc_sessions, tlc_docs, tlc_progress, tlc_attempts from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on tlc_employees, tlc_sessions, tlc_docs, tlc_progress, tlc_attempts from authenticated;
  end if;
end $$;

-- ---------- Fungsi bantu ----------
create or replace function tlc_auth(p_token uuid)
returns tlc_employees
language plpgsql security definer set search_path = public, extensions as $$
declare e tlc_employees;
begin
  select em.* into e
    from tlc_sessions s join tlc_employees em on em.nik = s.nik
   where s.token = p_token and s.created_at > now() - interval '7 days';
  if not found or coalesce((e.data->>'active')::boolean, true) = false then
    raise exception 'unauthorized';
  end if;
  return e;
end $$;

create or replace function tlc_is_admin(e tlc_employees)
returns boolean language sql immutable as $$ select e.data->>'role' = 'admin' $$;

-- ---------- Login / logout ----------
create or replace function tlc_login(p_nik text, p_password text)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_nik text := btrim(coalesce(p_nik, ''));
  v_pw  text := coalesce(p_password, '');
  e tlc_employees;
  v_token uuid;
begin
  if (select count(*) from tlc_attempts where nik = v_nik and at > now() - interval '10 minutes') >= 5 then
    return jsonb_build_object('ok', false, 'error', 'Terlalu banyak percobaan login. Coba lagi dalam 10 menit.');
  end if;

  select * into e from tlc_employees where nik = v_nik;
  if not found or (e.pw_hash <> crypt(v_pw, e.pw_hash) and e.pw_hash <> crypt(btrim(v_pw), e.pw_hash)) then
    insert into tlc_attempts (nik) values (v_nik);
    delete from tlc_attempts where at < now() - interval '1 day';
    return jsonb_build_object('ok', false, 'error', 'NIK atau password salah.');
  end if;
  if coalesce((e.data->>'active')::boolean, true) = false then
    return jsonb_build_object('ok', false, 'error', 'Akun Anda nonaktif. Silakan hubungi tim HRD/L&D.');
  end if;

  delete from tlc_attempts where nik = v_nik;
  delete from tlc_sessions where created_at < now() - interval '7 days';
  insert into tlc_sessions (nik) values (e.nik) returning token into v_token;
  return jsonb_build_object('ok', true, 'token', v_token);
end $$;

create or replace function tlc_logout(p_token uuid)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from tlc_sessions where token = p_token;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Memuat data ----------
create or replace function tlc_load(p_token uuid)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  e tlc_employees := tlc_auth(p_token);
  v_admin boolean := tlc_is_admin(e);
begin
  return jsonb_build_object(
    'me', e.nik,
    'users', coalesce((select jsonb_agg(x.data || jsonb_build_object('nik', x.nik) order by x.nik)
                         from tlc_employees x where v_admin or x.nik = e.nik), '[]'::jsonb),
    'docs', coalesce((select jsonb_object_agg(key, value) from tlc_docs), '{}'::jsonb),
    'progress', coalesce((select jsonb_object_agg(p.nik, p.progress) from tlc_progress p where v_admin or p.nik = e.nik), '{}'::jsonb),
    'activity', coalesce((select jsonb_agg(a) from tlc_progress p, jsonb_array_elements(p.activity) a
                           where v_admin or p.nik = e.nik), '[]'::jsonb)
  );
end $$;

-- ---------- Menyimpan perubahan ----------
-- payload: { renames:[{from,to}], deleteUsers:[nik], users:{nik:{data,password?}},
--            docs:{key:value}, progress:{nik:{progress,activity}} }
create or replace function tlc_sync(p_token uuid, p_payload jsonb)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  e tlc_employees := tlc_auth(p_token);
  v_admin boolean := tlc_is_admin(e);
  r record;
  v_pw text;
  v_data jsonb;
begin
  if not v_admin and (p_payload ? 'users' or p_payload ? 'docs' or p_payload ? 'renames' or p_payload ? 'deleteUsers') then
    raise exception 'forbidden';
  end if;

  if p_payload ? 'renames' then
    for r in select value->>'from' as f, value->>'to' as t from jsonb_array_elements(p_payload->'renames') loop
      if r.f <> r.t and exists (select 1 from tlc_employees where nik = r.f) then
        if exists (select 1 from tlc_employees where nik = r.t) then raise exception 'NIK % sudah digunakan', r.t; end if;
        update tlc_employees set nik = r.t where nik = r.f;
      end if;
    end loop;
  end if;

  if p_payload ? 'deleteUsers' then
    delete from tlc_employees where nik in (select jsonb_array_elements_text(p_payload->'deleteUsers'));
  end if;

  if p_payload ? 'users' then
    for r in select key as nik, value as v from jsonb_each(p_payload->'users') loop
      v_data := (r.v->'data') - 'password' - 'nik';
      v_pw := nullif(r.v->>'password', '');
      if exists (select 1 from tlc_employees where nik = r.nik) then
        update tlc_employees set data = v_data where nik = r.nik;
        if v_pw is not null then
          if length(v_pw) < 6 then raise exception 'Password minimal 6 karakter'; end if;
          update tlc_employees set pw_hash = crypt(v_pw, gen_salt('bf')) where nik = r.nik;
        end if;
      else
        if v_pw is null or length(v_pw) < 6 then raise exception 'Password awal minimal 6 karakter'; end if;
        insert into tlc_employees (nik, pw_hash, data) values (r.nik, crypt(v_pw, gen_salt('bf')), v_data);
      end if;
    end loop;
  end if;

  if p_payload ? 'docs' then
    for r in select key as k, value as v from jsonb_each(p_payload->'docs') loop
      if r.k not in ('courses', 'quizzes', 'settings', 'ann', 'master') then raise exception 'Dokumen tidak dikenal'; end if;
      insert into tlc_docs (key, value) values (r.k, r.v)
      on conflict (key) do update set value = excluded.value;
    end loop;
  end if;

  if p_payload ? 'progress' then
    for r in select key as nik, value as v from jsonb_each(p_payload->'progress') loop
      if not v_admin and r.nik <> e.nik then raise exception 'forbidden'; end if;
      if exists (select 1 from tlc_employees where nik = r.nik) then
        insert into tlc_progress (nik, progress, activity)
        values (r.nik, coalesce(r.v->'progress', '{}'::jsonb), coalesce(r.v->'activity', '[]'::jsonb))
        on conflict (nik) do update set progress = excluded.progress, activity = excluded.activity;
      end if;
    end loop;
  end if;

  -- Selalu harus ada minimal satu admin aktif
  if not exists (select 1 from tlc_employees where data->>'role' = 'admin' and coalesce((data->>'active')::boolean, true)) then
    raise exception 'Minimal harus ada satu admin aktif';
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Ganti password sendiri ----------
create or replace function tlc_change_password(p_token uuid, p_old text, p_new text)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare e tlc_employees := tlc_auth(p_token);
begin
  if e.pw_hash <> crypt(coalesce(p_old, ''), e.pw_hash) then
    return jsonb_build_object('ok', false, 'error', 'Password lama tidak sesuai.');
  end if;
  if length(coalesce(p_new, '')) < 6 then
    return jsonb_build_object('ok', false, 'error', 'Password baru minimal 6 karakter.');
  end if;
  if p_new = p_old then
    return jsonb_build_object('ok', false, 'error', 'Password baru harus berbeda dari password lama.');
  end if;
  update tlc_employees set pw_hash = crypt(p_new, gen_salt('bf')) where nik = e.nik;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Admin pertama (dijalankan manual dari SQL Editor, tidak bisa dipanggil dari web) ----------
create or replace function tlc_create_first_admin(p_nik text, p_name text, p_password text)
returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if exists (select 1 from tlc_employees) then
    raise exception 'Akun sudah ada. Tambah karyawan lewat menu Manajemen Karyawan di web.';
  end if;
  if length(coalesce(p_password, '')) < 8 then raise exception 'Password admin minimal 8 karakter'; end if;
  insert into tlc_employees (nik, pw_hash, data) values (
    btrim(p_nik), crypt(p_password, gen_salt('bf')),
    jsonb_build_object('name', p_name, 'role', 'admin', 'posisi', 'Admin HRD/L&D', 'jabatan', 'Staff HRD/L&D',
                       'divisi', 'HRGA', 'lokasi', 'Office', 'level', 'Level 3 - Lanjutan',
                       'joinDate', to_char(current_date, 'YYYY-MM-DD'), 'active', true));
  return 'Admin pertama dibuat. Silakan login di web dengan NIK tersebut.';
end $$;

-- ---------- Hak akses fungsi ----------
revoke all on function tlc_create_first_admin(text, text, text) from public;
revoke all on function tlc_auth(uuid) from public;
revoke all on function tlc_is_admin(tlc_employees) from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function tlc_create_first_admin(text, text, text) from anon;
    revoke all on function tlc_auth(uuid) from anon;
    revoke all on function tlc_is_admin(tlc_employees) from anon;
    grant execute on function tlc_login(text, text), tlc_logout(uuid), tlc_load(uuid),
                              tlc_sync(uuid, jsonb), tlc_change_password(uuid, text, text) to anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on function tlc_create_first_admin(text, text, text) from authenticated;
    revoke all on function tlc_auth(uuid) from authenticated;
    revoke all on function tlc_is_admin(tlc_employees) from authenticated;
  end if;
end $$;
