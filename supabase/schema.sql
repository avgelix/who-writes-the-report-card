-- Schema for "How does the Nation's Report Card come together?"
-- Run once in the Supabase SQL editor (or: supabase db push).
--
-- One table per chapter. Every table shares the same base columns:
--   id, created_at, visitor_id (random, per browser), session_id (per visit),
--   event ('enter' | 'step' | 'click' | 'change' | 'search' | chapter-specific),
--   step (scroll card number), target (which control), value (what it was set to), extra (anything else)
-- plus columns that make sense for that chapter's interaction.
--
-- Visitors can only INSERT. Nobody can read rows with the public anon key; you read them in the dashboard
-- or with the service role key. The voice wall reads counts through voice_counts(), which returns no text.

create extension if not exists pgcrypto;

-- ---------- base columns, reused by every chapter table ----------
create or replace function _rc_base_cols() returns text language sql immutable as $$
  select 'id bigint generated always as identity primary key,
          created_at timestamptz not null default now(),
          visitor_id uuid not null,
          session_id uuid not null,
          event text not null check (char_length(event) <= 40),
          step int,
          target text check (char_length(target) <= 200),
          value text check (char_length(value) <= 2000),
          extra jsonb'
$$;

do $$
declare
  t record;
begin
  for t in select * from (values
    ('visits',               'referrer text, lang text, screen_w int, path text'),
    ('ch0_open',             'state text, guess numeric'),                                     -- pick a state, guess its % Proficient
    ('ch0_prologue',         'avatar jsonb'),                                                  -- the face the reader drew
    ('ch1_what_gets_tested', 'subjects text[]'),                                               -- subjects the reader expected
    ('ch2_picked_not_tested','guess numeric'),                                                 -- guess: how many of 100 not tested (1992)
    ('ch3_your_file',        'field text'),                                                    -- which part of the student file
    ('ch4_proficient_line',  'line_guess numeric, state text'),                                -- where the reader put the Proficient line
    ('ch5_gap',              'detail text'),                                                   -- scroll-only chapter
    ('ch6_margin_of_error',  'pair_a text, pair_b text, sig_tries int, sig_right int'),        -- two states, "measurably different?" calls
    ('ch7_not_shown',        'state text'),                                                    -- groups NAEP can't report for that state
    ('ch8_your_number',      'state text'),                                                    -- the closing number
    ('play_sandbox',         'subject text, grade int, year int, compare_state text, sort_order text, query text'),
    ('play_board_2028',      'proficient_cut numeric, level_word text, number_format text, students_word text, questions text[], headline text'),
    ('play_voice',           'state text, method text, seconds int, transcript text check (char_length(transcript) <= 2000)')
  ) as x(name, cols)
  loop
    execute format('create table if not exists public.%I (%s, %s)', t.name, _rc_base_cols(), t.cols);
    execute format('create index if not exists %I on public.%I (visitor_id)', t.name || '_visitor_idx', t.name);
    execute format('create index if not exists %I on public.%I (created_at)', t.name || '_created_idx', t.name);
    execute format('alter table public.%I enable row level security', t.name);
    execute format('drop policy if exists "anon can insert" on public.%I', t.name);
    execute format('create policy "anon can insert" on public.%I for insert to anon with check (true)', t.name);
    execute format('revoke select, update, delete on public.%I from anon, authenticated', t.name);
    execute format('grant insert on public.%I to anon', t.name);
  end loop;
end $$;

-- ---------- how many readers each chapter has ----------
-- A reader counts once per chapter: the first time that chapter scrolls into view, in any visit.
create or replace view public.chapter_readers as
  with e as (
              select 'Opening: your state'       as chapter, 0  as ord, visitor_id, session_id from ch0_open             where event = 'enter'
    union all select 'Prologue',                         1,  visitor_id, session_id from ch0_prologue         where event = 'enter'
    union all select '1. What gets tested',              2,  visitor_id, session_id from ch1_what_gets_tested where event = 'enter'
    union all select '2. Picked, but not tested',        3,  visitor_id, session_id from ch2_picked_not_tested where event = 'enter'
    union all select '3. Your file fills up',            4,  visitor_id, session_id from ch3_your_file        where event = 'enter'
    union all select '4. From a score to a word',        5,  visitor_id, session_id from ch4_proficient_line  where event = 'enter'
    union all select '5. A gap is not a wall',           6,  visitor_id, session_id from ch5_gap              where event = 'enter'
    union all select '6. Every number is an estimate',   7,  visitor_id, session_id from ch6_margin_of_error  where event = 'enter'
    union all select '7. Tested, but never shown',       8,  visitor_id, session_id from ch7_not_shown        where event = 'enter'
    union all select 'The number again',                 9,  visitor_id, session_id from ch8_your_number      where event = 'enter'
    union all select 'Sandbox',                          10, visitor_id, session_id from play_sandbox         where event = 'enter'
    union all select 'You''re on the Board (2028)',      11, visitor_id, session_id from play_board_2028      where event = 'enter'
    union all select 'Put a voice to a number',          12, visitor_id, session_id from play_voice           where event = 'enter'
  )
  select chapter, ord, count(distinct visitor_id) as readers, count(distinct session_id) as visits
  from e group by chapter, ord order by ord;
revoke all on public.chapter_readers from anon, authenticated;

-- ---------- the voice wall: counts by state, never the text ----------
create or replace function public.voice_counts()
returns table(state text, n bigint)
language sql security definer set search_path = public stable as $$
  select state, count(*) from play_voice where event = 'send' and state is not null group by state
$$;
revoke all on function public.voice_counts() from public;
grant execute on function public.voice_counts() to anon;

-- ---------- cache used by the naep-proxy edge function (service role only) ----------
create table if not exists public.naep_cache (
  key text primary key,
  body jsonb not null,
  fetched_at timestamptz not null default now()
);
alter table public.naep_cache enable row level security;
revoke all on public.naep_cache from anon, authenticated;

drop function if exists _rc_base_cols();
