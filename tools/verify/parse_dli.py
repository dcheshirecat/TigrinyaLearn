import re, html, json, sys, glob, os
D = sys.argv[1]
ETH = re.compile(r'[\u1200-\u137F]')
out = []
for f in sorted(glob.glob(os.path.join(D, 'm*.html')), key=lambda p: int(re.findall(r'\d+', os.path.basename(p))[0])):
    mod = int(re.findall(r'\d+', os.path.basename(f))[0])
    s = open(f, encoding='utf-8', errors='replace').read()
    s = re.sub(r'<script.*?</script>|<style.*?</style>', '', s, flags=re.S)
    toks = [html.unescape(t).strip() for t in re.split(r'<[^>]+>', s)]
    toks = [re.sub(r'\s+', ' ', t) for t in toks if t.strip()]
    for i, t in enumerate(toks):
        if ETH.search(t) and i >= 2 and not ETH.search(toks[i-1]) and not ETH.search(toks[i-2]):
            out.append({'mod': mod, 'en': toks[i-2], 'tr': toks[i-1], 'ge': t})
json.dump(out, open(os.path.join(D, 'dli.json'), 'w'), ensure_ascii=False, indent=0)
print(len(out), 'entries')
for e in out[:6] + out[300:304]: print(e)
