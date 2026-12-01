# Tu video narrado hecho por Claude, sin editar · un kit de Valentino IA

Esto es lo que usé en el video: un molde de documental, los pedidos para Claude, la tabla de golpes y el paso a paso (`PASO-A-PASO.md`, empezá por ahí).

## Qué necesitás

- **Claude Code** (la app de escritorio o la terminal), con un plan de Claude.
- **Node** (gratis): https://nodejs.org
- **Una voz.** La tuya, grabada con el celular, o una de un generador de voces. Yo usé ElevenLabs, con la voz «Ciro».
- Unos 2 GB libres en el disco.

## Los pasos

1. Creá una carpeta nueva y copiá adentro todo esto.
2. Abrí Claude Code en esa carpeta y escribile «hola». Te pregunta de qué es tu video, qué formato y qué voz, e instala solo lo que falta.
3. Contestale. Si preferís pegar pedidos armados, están en `pedidos/`.
4. **Parada 1:** te muestra el guion con las fuentes. Leelo. Si algo no te cierra, decíselo.
5. **Parada 2:** te muestra la lista de fotos. Dale el OK para bajarlas. Copiá el texto que te deja para la voz, generala (o grabala vos leyendo despacio, con un silencio entre frase y frase) y guardá el archivo en la carpeta.
6. **Parada 3:** decile «ya está la voz, se llama tal». Arma la tabla de golpes y el documental. El video sale en `salida/`.
7. **Retoque de cine:** cuando ya te guste, pegale `pedidos/2-retoque-de-cine.txt`.
8. **Corregí hablando.** Mirá el video y decile qué no te gusta, con el minuto y el segundo: «en el 0:42 el sello tapa la foto», «va muy rápido al principio», «quiero más suspenso antes del final».

## Qué hay en la carpeta

| Qué | Para qué |
|---|---|
| `PASO-A-PASO.md` | Cómo lo hice, paso por paso, con lo que pasó en cada uno |
| `CLAUDE.md` y `.claude/skills/video-narrado/` | El kit: con esto Claude te da la bienvenida, te pregunta qué video querés y sabe todo el proceso |
| `pedidos/` | Los pedidos para pegar: preparar, el video, el retoque de cine y copiar un estilo |
| `TABLA-DE-GOLPES.md` | La regla de oro: para cada frase, una sola cosa que se ve |
| `molde/src/Documental.tsx` | El documental de ejemplo, escrito como código: la mesa, la cámara, las fotos, los círculos, los sellos |
| `molde/src/guion.json` | Las frases del ejemplo |
| `molde/src/sonido/` | Cómo se saca el momento de cada palabra de la voz, la música y los efectos (hechos por código) y la mezcla |
| `molde/public/fotos/` | Las fotos del ejemplo, todas de dominio público o con licencia libre, con sus créditos en `CREDITOS.md` |

## Cómo funciona por dentro (por si te da curiosidad)

Claude no «genera» el video como una imagen. Lo escribe como código, con un programa gratuito que se llama Remotion, y el código se convierte en un MP4. Por eso las fechas y los textos salen exactos, y por eso se corrige hablando: Claude cambia una línea y vuelve a armarlo.

El orden, desde la carpeta `molde/`:
1. `src/sonido/voz-externa.py <tu voz>` saca el momento de cada palabra.
2. `node src/eventos.mjs` calcula cuándo cae cada cosa.
3. `node src/sonido/generar-sonido.mjs` hace la música y los efectos; `bash src/sonido/mezclar.sh` los mezcla con la voz.
4. `node src/codigo.mjs` y `npm run render` arman el video.

## La letra chica

- **No sale de un solo mensaje.** Son tres paradas y alguna corrección. El mío salió en dos horas y media, contando que la voz la cambié dos veces.
- **Fotos:** solo de dominio público o con licencia libre, y con créditos. Las de personas famosas casi siempre tienen dueño. Las de la NASA son todas de dominio público.
- **Revisá las fechas.** Claude te da la fuente de cada dato; abrí las que te importen.
- **Armar el video tarda.** En mi Mac de 8 GB, un minuto y medio tarda unos doce minutos en salir.
- **Remotion** es gratis para personas y equipos chicos. Si lo usás en una empresa grande, mirá su licencia.
- **Whisper:** el molde usa la versión para Mac con chip Apple. En otra computadora, Claude lo cambia en el paso 2.

---

Un kit de **Valentino IA**. Para más kits como este, seguilo en Instagram (**@valen_tinoia**) y en YouTube.

**Licencia:** el código y los textos del kit, MIT. Las fotos del ejemplo conservan su licencia original (ver `molde/public/fotos/CREDITOS.md`).
