/* rc-naep.js: live NAEP data through the Supabase edge function "naep-proxy".
 *
 * Sets window.RC.live, which the page uses when it is present:
 *   RC.live.sandbox(subject, grade, year, home) -> { m: {CODE: [mean, se]}, calls: {CODE: "H"|"E"|"L"} }
 *   RC.live.variable(code)                       -> { l, by, y, nat, c: [[label, mean, se], ...] }  (2024 grade 4 math, nation)
 * The page keeps its embedded data as the fallback, so nothing breaks if NAEP or the proxy is slow or down.
 */
(function () {
  "use strict";
  var CFG = window.RC_CONFIG || {};
  var URL_ = (CFG.supabaseUrl || "").replace(/\/$/, "");
  var KEY = CFG.supabaseAnonKey || "";
  if (!URL_ || !KEY || CFG.liveNaep === false) return;

  var SUBSCALE = { mathematics: "MRPCM", reading: "RRPCM", science: "SRPUV", writing: "WRIRP" };
  // Grade 12 math uses its own scale since 2005; science before 2009 used the earlier framework's scale.
  function subscaleFor(subject, grade, year) {
    if (subject === "mathematics" && +grade === 12) return "MWPCM";
    if (subject === "science" && +year < 2009) return "SRPCM";
    return SUBSCALE[subject];
  }
  // Before 1998 (math, reading, science) NAEP's state results come only from the sample tested without accommodations.
  function yearFor(subject, year) { return (+year < 1998 && subject !== "writing") ? year + "R2" : String(year); }
  var JURIS = ["NT","AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];
  var cache = {};

  function proxy(params) {
    var qs = Object.keys(params).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]); }).join("&");
    if (cache[qs]) return cache[qs];
    var p = fetch(URL_ + "/functions/v1/naep-proxy?" + qs, { headers: { "apikey": KEY } })
      .then(function (r) { if (!r.ok) throw new Error("NAEP proxy " + r.status); return r.json(); })
      .then(function (j) { if (!j || !j.result) throw new Error("NAEP: no result"); return j.result; });
    p.catch(function () { delete cache[qs]; });
    return (cache[qs] = p);
  }
  // NAEP returns one row per sample; prefer R3 (accommodations allowed) when both exist
  function bestSample(rows) {
    var by = {}; rows.forEach(function (r) { var k = r.jurisdiction + "|" + r.varValue; if (!by[k] || r.sample === "R3") by[k] = r; });
    return Object.keys(by).map(function (k) { return by[k]; });
  }

  function sandbox(subject, grade, year, home) {
    var base = { subject: subject, grade: grade, subscale: subscaleFor(subject, grade, year), Year: yearFor(subject, year), stattype: "MN:MN" };
    var data = proxy(Object.assign({ mode: "data", variable: "TOTAL", jurisdiction: JURIS.join(","), ShowDetails: "true" }, base));
    var sig = proxy(Object.assign({ mode: "sigvs", variable: "TOTAL", focal: home, targets: JURIS.filter(function (j) { return j !== home && j !== "NT"; }).join(",") }, base));
    return Promise.all([data, sig.catch(function () { return []; })]).then(function (res) {
      var m = {}, calls = {};
      bestSample(res[0]).forEach(function (r) { if (r.isStatDisplayable && r.value != null && r.stdError != null) m[r.jurisdiction] = [r.value, r.stdError]; });
      res[1].forEach(function (r) {
        if (r.focalJurisdiction !== home || !r.isSigDisplayable) return;
        // NAEP compares the focal state (home) with the target; the page wants the target relative to home
        calls[r.targetJurisdiction] = r.sig === "HIGHER" ? "L" : r.sig === "LOWER" ? "H" : r.sig === "EQUAL" ? "E" : undefined;
      });
      return { m: m, calls: Object.keys(calls).length ? calls : null, s: /R2$/.test(base.Year) ? "R2" : undefined };
    });
  }

  var labels = null;
  function questionLabels() {
    if (labels) return labels;
    labels = proxy({ mode: "independentvariables", subject: "mathematics", cohort: 1, Year: 2024 }).then(function (res) {
      var out = {}; ((res[0] && res[0].variables) || []).forEach(function (v) { out[v.varName] = v; }); return out;
    });
    labels.catch(function () { labels = null; });
    return labels;
  }

  // The search list only offers questions with published 2024 results (see tools/check-2024.html).
  var VAR_YEARS = [2024];
  function variableYear(code, year) {
    var q = { mode: "data", subject: "mathematics", grade: 4, subscale: "MRPCM", variable: code, jurisdiction: "NT", stattype: "MN:MN", Year: year, ShowDetails: "true" };
    return proxy(q).then(function (res) {
      return bestSample(res).filter(function (r) { return r.isStatDisplayable && r.value != null && r.value !== 999 && !/^(missing|omitted|multiple)/i.test(r.varValueLabel || ""); });
    }, function (err) { if (/no result/.test(err.message)) return []; throw err; });
  }
  function variable(code) {
    var i = 0;
    function next() {
      if (i >= VAR_YEARS.length) return Promise.resolve(null);
      var y = VAR_YEARS[i++];
      return variableYear(code, y).then(function (rows) { return rows.length ? { y: y, rows: rows } : next(); });
    }
    return Promise.all([next(), questionLabels().catch(function () { return {}; })]).then(function (res) {
      var found = res[0], meta = res[1][code] || {}, long = meta.longLabel || "";
      var by = /school-reported/i.test(long) ? "school" : /student-reported/i.test(long) ? "student" : "NAEP";
      if (!found) return { l: meta.shortLabel || code, by: by, c: [] };
      var rows = found.rows.slice().sort(function (a, b) { return (+a.varValue) - (+b.varValue); });
      var nat = proxy({ mode: "data", subject: "mathematics", grade: 4, subscale: "MRPCM", variable: "TOTAL", jurisdiction: "NT", stattype: "MN:MN", Year: found.y })
        .then(function (t) { var r = bestSample(t)[0]; return r && r.value; }, function () { return null; });
      return nat.then(function (n) {
        return { l: meta.shortLabel || rows[0].variableLabel || code, by: by, y: found.y, nat: n,
                 c: rows.map(function (r) { return [r.varValueLabel, r.value, r.stdError]; }) };
      });
    });
  }

  window.RC = window.RC || {};
  window.RC.live = { sandbox: sandbox, variable: variable, raw: proxy };
})();
