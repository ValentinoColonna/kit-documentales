# Voz de locutor con ElevenLabs, generada sin entrar a la página. Gasta créditos de la cuenta de quien la usa.
# La clave va en un archivo .env de la carpeta del molde: ELEVENLABS_API_KEY=...
# Buscar voces:   python3 src/sonido/voz-elevenlabs.py buscar "documentary narrator"
# Generar la voz: python3 src/sonido/voz-elevenlabs.py generar <id de la voz>
# Lee src/guion.json, arma el texto con las pausas y deja public/sonido/voz-generada.mp3.
# Después: python3 src/sonido/voz-externa.py public/sonido/voz-generada.mp3
import json, os, sys, urllib.parse, urllib.request

def clave():
    for linea in open('.env'):
        if linea.startswith('ELEVENLABS_API_KEY='):
            return linea.split('=', 1)[1].strip()
    sys.exit('Falta ELEVENLABS_API_KEY en .env')

def pedir(url, datos=None):
    req = urllib.request.Request(url, data=json.dumps(datos).encode() if datos else None, headers={'xi-api-key': clave(), 'Content-Type': 'application/json'})
    return urllib.request.urlopen(req).read()

if sys.argv[1] == 'buscar':
    q = urllib.parse.quote(sys.argv[2] if len(sys.argv) > 2 else 'narrator')
    r = json.loads(pedir(f'https://api.elevenlabs.io/v1/shared-voices?page_size=10&language=es&search={q}'))
    for v in r.get('voices', []):
        print(v['voice_id'], '·', v['name'], '·', v.get('accent', ''), '·', v.get('description', '')[:80])
elif sys.argv[1] == 'generar':
    G = json.load(open('src/guion.json'))
    texto = ' '.join(f['texto'] + f' <break time="{f.get("pausa", 0.8):.1f}s" />' for f in G['frases'])
    audio = pedir(f'https://api.elevenlabs.io/v1/text-to-speech/{sys.argv[2]}', {'text': texto, 'model_id': 'eleven_multilingual_v2'})
    os.makedirs('public/sonido', exist_ok=True)
    open('public/sonido/voz-generada.mp3', 'wb').write(audio)
    print('Voz lista: public/sonido/voz-generada.mp3 (ElevenLabs)')
