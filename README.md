# How does the Nation's Report Card come together?

A scrolling story about how NAEP, the Nation's Report Card, turns a classroom morning into one published number. The reader is a nine-year-old taking the test. Every score on the page comes from the NAEP Data Service.

Prototype. Not an official NCES or National Assessment Governing Board product.

## What's in here

| Path | What it is |
|---|---|
| `index.html` | The site. One self-contained page, built from `src/`. GitHub Pages serves it as is. |
| `config.js` | Supabase URL and anon key. Empty = no logging, embedded data only. |
| `js/rc-track.js` | Anonymous event logging, one Supabase table per chapter. |
| `js/rc-naep.js` | Live NAEP data through the `naep-proxy` edge function. Falls back to the embedded data. |
| `src/` | Page sources (HTML, CSS, JS, embedded NAEP data) and `build.py`. |
| `supabase/schema.sql` | Tables, permissions, the `chapter_readers` view and the `voice_counts()` function. |
| `supabase/functions/naep-proxy/` | Edge function that calls the NAEP API, caches answers for 7 days and adds CORS headers. |

## Edit and rebuild

```bash
python3 src/build.py      # writes index.html
```

## Set up Supabase (once)

1. Create a project at supabase.com.
2. **SQL editor:** paste and run `supabase/schema.sql`.
3. **Edge function:** install the Supabase CLI, then from the repo root:
   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>
   supabase functions deploy naep-proxy --no-verify-jwt
   ```
4. **Keys:** Project Settings → API keys. Put the Project URL and the publishable key (`sb_publishable_...`) in `config.js`. Never commit a secret key (`sb_secret_...`) or the `service_role` key.
5. Commit and push. GitHub Pages picks it up.

## What gets logged

Each browser gets a random `visitor_id` (stored in localStorage) and a new `session_id` per visit. No names, emails or accounts. Browsers that send Global Privacy Control or Do Not Track are not logged at all.

| Table | Chapter | Chapter-specific columns |
|---|---|---|
| `visits` | one row per visit | `referrer`, `lang`, `screen_w`, `path` |
| `ch0_open` | Pick a state, guess | `state`, `guess` |
| `ch0_prologue` | You are nine years old | `avatar` |
| `ch1_what_gets_tested` | 1 | `subjects` |
| `ch2_picked_not_tested` | 2 | `guess` |
| `ch3_your_file` | 3 | `field` |
| `ch4_proficient_line` | 4 | `line_guess`, `state` |
| `ch5_gap` | 5 | (scroll only) |
| `ch6_margin_of_error` | 6 | `pair_a`, `pair_b`, `sig_tries`, `sig_right` |
| `ch7_not_shown` | 7 | `state` |
| `ch8_your_number` | The number again | `state` |
| `play_sandbox` | Sandbox | `subject`, `grade`, `year`, `compare_state`, `sort_order`, `query` |
| `play_board_2028` | You're on the Board | `proficient_cut`, `level_word`, `number_format`, `students_word`, `questions`, `headline` |
| `play_voice` | Put a voice to a number | `state`, `method` (speech or typed), `seconds`, `transcript` |

Every table also has `event` (`enter`, `step`, `click`, `change`, `search`, and a few chapter events such as `send` or `consent_yes`), `step`, `target`, `value` and `extra`.

Readers per chapter:

```sql
select * from chapter_readers;
```

The voice section keeps **text only**. Speech is turned into text in the browser (Web Speech API); no audio is recorded or uploaded. A consent dialog explains this before the microphone turns on.

## Data

See the "How this was made" section at the bottom of the page for sources, retrieval dates and methods.
