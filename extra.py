# Builds the Idioms / Prepositions / GRE lists and merges their meanings into the dictionary.
# Usage: python3 -I extra.py <original assets/d> <en-defs package dir> <en-bn package dir> <WordNet dict dir>
# Run after data.py. Sources: npm @langle/en-defs and @langle/en-bn (Wiktionary, CC BY-SA 4.0), npm wordnet-db (WordNet).
import json, re, sys, glob, collections, unicodedata as U
from wordfreq import zipf_frequency

SRC, DEFS, BNP, WN = sys.argv[1:5]
KEYS = 'abcdefghijklmnopqrstuvwxyz_'

E = {}
for k in KEYS:
    t = open(f'{SRC}/{k}.js', encoding='utf-8').read()
    E.update(json.loads(t[len(f'L("{k}",'):-1]))
D, B = {}, {}
for f in sorted(glob.glob(DEFS + '/dict-*.json')):
    D.update(json.load(open(f, encoding='utf-8')))
for f in sorted(glob.glob(BNP + '/dict-*.json')):
    B.update(json.load(open(f, encoding='utf-8')))

def lines(name):
    return [l.strip() for l in open('lists-src/' + name, encoding='utf-8') if l.strip()]

PREPS_TOP = [l.split('|') for l in lines('appropriate_prepositions.txt')]
IDIOMS_TOP = [l.split('|') for l in lines('popular_idioms.txt')]
GRE_CORE = sorted({w for l in lines('gre_core.txt') for w in l.split()})

# ---- keep crude, slur and drug slang out of the generated lists ----
BAD_HEAD = re.compile(r"fuck|shit|cunt|nigg|bitch|\bdick|\bcock\b|piss|\barse|\bass\b|twat|wank|\btits?\b|whore|slut|"
                      r"\bfag|retard|bastard|bollock|\bprick\b|pussy|\bcrap|\bturd|\bfart|\bpoo\b|boob|jizz|\bcum\b|"
                      r"douche|\bscrew|bugger|\bsod\b|\bwtf\b|\bsex|\bporn|\bdildo|\bpenis|\bvagin|\banal\b|\bhorny\b")
BAD_DEF = re.compile(r"\b(vulgar\w*|offensive (term|slang|word)|derogatory|pejorative|slur|penis|vagina|vulva|anus|testicles?|"
                     r"scrotum|semen|ejaculat\w*|orgasm\w*|masturbat\w*|copulat\w*|sexual\w*|have sex|having sex|"
                     r"oral sex|fellatio|cunnilingus|prostitut\w*|genital\w*|breasts|buttocks|feces|faeces|excrement|"
                     r"defecat\w*|urinat\w*|porn\w*|pubic|suicide|kill (oneself|yourself|himself|herself)|"
                     r"cocaine|heroin|marijuana|cannabis|methamphetamine|recreational drugs?|illegal drugs?)\b", re.I)

SLURS = re.compile(r"\bjew (down|out|up)\b|\bas a jew\b|jew's eye|pope jewish|\bnegro|\brape\b|\braped\b|\bnazi\b|indian giver|"
                   r"\bgypsy\b|\bgyp\b|\bmidget|\bspastic|\bqueer\b|\bhomo\b|\bdyke|\bwop\b|^(coon|mulatto|octoroon|quadroon)$|kill oneself")

def clean(w):
    if BAD_HEAD.search(w) or SLURS.search(w):
        return False
    senses = [s[1] for s in D.get(w, [])] + [s[1] for s in E.get(w, ['', []])[1]]
    return not any(BAD_DEF.search(x) for x in senses)

PARTICLES = set('aback aboard about above across after against ahead along alongside amid among apart around aside at '
                'away back before behind below beneath beside between beyond by down for forth forward from in into '
                'of off on onto out over past round through to together toward towards under up upon with within without'.split())

def poses(w):
    return {s[0] for s in D[w]}

multi = [w for w in D if ' ' in w and clean(w)]
preps = set()
for w in D:
    if ' ' not in w and 'preposition' in poses(w) and clean(w):
        preps.add(w)
for w in multi:
    p, t = poses(w), w.split()
    if p & {'preposition', 'prepositional phrase'}:
        preps.add(w)
    elif 'verb' in p and len(t) <= 4 and any(x in PARTICLES for x in t[1:]) and len(t[0]) > 1 \
            and all(x in PARTICLES for x in t[1:]):
        preps.add(w)                                   # phrasal / prepositional verb
    elif 'adjective' in p and t[-1] in PARTICLES:
        preps.add(w)

# compound nouns are mostly not idioms, so only take the clearly figurative ones
FIGURATIVE = re.compile(r"^(\([^)]*\)\s*)?(An? (complete surprise|(very )?(easy|difficult|unwelcome|unexpected) )|A situation )", re.I)

def t_has_small(w):
    return bool(set(w.split()) & {'a', 'an', 'the', 'of', 'in', 'from', 'and', 'to', 'on', 'with', 'for', 'like', "one's", "someone's"})

idioms = set()
for w in multi:
    if w in preps:
        continue
    p = poses(w)
    if p & {'phrase', 'proverb', 'interjection', 'adverb', 'verb'}:
        idioms.add(w)
    elif 'adjective' in p and len(w.split()) >= 3:
        idioms.add(w)
    elif 'noun' in p and 'proper noun' not in p and any(
            FIGURATIVE.match(s[1]) or (t_has_small(w) and s[1].startswith(('Something ', 'Someone ')))
            for s in D[w] if s[0] == 'noun'):
        idioms.add(w)

# ---- GRE: advanced = real but uncommon single words, not inflections, names or specialist taxonomy ----
INFLECTION = re.compile(r"^(\([^)]*\)\s*)?(plural of|present participle|simple past|past participle|past tense|third-person|"
                        r"alternative (form|spelling|letter)|obsolete|archaic|misspelling|synonym of|initialism|"
                        r"abbreviation|clipping|comparative|superlative|eye dialect|nonstandard|dated form)", re.I)
# WordNet keeps capital letters (names) and a topic number for every sense
LOWER, TOPIC = set(), collections.defaultdict(set)
for part in ('noun', 'verb', 'adj', 'adv'):
    for l in open(f'{WN}/data.{part}', encoding='utf-8'):
        if l[0] == ' ':
            continue
        f = l.split(' | ')[0].split()
        for x in f[4:4 + 2 * int(f[3], 16):2]:
            x = re.sub(r'\(\w+\)$', '', x)
            if x.islower():
                LOWER.add(x)
                TOPIC[x].add(int(f[1]))
# keep adjectives, adverbs, verbs and abstract / person nouns; drop plants, animals, substances, places, objects
STUDY = {0, 1, 2, 4, 7, 9, 10, 11, 12, 16, 18, 19, 21, 22, 23, 24, 25, 26, 28, 44} | set(range(29, 44))
SPECIALIST = re.compile(r"\b(genus|genera|species|family [A-Z]|mineral|enzyme|trade name|an inhabitant|a native or|"
                        r"a member of (a|the)|chemical|disease|syndrome|surgical|anatomy|city|river|language spoken)\b")

def advanced(w):
    if not re.fullmatch(r'[a-z]{4,}', w) or w not in E or w not in LOWER or not E[w][1]:
        return False
    if not TOPIC[w] & STUDY or SPECIALIST.search(E[w][1][0][1]):
        return False
    real = [s for s in D.get(w, []) if s[0] != 'proper noun']
    if real and INFLECTION.match(real[0][1]):
        return False
    return 1.0 <= zipf_frequency(w, 'en') <= 3.9 and clean(w)

core = [w for w in GRE_CORE if w in E and E[w][1] or w in D]
missing = sorted(set(GRE_CORE) - set(core))
core_set = set(core)
adv = sorted(w for w in E if w not in core_set and advanced(w))

idioms |= {e for e, _ in IDIOMS_TOP if e in D or e in E}

# ---- merge meanings into the dictionary ----
CODE = {'noun': 'n', 'verb': 'v', 'adjective': 'a', 'adverb': 'r', 'phrase': 'ph', 'proverb': 'pv',
        'prepositional phrase': 'pp', 'preposition': 'p', 'interjection': 'i'}

def bangla(w):
    if w not in B:
        return ''
    out = [U.normalize('NFC', s[1].strip()) for s in B[w][0][:3] if s[1].strip()]
    return ', '.join(dict.fromkeys(out))

listed = preps | idioms | core_set | set(adv) | {e for e, _ in IDIOMS_TOP} | {p[0] for p in PREPS_TOP}
for w in sorted(listed):
    wiki = [[CODE.get(p, 'o'), d, '', []] for p, d, *_ in D.get(w, []) if p != 'proper noun' and not BAD_DEF.search(d)]
    if w not in E:
        if not wiki and not bangla(w):
            continue
        E[w] = ['', []]
    entry = E[w]
    if not entry[1]:
        entry[1] = wiki[:5]
    elif w in preps or w in idioms:
        have = {s[1].lower().rstrip('.') for s in entry[1]}
        extra = [s for s in wiki if s[0] in ('ph', 'pv', 'pp', 'p') and s[1].lower().rstrip('.') not in have]
        entry[1] = entry[1] + extra[:3]
    if not entry[0]:
        entry[0] = bangla(w)

# hand-written Bangla meanings and examples take priority on their own entries
for e, b, x in PREPS_TOP:
    ent = E.setdefault(e, ['', []])
    single = ' ' not in e
    if not single or not ent[0]:
        ent[0] = b
    if not any(s[2] == x for s in ent[1]):
        ent[1] = [['p' if single else 'ap', b, x, []]] + ent[1]
for e, b in IDIOMS_TOP:
    ent = E.setdefault(e, ['', []])
    ent[0] = b
    idioms.add(e)

def sortkey(w):
    return (re.sub(r'[^a-z0-9 ]', '', w.lower()), w)

J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
C = collections.defaultdict(dict)
for w in sorted(E):
    C[w[0] if 'a' <= w[0] <= 'z' else '_'][w] = E[w]
for k in KEYS:
    open(f'assets/d/{k}.js', 'w', encoding='utf-8').write(f'L("{k}",{J(C[k])})')

# Bangla -> English index: existing pairs first, then the new ones
t = open(f'{SRC}/bn.js', encoding='utf-8').read()
BN = json.loads(t[3:])
for w in sorted(listed):
    if w in E and E[w][0]:
        for s in E[w][0].split(', '):
            l = BN.setdefault(s, [])
            if w not in l:
                l.append(w)
open('assets/d/bn.js', 'w', encoding='utf-8').write('BN=' + J(BN))

idioms = {w for w in idioms if w in E}
preps = {w for w in preps if w in E}
LISTS = {'gre_core': core, 'gre_adv': adv,
         'preps_all': sorted(preps, key=sortkey), 'idioms_all': sorted(idioms, key=sortkey)}
open('assets/lists.js', 'w', encoding='utf-8').write(
    'const LISTS=' + J(LISTS) + ';\nconst IDIOMS=' + J(IDIOMS_TOP) + ';\nconst PREPS=' + J(PREPS_TOP) + ';\n')

union = set(core) | set(adv) | preps | idioms | {i[0] for i in IDIOMS_TOP} | {p[0] for p in PREPS_TOP}
print({k: len(v) for k, v in LISTS.items()}, 'popular idioms', len(IDIOMS_TOP), 'appropriate preps', len(PREPS_TOP))
print('unique entries across GRE + prepositions + idioms:', len(union))
print('with Bangla meaning:', sum(bool(E.get(w, [''])[0]) for w in union))
print('core words with no definition:', len(missing), missing[:40])
print('dictionary entries:', len(E))
