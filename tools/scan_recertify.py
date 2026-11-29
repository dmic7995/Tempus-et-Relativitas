#!/usr/bin/env python3
"""Stage 2 & Stage 4 recertification scanner for Einstein y Santo Tomás (book_data.json).

Detects disjointed/abrupt paragraphs, orphan fragments, split sentences,
word-split hyphens, embedded footnotes, truncated lines, word-count drift,
and untranslated Spanish stopwords in English translations.

Usage:
    python3 tools/scan_recertify.py data/book_data.json
    python3 tools/scan_recertify.py data/book_data.json --article INTRO
    python3 tools/scan_recertify.py data/book_data.json --json
"""
import argparse
import json
import re
import sys
from pathlib import Path

TERMINAL_RE = re.compile(r'[.!?»")\]:]\s*$')
HYPHEN_SPLIT_RE = re.compile(r'[a-záéíóúüñ]-$')
EMBEDDED_FN_RE = re.compile(r'\s(\d{1,2})\s+([A-Z][a-záéíóúüñ]+(?:\s+[A-Z][a-záéíóúüñ]+)?)\s*:')
SPANISH_STOPWORDS = {
    'también', 'además', 'porque', 'pero', 'aunque', 'sin embargo',
    'según', 'después', 'antes', 'ahora', 'siempre', 'nunca',
    'cuando', 'donde', 'puede', 'tiene', 'debe', 'nosotros', 'nuestro'
}


def iter_articles(data):
    """Yield (article_id, seq_list) pairs across book_data.json."""
    if 'intro' in data and isinstance(data['intro'], dict):
        yield ('INTRO', data['intro'].get('seq', []))
    for cap in data.get('caps', []):
        for art in cap.get('arts', []):
            yield (art.get('id', 'UNKNOWN'), art.get('seq', []))
    if 'apendice' in data and isinstance(data['apendice'], dict):
        if data['apendice'].get('seq'):
            yield ('APENDICE', data['apendice']['seq'])
        for art in data['apendice'].get('arts', []):
            yield (art.get('id', 'AP'), art.get('seq', []))


def scan_article(article_id, seq):
    issues = []

    def flag(idx, kind, detail):
        issues.append({'article': article_id, 'index': idx, 'kind': kind, 'detail': detail})

    for i, item in enumerate(seq):
        k = item.get('k', '')
        es = (item.get('es') or '').strip()
        en = (item.get('en') or '').strip()

        if len(es) < 15 and k == 'p':
            flag(i, 'SHORT_JUNK', f'Very short ES paragraph ({len(es)} chars): "{es}"')

        if k == 'p' and es and es[0].islower():
            flag(i, 'ABRUPT_OPEN_ES', f'ES paragraph starts lowercase: "{es[:70]}..."')

        if k == 'p' and en and en[0].islower():
            flag(i, 'ABRUPT_OPEN_EN', f'EN paragraph starts lowercase: "{en[:70]}..."')

        if k == 'p' and es and not TERMINAL_RE.search(es):
            flag(i, 'TRUNCATED_OR_SPLIT_ES', f'ES lacks terminal punctuation: "...{es[-60:]}"')

        if k == 'p' and en and not TERMINAL_RE.search(en):
            flag(i, 'TRUNCATED_OR_SPLIT_EN', f'EN lacks terminal punctuation: "...{en[-60:]}"')

        if k == 'p' and es:
            for num, author in EMBEDDED_FN_RE.findall(es):
                flag(i, 'EMBEDDED_FN', f'Possible embedded footnote {num} ({author}:)')

        if i + 1 < len(seq):
            nxt = seq[i + 1]
            nxt_es = (nxt.get('es') or '').strip()
            if es == nxt_es and k == nxt.get('k'):
                flag(i, 'DUPLICATE', f'Exact duplicate of [{i + 1}]')
            if HYPHEN_SPLIT_RE.search(es) and nxt_es and nxt_es[0].islower():
                flag(i, 'WORD_SPLIT', f'"{es[-20:]}" + "{nxt_es[:20]}"')
            if k == 'p' and nxt.get('k') == 'p' and nxt_es and nxt_es[0].islower():
                flag(i, 'ORPHAN_FRAGMENT', f'[{i}]->[{i + 1}] continues lowercase')

        if en and es:
            es_wc = len(es.split())
            en_wc = len(en.split())
            if es_wc >= 15:
                ratio = en_wc / es_wc
                if ratio < 0.65:
                    flag(i, 'LOW_WC_RATIO', f'EN/ES ratio {ratio:.2f} ({en_wc}/{es_wc})')
                elif ratio > 1.45:
                    flag(i, 'HIGH_WC_RATIO', f'EN/ES ratio {ratio:.2f} ({en_wc}/{es_wc})')
            en_lower = f' {en.lower()} '
            for sw in SPANISH_STOPWORDS:
                if f' {sw} ' in en_lower:
                    flag(i, 'UNTRANSLATED_ES', f'Spanish word "{sw}" found in EN')
                    break

    return {
        'article': article_id,
        'items': len(seq),
        'translated': sum(1 for x in seq if (x.get('en') or '').strip()),
        'issue_count': len(issues),
        'issues': issues,
    }


def main():
    parser = argparse.ArgumentParser(description='Scan book_data.json for recertification issues.')
    parser.add_argument('book_data', type=Path, help='Path to book_data.json')
    parser.add_argument('--article', help='Optional single article ID (e.g. INTRO, C1A2)')
    parser.add_argument('--json', action='store_true', dest='as_json', help='Emit JSON report')
    args = parser.parse_args()

    if not args.book_data.exists():
        print(f'File not found: {args.book_data}', file=sys.stderr)
        sys.exit(1)

    data = json.loads(args.book_data.read_text(encoding='utf-8'))
    reports = []
    for art_id, seq in iter_articles(data):
        if args.article and art_id != args.article:
            continue
        reports.append(scan_article(art_id, seq))

    if args.as_json:
        print(json.dumps(reports, ensure_ascii=False, indent=2))
        return

    total_issues = 0
    for r in reports:
        total_issues += r['issue_count']
        print(f"[{r['article']}] items={r['items']} translated={r['translated']} issues={r['issue_count']}")
        for iss in r['issues'][:25]:
            print(f"  - [{iss['index']}] {iss['kind']}: {iss['detail']}")
        if r['issue_count'] > 25:
            print(f"  ... (+{r['issue_count'] - 25} more)")
    print(f"\nTotal articles scanned: {len(reports)} | Total issues flagged: {total_issues}")


if __name__ == '__main__':
    main()
