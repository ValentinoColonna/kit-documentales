# Voz gratis, sin cuenta: voces de Microsoft (edge-tts), en español neutro latino por defecto.
# Uso (desde la carpeta del molde): python3 src/sonido/voz-gratis.py [voz]
#   voz: es-US-AlonsoNeural (por defecto, neutro latino), es-US-PalomaNeural, es-MX-JorgeNeural, es-AR-TomasNeural, es-ES-AlvaroNeural, en-US-…
# Lee src/guion.json, genera cada frase, pone la pausa de cada una y deja public/sonido/voz-generada.mp3.
# Después: python3 src/sonido/voz-externa.py public/sonido/voz-generada.mp3
# Necesita: pip install edge-tts, y FFmpeg.
import json, os, subprocess, sys, tempfile

voz = sys.argv[1] if len(sys.argv) > 1 else 'es-US-AlonsoNeural'
G = json.load(open('src/guion.json'))
os.makedirs('public/sonido', exist_ok=True)
tmp = tempfile.mkdtemp()
lista = []
for i, f in enumerate(G['frases']):
    mp3 = os.path.join(tmp, f'{i:03d}.mp3')
    crudo = os.path.join(tmp, f'{i:03d}-crudo.mp3')
    subprocess.run(['edge-tts', '--voice', voz, '--rate=-8%', '--text', f['texto'], '--write-media', crudo], check=True)
    # cada clip de Microsoft trae silencio de más al principio y al final: se recorta
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', crudo, '-af',
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                    '-ar', '24000', '-ac', '1', mp3], check=True)
    sil = os.path.join(tmp, f'{i:03d}-pausa.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', str(f.get('pausa', 0.8)), sil], check=True)
    lista += [mp3, sil]
with open(os.path.join(tmp, 'lista.txt'), 'w') as l:
    l.writelines(f"file '{p}'\n" for p in lista)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(tmp, 'lista.txt'), '-ar', '48000', 'public/sonido/voz-generada.mp3'], check=True)
print(f'Voz lista: public/sonido/voz-generada.mp3 (Microsoft, {voz})')
