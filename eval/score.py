"""Sets the AI check's thresholds on half the gear and scores it on the other half.

Usage: python eval/score.py maps1.json [maps2.json ...]
The inputs are the rows that eval/index.html produces. Writes js/ai-results.js.
"""
import json, re, sys, itertools
rows = [x for f in sys.argv[1:] for x in json.load(open(f))]
order = re.findall(r"\{ id: '\w+', gear: '(\w+)'", open('js/data.js', encoding='utf8').read())
practice = set(order[0::2])  # every other listing, fixed by site order
score = lambda m, f: sum(d - f for d in m if d > f)
grade = lambda s, cuts: sum(s >= c for c in cuts)   # 0 no clear change, 1 some damage, 2 severe
TRUE = [0, 1, 1, 2]                                  # minor and moderate count as "some damage"
tune = [r for r in rows if r['gear'] in practice]; test = [r for r in rows if r['gear'] not in practice]

best = None
for f in (.2, .225, .25, .275, .3, .325, .35, .375, .4):
    s = [(score(r['map'], f), TRUE[r['level']]) for r in tune]
    grid = sorted({round(v, 2) for v, _ in s if v > .02})
    for a, b in itertools.combinations(grid, 2):
        off = sum(abs(grade(v, (a, b)) - l) for v, l in s) + sum(l == 0 and v >= a for v, l in s)  # a false alarm costs double
        if best is None or off < best[0]: best = (off, f, (a, b))
_, floor, cuts = best
def tell(name, rs):
    m = [[0] * 3 for _ in range(4)]
    for r in rs: m[r['level']][grade(score(r['map'], floor), cuts)] += 1
    print(name, len(rs), 'pairs', m, 'right', sum(m[l][TRUE[l]] for l in range(4)), 'damage found', sum(m[l][1] + m[l][2] for l in (1, 2, 3)), 'false alarms', m[0][1] + m[0][2])
print('floor', floor, 'cuts', cuts); tell('practice', tune); tell('test', test)
pack = lambda rs: [[r['gear'], r['level'], round(score(r['map'], floor), 3)] for r in rs]
out = {'floor': floor, 'cuts': cuts, 'test': pack(test), 'practice': pack(tune)}
open('js/ai-results.js', 'w', encoding='utf8', newline='\n').write('// AI photo check results, made by eval/score.py. Thresholds were set on the\n// practice half only. Each row: gear, true damage level (0 to 3), AI score.\nconst AI_RESULTS = ' + json.dumps(out).replace('], [', '],\n [') + ';\n')
