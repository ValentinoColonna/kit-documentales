#!/bin/bash
# Mezcla voz + música + efectos → public/sonido/mezcla.wav, a −14 LUFS con pico −1 dB. Uso (desde la carpeta del molde): bash src/sonido/mezclar.sh
cd public/sonido
ffmpeg -v error -y -i voz.wav -i musica.wav -i efectos.wav -filter_complex "[0:a]aformat=channel_layouts=stereo,asplit=2[va][vb];[1:a]volume=0.55[m];[2:a]volume=0.45[f];[m][va]sidechaincompress=threshold=0.035:ratio=4:attack=30:release=500[md];[vb][md][f]amix=inputs=3:normalize=0[o]" -map "[o]" -ar 48000 pre.wav
# subir el volumen general con un limitador suave, después normalizar en dos pasadas
ffmpeg -v error -y -i pre.wav -af "volume=4dB,alimiter=limit=0.85:attack=5:release=80:level=false" pre2.wav
M=$(ffmpeg -i pre2.wav -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
v() { echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i pre2.wav -af "loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true" -ar 48000 mezcla.wav
rm -f pre.wav pre2.wav
ffmpeg -i mezcla.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
