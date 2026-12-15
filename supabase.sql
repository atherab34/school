-- =====================================================================
-- يامال العز — قاعدة البيانات على Supabase
-- الصق هذا الملف كاملًا في: SQL Editor ثم Run
-- يمكن تشغيله أكثر من مرة بدون مشاكل.
-- كل الجداول مقفلة تمامًا أمام الزوار، والوصول يتم فقط عبر الدوال أدناه.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- الجداول ----------
create table if not exists public.schools(
  code text primary key,
  name text not null,
  student_count int not null default 0,
  username text not null unique,
  pass_hash text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.submissions(
  id uuid primary key default gen_random_uuid(),
  school text not null,
  role text not null,
  name text not null,
  key text not null,
  detail text not null default '',
  target text not null,
  parts jsonb not null,
  sign text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_sub_school on public.submissions(school, created_at);
create table if not exists public.visits(
  school text not null,
  vid text not null,
  at timestamptz not null default now(),
  primary key(school, vid)
);
create table if not exists public.sessions(
  token_hash text primary key,
  school text not null,
  expires timestamptz not null
);
create table if not exists public.login_attempts(
  user_key text not null,
  at timestamptz not null default now()
);
create index if not exists idx_login_attempts on public.login_attempts(user_key, at);
create table if not exists public.config(k text primary key, v text not null);
create table if not exists public.app_admins(user_id uuid primary key);

alter table public.schools enable row level security;
alter table public.submissions enable row level security;
alter table public.visits enable row level security;
alter table public.sessions enable row level security;
alter table public.login_attempts enable row level security;
alter table public.config enable row level security;
alter table public.app_admins enable row level security;
-- لا توجد أي سياسات (policies) عمدًا: لا أحد يقرأ الجداول مباشرة.
revoke all on all tables in schema public from anon, authenticated;

-- ---------- دوال داخلية ----------
create or replace function public.is_owner() returns boolean
language sql security definer stable set search_path = public as $$
  select exists(select 1 from public.app_admins where user_id = auth.uid());
$$;

create or replace function public._rnd(n int) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare al text := 'abcdefghjkmnpqrstuvwxyz23456789'; o text := ''; i int; b bytea := gen_random_bytes(n);
begin
  for i in 0..n-1 loop o := o || substr(al, (get_byte(b, i) % length(al)) + 1, 1); end loop;
  return o;
end $$;

create or replace function public._norm_name(n text) returns text
language sql immutable as $$
  select trim(regexp_replace(translate(regexp_replace(n, '[\u064B-\u0652\u0640]', '', 'g'), 'أإآىة', 'ااايه'), '\s+', ' ', 'g'));
$$;

-- يتحقق من الاسم والرسالة ويعيد الاسم بعد التنظيف
create or replace function public._check_msg(p_name text, p_parts jsonb) returns text
language plpgsql immutable set search_path = public as $$
declare nm text; i int; part text;
begin
  nm := trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  if char_length(nm) not between 1 and 40
     or nm !~ '^[\u0621-\u064A\u0640\u064B-\u0652 ]+$'
     or array_length(string_to_array(nm, ' '), 1) not between 2 and 4 then
    raise exception 'بيانات غير صالحة.' using errcode = 'PT400';
  end if;
  if p_parts is null or jsonb_typeof(p_parts) <> 'array' or jsonb_array_length(p_parts) <> 4 then
    raise exception 'بيانات غير صالحة.' using errcode = 'PT400';
  end if;
  for i in 0..3 loop
    if jsonb_typeof(p_parts -> i) <> 'string' then raise exception 'بيانات غير صالحة.' using errcode = 'PT400'; end if;
    part := p_parts ->> i;
    if char_length(trim(part)) not between 1 and 500 then raise exception 'بيانات غير صالحة.' using errcode = 'PT400'; end if;
  end loop;
  return nm;
end $$;

-- تحديد مدرسة الجلسة: مدير المدرسة بالرمز، أو صاحب المبادرة بدون رمز
create or replace function public._resolve(p_token text, p_code text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare c text;
begin
  if p_token is null or p_token = '' then
    if public.is_owner() then return p_code; end if;
    raise exception 'سجّل الدخول أولًا.' using errcode = 'PT401';
  end if;
  select school into c from public.sessions
   where token_hash = encode(digest(p_token, 'sha256'), 'hex') and expires > now();
  if c is null then raise exception 'انتهت الجلسة.' using errcode = 'PT401'; end if;
  return c;
end $$;

create or replace function public._require_owner() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'سجّل الدخول أولًا.' using errcode = 'PT401'; end if;
end $$;

create or replace function public._dash(p_code text) returns json
language plpgsql security definer set search_path = public as $$
declare s public.schools;
begin
  select * into s from public.schools where code = p_code;
  if not found then raise exception 'المدرسة غير موجودة.' using errcode = 'PT404'; end if;
  return json_build_object(
    'school', json_build_object('code', s.code, 'name', s.name, 'studentCount', s.student_count, 'user', s.username),
    'subs', coalesce((
      select json_agg(x order by x."createdAt" desc) from (
        select id, school, role, name, key, detail, target as "to", parts, sign,
               (extract(epoch from created_at) * 1000)::bigint as "createdAt"
        from public.submissions where school = p_code order by created_at desc limit 5000) x
    ), '[]'::json),
    'visits', (select count(*) from public.visits where school = p_code)
  );
end $$;

-- ---------- دوال عامة (للطلاب والزوار) ----------
create or replace function public.list_schools() returns table(code text, name text)
language sql security definer stable set search_path = public as $$
  select s.code, s.name from public.schools s order by s.name;
$$;

create or replace function public.get_school(p_code text) returns table(code text, name text)
language sql security definer stable set search_path = public as $$
  select s.code, s.name from public.schools s where s.code = p_code;
$$;

create or replace function public.get_base() returns text
language sql security definer stable set search_path = public as $$
  select coalesce((select v from public.config where k = 'baseUrl'), '');
$$;

create or replace function public.record_visit(p_school text, p_vid text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_vid is null or p_vid !~ '^[A-Za-z0-9]{6,40}$' then raise exception 'طلب غير صالح.' using errcode = 'PT400'; end if;
  if p_school <> 'general' and not exists(select 1 from public.schools where code = p_school) then
    raise exception 'المدرسة غير موجودة.' using errcode = 'PT404';
  end if;
  insert into public.visits(school, vid) values(p_school, p_vid) on conflict do nothing;
end $$;

create or replace function public.submit_message(
  p_school text, p_role text, p_name text, p_detail text, p_to text, p_parts jsonb, p_sign text
) returns json
language plpgsql security definer set search_path = public as $$
declare nm text; kind text;
begin
  kind := case p_role
    when 'student_m' then 'student' when 'student_f' then 'student'
    when 'teacher_m' then 'teacher' when 'teacher_f' then 'teacher'
    when 'staff_m' then 'staff' when 'staff_f' then 'staff' else null end;
  if kind is null or p_to is null or p_to not in ('hero', 'family') then
    raise exception 'بيانات غير صالحة.' using errcode = 'PT400';
  end if;
  nm := public._check_msg(p_name, p_parts);
  if p_school <> 'general' and not exists(select 1 from public.schools where code = p_school) then
    raise exception 'المدرسة غير موجودة.' using errcode = 'PT404';
  end if;
  -- حماية بسيطة من الإغراق: 200 مشاركة في الدقيقة لكل مدرسة
  if (select count(*) from public.submissions where school = p_school and created_at > now() - interval '1 minute') >= 200 then
    raise exception 'محاولات كثيرة. انتظر قليلًا.' using errcode = 'PT429';
  end if;
  insert into public.submissions(school, role, name, key, detail, target, parts, sign)
  values(p_school, p_role, nm, kind || ':' || public._norm_name(nm), left(coalesce(p_detail, ''), 80), p_to,
         jsonb_build_array(p_parts ->> 0, p_parts ->> 1, p_parts ->> 2, p_parts ->> 3), left(coalesce(p_sign, ''), 200));
  return json_build_object('ok', true);
end $$;

-- ---------- دخول مدير المدرسة ----------
create or replace function public.school_login(p_user text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare s public.schools; tok text; u text := lower(trim(coalesce(p_user, '')));
begin
  if u = '' or coalesce(p_pass, '') = '' then raise exception 'أدخل اسم المستخدم وكلمة السر.' using errcode = 'PT400'; end if;
  delete from public.login_attempts where at < now() - interval '1 day';
  delete from public.sessions where expires < now();
  if (select count(*) from public.login_attempts where user_key = u and at > now() - interval '15 minutes') >= 10 then
    raise exception 'محاولات كثيرة. انتظر قليلًا.' using errcode = 'PT429';
  end if;
  select * into s from public.schools where username = u;
  if not found or s.pass_hash <> crypt(p_pass, s.pass_hash) then
    insert into public.login_attempts(user_key) values(u);
    return json_build_object('error', 'bad_credentials');
  end if;
  delete from public.login_attempts where user_key = u;
  tok := encode(gen_random_bytes(32), 'hex');
  insert into public.sessions(token_hash, school, expires)
  values(encode(digest(tok, 'sha256'), 'hex'), s.code, now() + interval '12 hours');
  return json_build_object('token', tok, 'code', s.code);
end $$;

create or replace function public.school_logout(p_token text) returns void
language sql security definer set search_path = public, extensions as $$
  delete from public.sessions where token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
$$;

-- ---------- لوحة المدرسة (مدير المدرسة أو صاحب المبادرة) ----------
create or replace function public.school_dashboard(p_token text, p_code text) returns json
language plpgsql security definer set search_path = public as $$
begin
  return public._dash(public._resolve(p_token, p_code));
end $$;

create or replace function public.school_update_sub(
  p_token text, p_code text, p_id uuid, p_name text, p_parts jsonb, p_sign text
) returns json
language plpgsql security definer set search_path = public as $$
declare c text := public._resolve(p_token, p_code); nm text; r text; n int;
begin
  nm := public._check_msg(p_name, p_parts);
  select role into r from public.submissions where id = p_id and school = c;
  if r is null then raise exception 'المشاركة غير موجودة.' using errcode = 'PT404'; end if;
  update public.submissions
     set name = nm, key = split_part(r, '_', 1) || ':' || public._norm_name(nm),
         parts = jsonb_build_array(p_parts ->> 0, p_parts ->> 1, p_parts ->> 2, p_parts ->> 3),
         sign = left(coalesce(p_sign, ''), 200)
   where id = p_id and school = c;
  return json_build_object('ok', true);
end $$;

create or replace function public.school_delete_sub(p_token text, p_code text, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare c text := public._resolve(p_token, p_code); n int;
begin
  delete from public.submissions where id = p_id and school = c;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'المشاركة غير موجودة.' using errcode = 'PT404'; end if;
  return json_build_object('ok', true);
end $$;

-- ---------- إدارة المبادرة (صاحب الحساب المسجّل في app_admins فقط) ----------
create or replace function public.owner_overview() returns json
language plpgsql security definer set search_path = public as $$
begin
  perform public._require_owner();
  return json_build_object('schools', coalesce((
    select json_agg(json_build_object(
      'code', s.code, 'name', s.name, 'studentCount', s.student_count, 'user', s.username,
      'createdAt', (extract(epoch from s.created_at) * 1000)::bigint,
      'subs', coalesce((select json_agg(json_build_object('key', k.key, 'role', k.role, 'to', k.target,
                 'createdAt', (extract(epoch from k.created_at) * 1000)::bigint))
               from public.submissions k where k.school = s.code), '[]'::json),
      'visits', (select count(*) from public.visits v where v.school = s.code)
    ) order by s.name) from public.schools s), '[]'::json));
end $$;

create or replace function public.owner_create_school(p_name text, p_count int, p_user text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare v_code text; usr text := lower(trim(coalesce(p_user, ''))); pw text := trim(coalesce(p_pass, '')); nm text := trim(coalesce(p_name, '')); cnt int := greatest(0, least(100000, coalesce(p_count, 0)));
begin
  perform public._require_owner();
  if nm = '' or char_length(nm) > 60 then raise exception 'اكتب اسم المدرسة.' using errcode = 'PT400'; end if;
  loop v_code := public._rnd(6); exit when not exists(select 1 from public.schools sc where sc.code = v_code); end loop;
  if usr = '' then usr := 'm' || v_code; end if;
  if usr !~ '^[a-z0-9._-]{3,40}$' then raise exception 'اسم المستخدم بأحرف إنجليزية وأرقام فقط (3 أحرف على الأقل).' using errcode = 'PT400'; end if;
  if exists(select 1 from public.schools where username = usr) then raise exception 'اسم المستخدم مستخدم لمدرسة أخرى.' using errcode = 'PT409'; end if;
  if pw <> '' and char_length(pw) < 6 then raise exception 'كلمة السر لا تقل عن 6 أحرف.' using errcode = 'PT400'; end if;
  if pw = '' then pw := public._rnd(10); end if;
  insert into public.schools(code, name, student_count, username, pass_hash)
  values(v_code, nm, cnt, usr, crypt(pw, gen_salt('bf', 10)));
  return json_build_object('school', json_build_object('code', v_code, 'name', nm, 'studentCount', cnt, 'user', usr), 'pass', pw);
end $$;

create or replace function public.owner_reset_pass(p_code text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare s public.schools; pw text := public._rnd(10);
begin
  perform public._require_owner();
  select * into s from public.schools where code = p_code;
  if not found then raise exception 'المدرسة غير موجودة.' using errcode = 'PT404'; end if;
  update public.schools set pass_hash = crypt(pw, gen_salt('bf', 10)) where code = p_code;
  delete from public.sessions where school = p_code;
  return json_build_object('school', json_build_object('code', s.code, 'name', s.name, 'studentCount', s.student_count, 'user', s.username), 'pass', pw);
end $$;

create or replace function public.owner_delete_school(p_code text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public._require_owner();
  if not exists(select 1 from public.schools where code = p_code) then raise exception 'المدرسة غير موجودة.' using errcode = 'PT404'; end if;
  delete from public.submissions where school = p_code;
  delete from public.visits where school = p_code;
  delete from public.sessions where school = p_code;
  delete from public.schools where code = p_code;
end $$;

create or replace function public.owner_set_base(p_url text) returns void
language plpgsql security definer set search_path = public as $$
declare u text := trim(coalesce(p_url, ''));
begin
  perform public._require_owner();
  if u <> '' and u !~ '^https://[^\s#]{1,190}$' then raise exception 'الرابط يبدأ بـ https://' using errcode = 'PT400'; end if;
  insert into public.config(k, v) values('baseUrl', u) on conflict (k) do update set v = excluded.v;
end $$;

-- ---------- الصلاحيات ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.is_owner(),
  public.list_schools(),
  public.get_school(text),
  public.get_base(),
  public.record_visit(text, text),
  public.submit_message(text, text, text, text, text, jsonb, text),
  public.school_login(text, text),
  public.school_logout(text),
  public.school_dashboard(text, text),
  public.school_update_sub(text, text, uuid, text, jsonb, text),
  public.school_delete_sub(text, text, uuid),
  public.owner_overview(),
  public.owner_create_school(text, int, text, text),
  public.owner_reset_pass(text),
  public.owner_delete_school(text),
  public.owner_set_base(text)
to anon, authenticated;

-- =====================================================================
-- الخطوة الأخيرة (بعد إنشاء حساب الإدارة من Authentication > Users):
-- غيّر البريد أدناه إلى بريدك ثم شغّل السطر وحده.
--
-- insert into public.app_admins(user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
-- =====================================================================
