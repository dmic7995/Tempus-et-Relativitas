"""Translation checks that need no model: faults code can see for certain in an Urbano item.

code_flags(es_html, en_html) returns a reason, or "" when nothing is wrong that code can see:
  - a note call present on one side only (the Spanish OCR often runs the call onto the word,
    «matemático»2 .», where the English has <sup>2</sup>; a superscript after a one- or two-letter
    symbol, as in r², is an exponent, not a note);
  - a number in the Spanish missing from the English (thousands written 3.775 or 3 775 count as the
    same; ordinals such as 4.º or 1.ª are often put in words and are skipped);
  - an English text far shorter or longer than the Spanish (over 200 characters).
code_only(item, ctl) says whether an item may be cleared by these checks alone: headings,
subheadings and short notes, which the model judged no better (on the first pass its three flags
on short notes were all false alarms).

Calibrated on the first triage pass (584 items): 531 of the 539 the model passed also pass here;
the 8 that don't are mostly real (Cap. III, Art. 5 drops its note calls in the English).
"""
import re
from collections import Counter
TAG = re.compile(r"<[^>]+>")
SUPN = re.compile(r"(\S*?)<sup>(\d{1,3})</sup>")
# a note call: superscript digits after a word of 3+ letters or after punctuation (a 1-2 letter symbol before it is an exponent: r², x³)
def _notes_and_text(t, bare):
    t = t or ""
    calls = []
    def sup(m):
        before = TAG.sub("", m.group(1))
        word = re.sub(r"^.*[^\wáéíóúñü]", "", before)
        if before and (len(word) >= 3 or not word):
            calls.append(m.group(2)); return before + " "
        return before + "^" + m.group(2)              # exponent: keep as part of the formula
    t = SUPN.sub(sup, t)
    t = TAG.sub("", t)
    if bare:   # the Spanish OCR often runs the call onto the word: «matemático»2 .», «cuantía39 .»
        def glued(m):
            calls.append(m.group(2)); return m.group(1) + " "
        t = re.sub(r"([a-záéíóúñü]{3}[»”\")]?\.?|[»”\")]\.?)(\d{1,3})(?=\s*[.,;:)]|\s|$)", glued, t)
    return Counter(calls), t
THOU = re.compile(r"(?<!\d)(\d{1,3})(?:[.,\u00a0\u2009\u202f ](\d{3}))+(?!\d)")
NUM = re.compile(r"(?<![\w])(\d+(?:[.,]\d+)?)(?![\w])")
def nums(t):
    t = re.sub(r"\d+\.?\s?(?:º|ª|°|\.?er\b|\.?o\b|\.?a\b)", " ", t)   # ordinals (4.º, 1.ª, 1.er) are often put in words
    t = t.replace("^", " ")
    t = THOU.sub(lambda m: re.sub(r"[.,\u00a0\u2009\u202f ]", "", m.group(0)), t)
    return Counter(n.replace(",", ".") for n in NUM.findall(t))
def code_flags(es_html, en_html):
    """Faults code can see for certain: returns a reason, or ''."""
    a, es = _notes_and_text(es_html, True)
    b, en = _notes_and_text(en_html, False)
    if not en.strip():
        return "no English"
    if a != b:
        parts = []
        me = sorted(set(a) - set(b), key=int); ms = sorted(set(b) - set(a), key=int)
        if me: parts.append("note " + ", ".join(me) + " missing in the English")
        if ms: parts.append("note " + ", ".join(ms) + " missing in the Spanish")
        return "; ".join(parts) or "note calls repeated differently"
    ne, nn = nums(es), nums(en)
    lost = sorted(n for n, k in ne.items() if nn[n] < k)
    if lost:
        return "number " + ", ".join(lost[:4]) + " not in the English"
    if len(es) > 200:
        r = len(en) / len(es)
        if r < 0.6: return f"English much shorter than the Spanish ({r:.2f})"
        if r > 1.7: return f"English much longer than the Spanish ({r:.2f})"
    return ""


def code_only(item, ctl=None):
    ctl = ctl or {}
    kind = item.get("k")
    if kind in (ctl.get("code_only_kinds") or ["h", "sh"]):
        return True
    if kind == "fn":
        words = len(TAG.sub(" ", item.get("es") or "").split())
        return words <= int(ctl.get("code_only_note_words", 40))
    return False
