"""Builds ../index.html from the files in this folder.

Run from the repo root:  python3 src/build.py
The page is one self-contained HTML file. config.js, js/rc-track.js and js/rc-naep.js load first;
if config.js has no Supabase keys, the page runs exactly like the Claude artifact (embedded data, no logging).
"""
import pathlib
S = pathlib.Path(__file__).resolve().parent
r = lambda f: (S / f).read_text(encoding="utf-8")

endings = r("endings.js").replace("/*__SBX__*/", r("sbx.js"))
chapters = r("chapters.js").replace("/*__DATA__*/", r("data.js")).replace("/*__ENDINGS__*/", endings)
eng = (r("engine.js").replace("/*__STATES__*/", r("states.js")).replace("/*__NAT__*/", r("nat.js"))
       .replace("/*__PROF__*/", r("prof.json")).replace("/*__FACES__*/", r("faces.js")).replace("/*__CHAPTERS__*/", chapters))
body = r("body.html").replace("{{HERO}}", r("heroC.html"))

html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>How does the Nation's Report Card come together?</title>
<meta name="description" content="A scrolling story about how NAEP, the Nation's Report Card, turns a classroom morning into one number. Built on NAEP public data.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Mono:wght@400;500&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap">
<style>{r("base.css")}</style>
<style>{r("c.css")}</style>
<script src="config.js"></script>
<script src="js/rc-track.js"></script>
<script src="js/rc-naep.js"></script>
</head><body class="v-c">
{body}
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"></script>
<script>{r("heroC.js")}</script>
<script>{eng}</script>
</body></html>"""
(S.parent / "index.html").write_text(html, encoding="utf-8")
print("index.html", len(html), "bytes")
