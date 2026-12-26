"""Voices for new lines, with the free Gemini key. Needs Python with numpy, and ffmpeg.

  python tools/voices.py              what has no voice yet
  python tools/voices.py make         voices for all of it: one request per character, cut into lines
  python tools/voices.py make octo    only this character
  python tools/voices.py cut          cut again what is in voice-work/, without a new request
  python tools/voices.py redo <id>    forget one voice, so that `make` does it again
  ... --extra lines.json out/         other lines ([{"who","text"}]) into another folder (used for the film)

A voice belongs to the words of its line, not to a number: lines and stages can be added or moved freely.
Changed words need a new voice. Voices and acting notes per character: voices.json.
A recording made elsewhere (ElevenLabs): save it as voice-work/<name>.wav (24 kHz, mono) with <name>.json, the list of
line ids in it, delete the old mp3s of those lines, and run `cut <name>`. VOICE_GAP=.57 when pauses inside lines are long.

Keys: GEMINI_API_KEY (and GEMINI_API_KEY_2) from the environment, or from the file named in VOICE_ENV, or .env here.
The free tier gives about 10 requests a day per key and model. TTS_MODEL picks another model."""
import base64, concurrent.futures, difflib, hashlib, io, json, os, re, subprocess, sys, urllib.error, urllib.request, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS, WORK = f'{ROOT}/public/js', f'{ROOT}/voice-work'
CFG = json.load(open(f'{ROOT}/tools/voices.json', encoding='utf8'))
MODEL = os.environ.get('TTS_MODEL', 'gemini-3.1-flash-tts-preview')
MOST = 14  # lines in one request; with many more the model stops half-way
RATE = 24000
GAP = float(os.environ.get('VOICE_GAP', .24))  # a shorter silence than this does not split; smaller when two lines stick together
STR = r"'((?:[^'\\]|\\.)*)'"
letters_only = lambda s: re.sub(r'[^\u0980-\u09ff]', '', s)
like = lambda a, b: difflib.SequenceMatcher(None, a, b, autojunk=False).ratio() if b else 0
line_id = lambda who, text: f'{who}-{hashlib.md5(text.encode()).hexdigest()[:6]}'

args = sys.argv[1:]
EXTRA = OUT = None
if '--extra' in args:
    i = args.index('--extra'); EXTRA, OUT = args[i + 1], args[i + 2]; args[i:i + 3] = []
OUT = OUT or f'{ROOT}/public/voice'


def lines():
    """Every spoken line: say(['who', 'words']), heroSays('words'), tell('words') and the letters"""
    if EXTRA: found = [(x['who'], x['text']) for x in json.load(open(EXTRA, encoding='utf8'))]
    else:
        found = []
        who = '|'.join(w for w in CFG['cast'])
        for f in ['main.js', 'stages.js', 'creatures.js', 'villains.js']:
            t = open(f'{JS}/{f}', encoding='utf8').read()
            m = [(x.start(), x[1], x[2]) for x in re.finditer(rf"\['({who})',\s*{STR}", t)]
            m += [(x.start(), 'hero', x[1]) for x in re.finditer(rf'heroSays\({STR}', t)]
            m += [(x.start(), 'lalu', y) for x in re.finditer(r'(?:Lalu|this)\.tell\(([^;]*)\);', t) for y in re.findall(STR, x[1])]
            found += [(w, s) for _, w, s in sorted(m)]
        t = open(f'{JS}/stages.js', encoding='utf8').read()
        a = t.index('LETTERS = [')
        found += [('letters', s) for s in re.findall(STR, t[a:t.index('];', a)])]
    return [{'id': line_id(w, s), 'who': w, 'text': s} for w, s in dict.fromkeys(found)]


def keys():
    env = dict(os.environ)
    p = os.environ.get('VOICE_ENV', f'{ROOT}/.env')
    if os.path.exists(p): env.update(l.strip().split('=', 1) for l in open(p, encoding='utf8') if '=' in l and l[0] != '#')
    return [env[k] for k in ('GEMINI_API_KEY', 'GEMINI_API_KEY_2') if env.get(k)]


def ask(model, body, wait=280):
    """Tries each key; None when all are out of quota"""
    for k in keys():
        q = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': k})
        try: return json.load(urllib.request.urlopen(q, timeout=wait))
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503): print(model, e.code, e.read()[:200].decode(errors='replace'))
        except OSError as e: print(model, str(e)[:100])


def record(job, rows):
    c = CFG['cast'][rows[0]['who']]
    words = '\n\n<long pause>\n\n'.join(r['text'].replace('"', '').replace('— ', '').lstrip('. ') for r in rows)  # a leading "..." makes the model stop
    r = ask(MODEL, {'contents': [{'parts': [{'text': f"{CFG['base']} {c['style']}\n\n{words}"}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': c['voice']}}}}})
    if not r: return print(f'{job}: no quota left for {MODEL} (new quota at 2 PM Bangladesh time)')
    a = (r.get('candidates') or [{}])[0]
    if 'content' not in a: return print(f"{job}: no audio, {a.get('finishReason')}. Try again, or change the style in voices.json")
    with wave.open(f'{WORK}/{job}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(base64.b64decode(a['content']['parts'][0]['inlineData']['data']))
    json.dump([r['id'] for r in rows], open(f'{WORK}/{job}.json', 'w'))
    return job


def as_wav(y):
    f = io.BytesIO()
    with wave.open(f, 'wb') as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(RATE); o.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
    return f.getvalue()


def cut(job, L, keep=()):
    """Finds the spoken pieces, has them written down blind, and matches them to the lines"""
    rows = [L[i] for i in json.load(open(f'{WORK}/{job}.json')) if i in L]
    if not rows: return []
    w = wave.open(f'{WORK}/{job}.wav'); x = np.frombuffer(w.readframes(RATE * 170), '<i2') / 32768
    h = RATE // 100
    db = np.array([20 * np.log10(np.sqrt((x[i:i + 3 * h] ** 2).mean()) + 1e-9) for i in range(0, len(x) - 3 * h, h)])
    top, low = np.percentile(db, 95), np.percentile(db, 4)
    on = np.r_[False, db > max(top - 34, low + (top - low) * .22), False]
    edge = np.flatnonzero(np.diff(on.astype(int))) / 100
    P = []
    for a, b in zip(edge[::2], edge[1::2] + .02):
        if P and a - P[-1][1] < GAP: P[-1][1] = b
        else: P.append([a, b])
    P = [p for p in P if p[1] - p[0] > .12]
    def clip(a, b):
        y = x[int(max(0, a - .06) * RATE):int((b + .16) * RATE)].copy(); g = RATE // 70
        y[:g] *= np.linspace(0, 1, g); y[-g:] *= np.linspace(1, 0, g)
        return y
    note, key = f'{WORK}/{job}.heard.json', [[round(float(v), 2) for v in p] for p in P]
    H = json.load(open(note, encoding='utf8')) if os.path.exists(note) else {}
    if H.get('key') != key:
        def hear(p):  # one clip per request: with more, the model spreads the words over the wrong clips
            parts = [{'inlineData': {'mimeType': 'audio/wav', 'data': base64.b64encode(as_wav(clip(*p))).decode()}},
                     {'text': 'Transcribe exactly as heard, in Bangla script, keeping dialect words. It may be one word or only laughter or breath. Do not correct anything. JSON: {"heard":text}'}]
            t = None
            for m in ['gemini-3.5-flash-lite', 'gemini-3-flash-preview', 'gemini-flash-latest']:
                try: t = json.loads(ask(m, {'contents': [{'parts': parts}], 'generationConfig': {'responseMimeType': 'application/json', 'temperature': 0}}, 60)['candidates'][0]['content']['parts'][0]['text'])['heard']
                except (TypeError, KeyError, ValueError): continue
                if letters_only(t) or not re.search('[a-z]{3}', t): break      # sometimes it answers in Latin letters
            return t
        with concurrent.futures.ThreadPoolExecutor(5) as pool: got = list(pool.map(hear, P))
        if None in got: print(f'{job}: could not be checked now, run `cut` later'); return []
        H = {'key': key, 'heard': got}
        json.dump(H, open(note, 'w', encoding='utf8'), ensure_ascii=False)
    heard = [letters_only(t) for t in H['heard']]
    N, M, T = len(rows), len(P), [letters_only(r['text']) for r in rows]
    D = np.full((N + 1, M + 1), 1e9); D[0, 0] = 0; B = {}
    for m in range(M + 1):
        for n in range(N + 1):
            if m and (c := D[n, m - 1] + .45 + len(heard[m - 1]) * .02) < D[n, m]: D[n, m] = c; B[n, m] = (n, m - 1, 0)
            if n and (c := D[n - 1, m] + 1.3) < D[n, m]: D[n, m] = c; B[n, m] = (n - 1, m, 0)
            for k in range(max(0, m - 9), m) if n else []:
                if (c := D[n - 1, k] + 1 - like(T[n - 1], ''.join(heard[k:m]))) < D[n, m]: D[n, m] = c; B[n, m] = (n - 1, k, 1)
    n, m, res = N, M, []
    while n or m:
        n0, k, used = B[n, m]
        if used:
            q = like(T[n0], ''.join(heard[k:m]))
            y = clip(P[k][0], P[m - 1][1])
            e = np.sort(y ** 2)[-len(y) // 2:].mean() ** .5           # the same loudness for everyone
            y = np.tanh(y * (.17 / (e + 1e-9)))
            if rows[n0]['id'] in keep: n, m = n0, k; continue
            if q > .55:
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '-', '-b:a', '56k', f"{OUT}/{rows[n0]['id']}.mp3"], input=as_wav(y), check=True)
                res.append(rows[n0]['id'])
            if q < .88: print(f"{'listen' if q > .55 else 'NOT USED'}: {rows[n0]['id']} {q:.2f}  {rows[n0]['text']}  <<  {' / '.join(H['heard'][k:m])}")
        n, m = n0, k
    return res


def main():
    sys.stdout.reconfigure(encoding='utf8')
    os.makedirs(OUT, exist_ok=True); os.makedirs(WORK, exist_ok=True)
    L = {l['id']: l for l in lines()}
    have = lambda i: os.path.exists(f'{OUT}/{i}.mp3')
    what = args[0] if args else 'list'
    if what == 'redo':
        for i in args[1:]: os.path.exists(f'{OUT}/{i}.mp3') and os.remove(f'{OUT}/{i}.mp3')
        skip = json.load(open(f'{WORK}/redo.json')) if os.path.exists(f'{WORK}/redo.json') else []
        json.dump(skip + args[1:], open(f'{WORK}/redo.json', 'w'))
    if what == 'make':
        jobs = []
        for who in CFG['cast']:
            if CFG['cast'][who].get('own') and who not in args[1:]: continue  # recorded by the owner: ask for the new lines
            rows = [l for l in L.values() if l['who'] == who and not have(l['id']) and (len(args) < 2 or who in args[1:])]
            for k in range(0, len(rows), MOST): jobs.append((line_id(who, ''.join(r['id'] for r in rows[k:k + MOST])), rows[k:k + MOST]))
        with concurrent.futures.ThreadPoolExecutor(3) as pool:
            for job in pool.map(lambda j: record(*j), jobs):
                if job: cut(job, L)
    if what == 'cut':
        only = args[1:] or [f[:-4] for f in os.listdir(WORK) if f.endswith('.wav')]
        old = set(json.load(open(f'{WORK}/redo.json'))) if os.path.exists(f'{WORK}/redo.json') else set()
        with concurrent.futures.ThreadPoolExecutor(4) as pool: list(pool.map(lambda j: cut(j, L, {i for i in L if have(i) or i in old}), only))
    left = [l for l in L.values() if not have(l['id'])]
    if not EXTRA:
        rows = ''.join(f"  {json.dumps(l['text'], ensure_ascii=False)}: '{l['id']}',\n" for l in L.values() if have(l['id']))
        open(f'{JS}/voice-list.js', 'w', encoding='utf8', newline='\n').write('// Made by tools/voices.py: which file in voice/ says which line. Do not edit.\nconst VOICE = {\n' + rows + '};\n')
        lost = [f for f in os.listdir(OUT) if f[:-4] not in L]
        if lost: print('No line uses these any more, they can be deleted:', *lost)
    print(f'{len(L) - len(left)} of {len(L)} lines have a voice.')
    for l in left: print('  missing', l['id'], l['text'])


main()
