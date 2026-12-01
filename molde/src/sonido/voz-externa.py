# Usa una voz grabada o generada afuera (ElevenLabs, celular) en lugar de la de la Mac.
# Uso (desde la carpeta del molde, con el Python del editor que trae mlx-whisper):
#   python3 src/sonido/voz-externa.py <archivo de audio>
# 1) La pasa a public/sonido/voz.wav (48 kHz mono, sin silencio largo al principio, con 0,8 s de entrada).
# 2) Saca el momento de cada palabra con Whisper → src/palabras.json.
# 3) Encuentra dónde empieza y termina cada frase del guion comparando el texto oído con el escrito
#    → src/frases.json. Imprime frase por frase lo que oyó, para revisar que cierre.
# Necesita: ffmpeg y mlx-whisper (Mac con chip Apple: pip install mlx-whisper). En otra compu, pedile
# a Claude que lo cambie por faster-whisper.
import json, subprocess, sys, os
import mlx_whisper

src = sys.argv[1]
G = json.load(open('src/guion.json'))
n = len(G['frases'])
os.makedirs('public/sonido', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af',
                'silenceremove=start_periods=1:start_threshold=-50dB,adelay=800,apad=pad_dur=2.5',
                '-ar', '48000', '-ac', '1', 'public/sonido/voz.wav'], check=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'public/sonido/voz.wav'], capture_output=True, text=True).stdout)

r = mlx_whisper.transcribe('public/sonido/voz.wav', path_or_hf_repo='mlx-community/whisper-large-v3-turbo', language='es', word_timestamps=True)
W = [{'w': w['word'].strip(), 'a': round(w['start'], 3), 'b': round(w['end'], 3)} for s in r['segments'] for w in s['words']]
json.dump(W, open('src/palabras.json', 'w'), ensure_ascii=False)

# Alinear: cada palabra oída cae en la frase del guion que ocupa la misma posición en el texto.
import unicodedata, re
U = ['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciseis','diecisiete','dieciocho','diecinueve','veinte']
D = {3:'treinta',4:'cuarenta',5:'cincuenta',6:'sesenta',7:'setenta',8:'ochenta',9:'noventa'}
C = {1:'ciento',2:'doscientos',3:'trescientos',4:'cuatrocientos',5:'quinientos',6:'seiscientos',7:'setecientos',8:'ochocientos',9:'novecientos'}
def letras(k):
    if k <= 20: return U[k]
    if k < 30: return 'veinti' + U[k-20]
    if k < 100: return D[k//10] + ('' if k%10==0 else 'y' + U[k%10])
    if k == 100: return 'cien'
    if k < 1000: return C[k//100] + ('' if k%100==0 else letras(k%100))
    m = k//1000
    return ('mil' if m==1 else letras(m)+'mil') + ('' if k%1000==0 else letras(k%1000))
def norm(s):
    s = re.sub(r'\d+', lambda m: letras(int(m.group())), s)
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(ch for ch in s if ch.isalpha())
lim, acc = [], 0
for f in G['frases']:
    acc += len(norm(f['texto'])); lim.append(acc)
tot_o = sum(len(norm(w['w'])) for w in W) or 1
grupos = [[] for _ in range(n)]; pos = 0
for w in W:
    L = len(norm(w['w'])); mid = (pos + L / 2) / tot_o * acc; pos += L
    k = next(i for i, b in enumerate(lim) if mid <= b or i == n - 1)
    grupos[k].append(w)
frases = []
for f, g in zip(G['frases'], grupos):
    frases.append({'id': f['id'], 'texto': f['texto'], 'oido': ' '.join(x['w'] for x in g), 'desde': max(0.0, g[0]['a'] - 0.05), 'hasta': g[-1]['b']})
json.dump({'duracion': round(dur, 3), 'frases': frases}, open('src/frases.json', 'w'), ensure_ascii=False, indent=1)
for f in frases:
    print(f"{f['id']} {f['desde']:6.2f}–{f['hasta']:6.2f} | {f['texto']}  ⇢  {f['oido']}")
print('duración', round(dur, 2), 's ·', len(W), 'palabras')
