"""Bygger OPDATERING.html ud fra highscore.gs.

    python3 byg_opdatering.py "spil1 spil2 ..."      de nye lister, som faar fed skrift

Siden er den, Niels foelger, naar scriptet skal opdateres i Google."""
import html, re, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
gs = open("highscore.gs", encoding="utf8").read()
side = open("OPDATERING.html", encoding="utf8").read()
nye = set(" ".join(sys.argv[1:]).split())
lister = re.findall(r"^  '([^']+)':\s*\{ navn: '([^']+)'", gs, re.M)
ukendte = nye - {k for k, _ in lister}
if ukendte:
    sys.exit("Ikke i highscore.gs: " + ", ".join(sorted(ukendte)))
punkter = "".join("<li>" + ("<b>%s</b>" if k in nye else "%s") % html.escape(n) + "</li>" for k, n in lister)
boks = '<div class="boks"><b>Spillene i denne version (de %d nye med fed)</b><ol>%s</ol></div>' % (len(nye), punkter)
side, a = re.subn(r'<div class="boks"><b>Spillene i denne version.*?</ol></div>', lambda m: boks, side, flags=re.S)
side, b = re.subn(r'(id="kode">).*?(</div>)', lambda m: m.group(1) + html.escape(gs) + m.group(2), side, flags=re.S)
if (a, b) != (1, 1):
    sys.exit("Kunne ikke finde pladserne i OPDATERING.html: %s" % ((a, b),))
open("OPDATERING.html", "w", encoding="utf8").write(side)
print(len(lister), "lister,", len(nye), "nye")
