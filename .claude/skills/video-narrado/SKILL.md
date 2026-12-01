---
name: video-narrado
description: Arma un video narrado que se vea profesional (documental, historia de un negocio, lanzamiento de un producto, video explicativo) escrito como código con Remotion, a partir del molde de esta carpeta. Usala cuando te pidan «un video», «un documental» o «un video explicativo» con voz.
---

# Video narrado hecho con código

El molde está en `molde/` (al lado de esta skill o en la carpeta del proyecto). Es un documental completo de ejemplo: una mesa de madera, una sola cámara que viaja, fotos que caen, textos a máquina, círculos y sellos rojos, música y efectos hechos por código.

## Cómo trabajar

Siempre en paradas. En cada una frená y esperá el OK de la persona.

1. **Estilo.**
   - Si la persona te pasa videos que le gustan, estudialos cuadro por cuadro: cámara, luz, tipografía, qué se ve en cada frase, sonido. Escribí la receta en diez líneas y mostrásela.
   - Si no te pasa nada, usá el estilo del molde.
2. **Guion.**
   - Entre 20 y 25 frases cortas, de 5 a 12 palabras, que arranquen con una fecha o una acción.
   - Cada dato con su fuente.
   - Un momento de tensión que se resuelve.
   - Cerrá con una frase que se pueda escribir grande al final.
3. **Material y voz.**
   - La lista de imágenes, solo de dominio público o con licencia libre, con autor y licencia. No bajes nada sin el OK.
   - La voz, según lo que eligió la persona: ElevenLabs con su clave (`src/sonido/voz-elevenlabs.py`), la gratis de Microsoft (`src/sonido/voz-gratis.py`) o la suya. Decí de dónde sacaste el audio.
4. **Armado.**
   - Con la voz en la carpeta: `src/sonido/voz-externa.py` (momento de cada palabra), `node src/eventos.mjs`, la tabla de golpes (frase, lo único que se ve, efecto y en qué palabra) y recién después el video.
   - Reglas:
     - una sola cosa iluminada por vez;
     - cada efecto cae en la palabra que lo nombra;
     - nada aparece dos veces;
     - letra que se lee en un celular.
5. **Revisión antes de mostrar.**
   - Sacá un cuadro del medio de cada movimiento de cámara y de cada momento fuerte, y revisalos.
   - Medí el audio: −14 LUFS, pico −1 dB.
   - Decí qué no pudiste ver ni escuchar.
6. **Retoque de cine** (cuando ya gusta): aplicá la lista de `pedidos/2-retoque-de-cine.txt`.

## Sonido

`node src/sonido/generar-sonido.mjs` hace la música y los efectos con los momentos de `src/eventos.json`, y `bash src/sonido/mezclar.sh` los mezcla con la voz. Para otro clima, cambiá los acordes y el nivel por tramo.

## Créditos

Al final del video: autor y licencia de cada imagen y de dónde salió la voz.
