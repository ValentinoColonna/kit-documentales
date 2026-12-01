# Voz de prueba: una frase por vez con la voz de la Mac, pausas fijas entre frases.
# Uso (desde la carpeta del molde): python3 src/sonido/voz.py
# Escribe public/sonido/voz.wav (48 kHz mono) y src/frases.json con el comienzo y el final de cada frase.
import json, subprocess, os, tempfile, wave, struct
G = json.load(open('src/guion.json'))
OUT = 'public/sonido'; os.makedirs(OUT, exist_ok=True)
SR = 48000
tmp = tempfile.mkdtemp()
pcm = bytearray(); t = 0.8  # arranca con 0,8 s de silencio
pcm += b'\x00\x00' * int(SR * t)
info = []
for f in G['frases']:
    aiff = os.path.join(tmp, f['id'] + '.aiff'); wav = os.path.join(tmp, f['id'] + '.wav')
    subprocess.run(['say', '-v', G['voz'], '-r', str(G['velocidad']), '-o', aiff, f['texto']], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', aiff, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', '-ar', str(SR), '-ac', '1', '-sample_fmt', 's16', wav], check=True)
    with wave.open(wav) as w: data = w.readframes(w.getnframes())
    dur = len(data) / 2 / SR
    info.append({'id': f['id'], 'texto': f['texto'], 'desde': round(t, 3), 'hasta': round(t + dur, 3)})
    pcm += data; t += dur
    pcm += b'\x00\x00' * int(SR * f['pausa']); t += f['pausa']
with wave.open(os.path.join(OUT, 'voz.wav'), 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(pcm))
json.dump({'duracion': round(t, 3), 'frases': info}, open('src/frases.json', 'w'), ensure_ascii=False, indent=1)
print('duración', round(t, 2), 's')
