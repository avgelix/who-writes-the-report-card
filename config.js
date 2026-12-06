/* Supabase project (Project Settings > API keys).
   The publishable key is meant to be public: row level security only lets it INSERT events and call voice_counts().
   Never put a secret (sb_secret_...) or service_role key here. */
window.RC_CONFIG = {
  supabaseUrl: "https://tyfqolxcrwrcbveosmwc.supabase.co",
  supabaseAnonKey: "sb_publishable_M_EUrWU319HrFOMnbiuaIg_zzIAN7Dq",  // publishable key: safe in the page
  liveNaep: true          // false = use only the data embedded in the page
};
