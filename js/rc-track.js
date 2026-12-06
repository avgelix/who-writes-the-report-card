/* rc-track.js: anonymous reading analytics for "How does the Nation's Report Card come together?"
 *
 * Writes one row per interactive event into a per-chapter Supabase table (see supabase/schema.sql).
 * - Every browser gets a random visitor_id (localStorage) and a new session_id per visit.
 * - No names, emails, IP lookups or audio. The voice section sends only the text transcript.
 * - Does nothing if config.js has no Supabase keys, or if the browser sends Global Privacy Control / Do Not Track.
 *
 * Also defines window.RC_VOICE, which the page's voice section uses to send messages and read the wall counts.
 */
(function () {
  "use strict";
  var CFG = window.RC_CONFIG || {};
  var URL_ = (CFG.supabaseUrl || "").replace(/\/$/, "");
  var KEY = CFG.supabaseAnonKey || "";
  var optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1";
  var ON = !!(URL_ && KEY) && !optedOut;

  // section id in the page -> table in Supabase
  var TABLE = {
    open: "ch0_open", prologue: "ch0_prologue", c1: "ch1_what_gets_tested", c2: "ch2_picked_not_tested",
    c3: "ch3_your_file", line: "ch4_proficient_line", c5: "ch5_gap", c6: "ch6_margin_of_error",
    c7: "ch7_not_shown", end: "ch8_your_number", sandbox: "play_sandbox", board: "play_board_2028", voice: "play_voice"
  };

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16);
    });
  }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var visitor = ls("rc-visitor") || (function () { var id = uuid(); ls("rc-visitor", id); return id; })();
  var session = uuid();

  var $ = function (s) { return document.querySelector(s); };
  var val = function (s) { var e = $(s); return e ? e.value : null; };
  var txt = function (s) { var e = $(s); return e ? e.textContent.trim() : null; };
  var A = function () { try { return (window.RC_ANS && window.RC_ANS()) || {}; } catch (e) { return {}; } };
  var B = function () { try { return (window.RC_BOARD && window.RC_BOARD()) || {}; } catch (e) { return {}; } };
  var num = function (x) { return (x === null || x === undefined || x === "" || isNaN(+x)) ? null : +x; };

  // chapter-specific columns, read from the page's state at the moment of each event
  var COLS = {
    open: function () { var a = A(); return { state: a.state || null, guess: num(a.guess) }; },
    prologue: function () { var s = null; try { s = JSON.parse(ls("rc-style") || "null"); } catch (e) {} return { avatar: s }; },
    c1: function () { var a = A(); return { subjects: Array.isArray(a.subjects) ? a.subjects : null }; },
    c2: function () { return { guess: num(A().excl) }; },
    c3: function () { return {}; },
    line: function () { var a = A(); return { line_guess: num(a.line), state: a.state || null }; },
    c5: function () { return {}; },
    c6: function () { var a = A(); return { pair_a: val("#unc-a"), pair_b: val("#unc-b"), sig_tries: num(a.sigTries), sig_right: num(a.sigRight) }; },
    c7: function () { return { state: A().state || null }; },
    end: function () { return { state: A().state || null }; },
    sandbox: function () {
      return { subject: val("#sbx-subj"), grade: num(val("#sbx-grade")), year: num(val("#sbx-year")),
               compare_state: val("#sbx-home"), sort_order: val("#sbx-sort"), query: val("#sbx-q") || null };
    },
    board: function () {
      var b = B();
      return { proficient_cut: num(b.cut), level_word: b.word || null, number_format: b.fmt || null,
               students_word: txt("#b3-who"), questions: Array.isArray(b.ask) ? b.ask : null, headline: txt(".bd-hl") };
    },
    voice: function () { var a = A(); return { state: (a.voice && a.voice.state) || a.state || null, method: null, seconds: null }; }
  };

  var queues = {};
  function enqueue(table, row) {
    (queues[table] = queues[table] || []).push(row);
    var n = 0; for (var t in queues) n += queues[t].length;
    if (n >= 20) flush(false);
  }
  function post(path, body, keepalive) {
    return fetch(URL_ + "/rest/v1/" + path, {
      method: "POST", keepalive: !!keepalive,
      headers: { "apikey": KEY, "Authorization": "Bearer " + KEY, "Content-Type": "application/json", "Prefer": "return=minimal,missing=default" },
      body: JSON.stringify(body)
    });
  }
  function flush(leaving) {
    if (!ON) return;
    Object.keys(queues).forEach(function (t) {
      var rows = queues[t]; if (!rows.length) return; queues[t] = [];
      post(t, rows, leaving).catch(function () { if (!leaving) queues[t] = rows.concat(queues[t]); });
    });
  }
  setInterval(function () { flush(false); }, 5000);
  addEventListener("pagehide", function () { flush(true); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(true); });

  function track(chapter, event, data) {
    var table = TABLE[chapter]; if (!ON || !table) return;
    data = data || {};
    var row = { visitor_id: visitor, session_id: session, event: event, step: num(data.step),
                target: data.target != null ? String(data.target).slice(0, 200) : null,
                value: data.value != null ? String(data.value).slice(0, 2000) : null };
    var cols = {}; try { cols = (COLS[chapter] || function () { return {}; })(); } catch (e) {}
    for (var k in cols) row[k] = cols[k];
    var extra = {}; for (var d in data) if (["step", "target", "value"].indexOf(d) < 0 && !(d in row)) extra[d] = data[d];
    for (var c in data) if (c in row && ["step", "target", "value"].indexOf(c) < 0) row[c] = data[c];
    row.extra = Object.keys(extra).length ? extra : null;
    enqueue(table, row);
  }

  window.RC = window.RC || {};
  window.RC.track = track;
  window.RC.visitor = visitor;

  if (ON) {
    // one row per visit
    enqueue("visits", { visitor_id: visitor, session_id: session, event: "visit", referrer: document.referrer || null,
                        lang: navigator.language || null, screen_w: window.innerWidth || null, path: location.pathname });
  }

  // ---- automatic events: sections reached, steps reached, every click and change ----
  function sectionOf(el) { var s = el && el.closest && el.closest("section[data-sec]"); return s ? s.dataset.sec : null; }
  function describe(el) {
    if (!el) return null;
    if (el.id) return "#" + el.id;
    for (var i = 0; i < el.attributes.length; i++) { var a = el.attributes[i]; if (/^data-/.test(a.name) && a.name !== "data-c") return "[" + a.name + "=" + a.value + "]"; }
    var t = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ");
    return el.tagName.toLowerCase() + (t ? ":" + t.slice(0, 80) : "");
  }

  function onReady() {
    if (!ON) return;
    var seenSec = {}, seenStep = {};
    function scan() {
      var y = innerHeight * 0.5;
      document.querySelectorAll("section[data-sec]").forEach(function (s) {
        var id = s.dataset.sec, r = s.getBoundingClientRect();
        if (TABLE[id] && r.top <= y && r.bottom >= y && !seenSec[id]) { seenSec[id] = 1; track(id, "enter"); }
      });
      document.querySelectorAll("section[data-sec] .step[data-step]").forEach(function (st) {
        var r = st.getBoundingClientRect(); if (r.top > innerHeight * 0.6 || r.bottom < 0 || st.offsetParent === null) return;
        var id = sectionOf(st), k = id + ":" + (st.closest(".steps") ? st.closest(".steps").id || "" : "") + ":" + st.dataset.step;
        if (TABLE[id] && !seenStep[k]) { seenStep[k] = 1; track(id, "step", { step: st.dataset.step }); }
      });
    }
    var tk = false;
    addEventListener("scroll", function () { if (!tk) { tk = true; setTimeout(function () { tk = false; scan(); }, 300); } }, { passive: true });
    scan();

    document.addEventListener("click", function (e) {
      var el = e.target.closest("button, a, [role=button], .sbx-row, summary, label");
      if (!el) return;
      var id = sectionOf(el); if (!id) return;
      var target = describe(el);
      // read the page after its own handler has run, so the chapter columns show the new state
      setTimeout(function () { var v = el.getAttribute("aria-pressed") || (el.classList.contains("sbx-row") ? el.dataset.c : null); track(id, "click", { target: target, value: v }); }, 0);
    }, true);
    document.addEventListener("change", function (e) {
      var el = e.target; var id = sectionOf(el); if (!id) return;
      if (el.id === "scope-pick") return;
      var target = describe(el), v = el.type === "checkbox" ? el.checked : el.value;
      setTimeout(function () { track(id, "change", { target: target, value: v }); }, 0);
    }, true);
    // the state badge sits outside the sections
    var pick = document.getElementById("scope-pick");
    if (pick) pick.addEventListener("change", function () { track("open", "change", { target: "#scope-pick", value: pick.value }); });
    // searches
    ["#sbx-qform", "#b3-askform"].forEach(function (s) {
      var f = $(s); if (f) f.addEventListener("submit", function () { var i = f.querySelector("input"); track(sectionOf(f), "search", { target: s, value: i ? i.value : null }); }, true);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady); else onReady();

  // ---- the voice section's storage: text only ----
  window.RC_VOICE = !ON ? null : {
    upload: function (text, meta) {
      var a = A();
      return post("play_voice", [{ visitor_id: visitor, session_id: session, event: "send", transcript: String(text).slice(0, 2000),
                                   method: meta.method || null, seconds: num(meta.seconds), state: meta.state || a.state || null }])
        .then(function (r) { if (!r.ok) throw new Error("send failed"); });
    },
    counts: function () {
      return fetch(URL_ + "/rest/v1/rpc/voice_counts", { method: "POST", headers: { "apikey": KEY, "Authorization": "Bearer " + KEY, "Content-Type": "application/json" }, body: "{}" })
        .then(function (r) { return r.json(); }).then(function (rows) {
        var out = {}; (rows || []).forEach(function (r) { if (r.state) out[r.state] = r.n; }); return out;
      });
    }
  };
})();
