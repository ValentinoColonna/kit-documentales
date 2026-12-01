// Música y efectos del documental, hechos por código (síntesis: osciladores, ruido filtrado). Nada se descarga.
// Los momentos salen de src/eventos.json (la voz manda los tiempos).
// Uso (desde la carpeta del molde): node src/sonido/generar-sonido.mjs  → public/sonido/musica.wav y efectos.wav
import fs from 'node:fs';
import path from 'node:path';

const E = JSON.parse(fs.readFileSync('src/eventos.json', 'utf8'));
const SR = 48000;
const DUR = E.duracion + 0.5;
const OUT = path.resolve('public/sonido');
fs.mkdirSync(OUT, {recursive: true});
const N = Math.ceil(DUR * SR);

let seed = 1950;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const noise = () => rnd() * 2 - 1;
const stereo = () => [new Float32Array(N), new Float32Array(N)];
const add = (dst, src, at, g = 1, pan = 0) => {
  const s0 = Math.round(at * SR);
  const a = ((pan + 1) / 2) * (Math.PI / 2);
  for (let i = 0; i < src.length; i++) {
    const j = s0 + i;
    if (j < 0 || j >= N) continue;
    dst[0][j] += src[i] * g * Math.cos(a);
    dst[1][j] += src[i] * g * Math.sin(a);
  }
};
const lp = (x, fc) => {
  const a = Math.exp((-2 * Math.PI * fc) / SR);
  const y = new Float32Array(x.length);
  let s = 0;
  for (let i = 0; i < x.length; i++) y[i] = s = (1 - a) * x[i] + a * s;
  return y;
};
const hp = (x, fc) => {
  const l = lp(x, fc);
  return x.map((v, i) => v - l[i]);
};
const bp = (x, lo, hi) => lp(hp(x, lo), hi);
const env = (n, at, rel) => Float32Array.from({length: n}, (_, i) => {
  const t = i / SR;
  return Math.min(1, t / at) * Math.exp(-Math.max(0, t - at) / rel);
});
const mul = (x, e) => x.map((v, i) => v * e[i]);
const ruido = (sec) => Float32Array.from({length: Math.ceil(sec * SR)}, noise);
// eco simple para dar sala a los golpes
const sala = (x, mezcla = 0.35) => {
  const y = new Float32Array(x.length + SR * 2);
  y.set(x);
  for (const [d, g] of [[0.031, 0.5], [0.047, 0.42], [0.071, 0.35], [0.113, 0.28], [0.173, 0.2], [0.29, 0.13]]) {
    const k = Math.round(d * SR);
    for (let i = 0; i < y.length - k; i++) y[i + k] += y[i] * g * mezcla;
  }
  return lp(y, 5000);
};

// ---------- piezas ----------
const golpeGrave = (f0 = 52, sec = 2.4) => {
  const n = Math.ceil(sec * SR);
  const y = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = f0 * (1 + 1.8 * Math.exp(-t / 0.05));
    ph += (2 * Math.PI * f) / SR;
    y[i] = Math.sin(ph) * Math.exp(-t / 0.9);
  }
  const ataque = mul(lp(ruido(0.08), 900), env(Math.ceil(0.08 * SR), 0.002, 0.02));
  for (let i = 0; i < ataque.length; i++) y[i] += ataque[i] * 0.6;
  return sala(y, 0.5);
};
const papel = () => {
  const r = mul(bp(ruido(0.25), 600, 3500), env(Math.ceil(0.25 * SR), 0.004, 0.05));
  const g = Float32Array.from({length: Math.ceil(0.12 * SR)}, (_, i) => Math.sin((2 * Math.PI * 95 * i) / SR) * Math.exp(-i / SR / 0.035));
  for (let i = 0; i < g.length; i++) r[i] += g[i] * 0.7;
  return sala(r, 0.25);
};
const tecla = () => {
  const n = Math.ceil(0.05 * SR);
  const x = mul(hp(ruido(0.05), 1400 + rnd() * 900), env(n, 0.0005, 0.004 + rnd() * 0.004));
  const f = 300 + rnd() * 180;
  const cuerpo = Float32Array.from({length: n}, (_, i) => Math.sin((2 * Math.PI * f * i) / SR) * Math.exp(-i / SR / 0.012));
  return x.map((v, i) => v * 0.8 + cuerpo[i] * 0.35);
};
const birome = (sec) => {
  const x = bp(ruido(sec), 1800, 5200);
  return Float32Array.from(x, (v, i) => {
    const t = i / SR;
    const ritmo = 0.55 + 0.45 * Math.abs(Math.sin(t * 2 * Math.PI * 9 + Math.sin(t * 23)));
    return v * ritmo * Math.min(1, t / 0.02) * Math.min(1, (sec - t) / 0.05);
  });
};
const sello = () => {
  const g = golpeGrave(70, 0.6);
  const c = mul(bp(ruido(0.1), 300, 4000), env(Math.ceil(0.1 * SR), 0.001, 0.018));
  for (let i = 0; i < c.length; i++) g[i] += c[i] * 1.2;
  return g;
};
const soplido = (sec, f1 = 300, f2 = 2500) => {
  const n = Math.ceil(sec * SR);
  const x = ruido(sec);
  const y = new Float32Array(n);
  let s = 0;
  for (let i = 0; i < n; i++) {
    const p = i / n;
    const fc = f1 + (f2 - f1) * Math.sin(Math.PI * p);
    const a = Math.exp((-2 * Math.PI * fc) / SR);
    s = (1 - a) * x[i] + a * s;
    y[i] = s * Math.sin(Math.PI * p) ** 2;
  }
  return y;
};
const campanita = () => Float32Array.from({length: Math.ceil(0.9 * SR)}, (_, i) => {
  const t = i / SR;
  return (Math.sin(2 * Math.PI * 2093 * t) + 0.5 * Math.sin(2 * Math.PI * 3136 * t) + 0.25 * Math.sin(2 * Math.PI * 5274 * t)) * Math.exp(-t / 0.28) * Math.min(1, t / 0.002);
});
const tic = (f = 1900) => Float32Array.from({length: Math.ceil(0.04 * SR)}, (_, i) => Math.sin((2 * Math.PI * f * i) / SR) * Math.exp(-i / SR / 0.008));

// ---------- música: cuerdas en menor, golpes de tráiler, reloj, piano; invierno casi mudo; subida a la revelación ----------
const musica = stereo();
{
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // acordes (notas MIDI) por tramo: re menor, si bemol, sol menor, la
  const Dm = [38, 50, 53, 57, 62], Bb = [34, 46, 50, 53, 58], Gm = [31, 43, 50, 55, 58], A = [33, 45, 49, 52, 57], Fm = [41, 53, 56, 60];
  const tramos = [
    [0, E.y1955, [Dm, Bb]],
    [E.y1955, E.y1958, [Gm, Dm]],
    [E.y1958, E.y1973, [Bb, A, Dm, A]],
    [E.y1973, E.invierno + 1.5, [Gm, A]],
    [E.y1997, E.y2016, [Dm, Bb, Gm, A]],
    [E.y2016, E.hoy, [Dm, Bb, Fm, A]],
    [E.hoy, E.revelacion, [Dm]],
    [E.revelacion, E.final, [Bb, A]],
  ];
  const nivel = (t) => {
    const pts = [[0, 0], [1.0, 0.45], [E.y1955, 0.55], [E.y1958, 0.7], [E.y1973, 0.75], [E.invierno + 1.5, 0.05], [E.y1997 - 0.2, 0.05], [E.y1997 + 0.6, 0.85], [E.hoy - 0.4, 1.0], [E.hoy + 0.9, 0.3], [E.revelacion, 0.4], [E.final, 1.0], [E.final + 0.3, 0.0]];
    for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      return va + ((vb - va) * (t - a)) / Math.max(0.001, b - a);
    }
    return 0;
  };
  // cuerdas: siete sierras desafinadas por nota, ataque lento, filtro que abre con la tensión
  const VOCES = 7;
  const fases = new Float64Array(16 * VOCES * 2);
  const filt = [0, 0, 0, 0];
  for (const [a, b, acordes] of tramos) {
    const largo = (b - a) / acordes.length;
    acordes.forEach((ac, k) => {
      const t0 = a + k * largo, t1 = t0 + largo;
      const i0 = Math.round(t0 * SR), i1 = Math.min(N, Math.round((t1 + 0.6) * SR));
      for (let i = i0; i < i1; i++) {
        const t = i / SR;
        const g = nivel(t);
        if (g < 0.003) continue;
        const env1 = Math.min(1, (t - t0) / 0.9) * Math.min(1, Math.max(0, (t1 + 0.6 - t) / 0.6));
        for (let c = 0; c < 2; c++) {
          let v = 0;
          ac.forEach((m, n) => {
            const f = hz(m);
            for (let vv = 0; vv < VOCES; vv++) {
              const idx = (n * VOCES + vv) * 2 + c;
              const det = 1 + (vv - 3) * 0.0028 + (c ? 0.0011 : -0.0011);
              fases[idx] += (f * det) / SR;
              v += ((fases[idx] % 1) * 2 - 1) / VOCES;
            }
          });
          const fc = 350 + 1500 * g;
          const al = Math.exp((-2 * Math.PI * fc) / SR);
          filt[c] = (1 - al) * v + al * filt[c];
          filt[c + 2] = (1 - al) * filt[c] + al * filt[c + 2];
          musica[c][i] += filt[c + 2] * g * env1 * 0.16;
        }
      }
    });
  }
  // golpe de tráiler: sierras graves que se abren y se cierran
  const braam = (sec = 3.2) => {
    const n = Math.ceil(sec * SR);
    const y = new Float32Array(n);
    let s1 = 0, s2 = 0;
    const ph = [0, 0, 0, 0];
    const fs_ = [hz(26), hz(26) * 1.004, hz(38), hz(45)];
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let v = 0;
      fs_.forEach((f, k) => { ph[k] += f / SR; v += ((ph[k] % 1) * 2 - 1) * (k < 2 ? 0.5 : 0.3); });
      const fc = 120 + 1600 * Math.exp(-t / 0.35) * Math.min(1, t / 0.04);
      const al = Math.exp((-2 * Math.PI * fc) / SR);
      s1 = (1 - al) * v + al * s1; s2 = (1 - al) * s1 + al * s2;
      y[i] = s2 * Math.min(1, t / 0.02) * Math.exp(-t / 1.3);
    }
    return sala(y, 0.6);
  };
  const subGrave = (sec = 2.2) => Float32Array.from({length: Math.ceil(sec * SR)}, (_, i) => {
    const t = i / SR;
    return Math.sin(2 * Math.PI * 38 * t) * Math.min(1, t / 0.03) * Math.exp(-t / 0.8);
  });
  for (const [t, g] of [[E.y1950, 0.9], [E.y1958, 0.7], [E.y1973, 0.8], [E.y1997, 1.0], [E.y2016, 0.9], [E.final, 1.3]]) {
    add(musica, braam(), t, g);
    add(musica, subGrave(), t, g * 0.55);
  }
  // reloj que marca el suspenso, de 1955 al informe de 1973
  const tick = (f) => Float32Array.from({length: Math.ceil(0.03 * SR)}, (_, i) => Math.sin((2 * Math.PI * f * i) / SR) * Math.exp(-i / SR / 0.004));
  for (let t = E.y1955 + 0.5, k = 0; t < E.selloFracaso; t += 0.5, k++) add(musica, tick(k % 2 ? 2600 : 3100), t, 0.12, k % 2 ? 0.4 : -0.4);
  // piano: re menor arpegiado, lento, al principio y en «hoy»
  const piano = (m, sec = 3) => {
    const f = hz(m), n = Math.ceil(sec * SR);
    return Float32Array.from({length: n}, (_, i) => {
      const t = i / SR;
      return (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t / 0.4) + 0.15 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t / 0.2)) * Math.min(1, t / 0.004) * Math.exp(-t / 1.1);
    });
  };
  const arpegio = [62, 65, 69, 74, 69, 65];
  for (let t = 1.0, k = 0; t < E.y1955 - 0.5; t += 0.75, k++) add(musica, sala(piano(arpegio[k % 6]), 0.5), t, 0.17, ((k % 3) - 1) * 0.3);
  for (let t = E.hoy + 0.2, k = 0; t < E.revelacion - 0.3; t += 0.75, k++) add(musica, sala(piano(arpegio[k % 6] + 12 * (k % 2)), 0.6), t, 0.15, ((k % 3) - 1) * 0.3);
  // viento del invierno y una nota fría arriba
  const vi = E.invierno, vf = E.y1997 + 0.3;
  const viento = soplido(vf - vi, 250, 900);
  add(musica, viento, vi, 0.55, -0.3);
  add(musica, viento.slice().reverse(), vi, 0.45, 0.3);
  const fria = Float32Array.from({length: Math.ceil((vf - vi) * SR)}, (_, i) => {
    const t = i / SR;
    return Math.sin(2 * Math.PI * 1174.7 * t) * 0.05 * Math.sin((Math.PI * t) / (vf - vi)) * (0.7 + 0.3 * Math.sin(t * 3));
  });
  add(musica, fria, vi, 1);
  // latido desde 1958; más rápido desde 1997
  const latido = golpeGrave(48, 0.5);
  for (let t = E.y1958; t < E.invierno + 1; t += 60 / 62) { add(musica, latido, t, 0.3); add(musica, latido, t + 0.22, 0.18); }
  for (let t = E.y1997 + 0.2; t < E.hoy - 0.2; t += 60 / 84) { add(musica, latido, t, 0.4); add(musica, latido, t + 0.2, 0.24); }
  // cuerdas graves en corcheas: la tensión de 1997 a 2016
  const cuerda = (f, sec) => {
    const n = Math.ceil(sec * SR);
    let ph = 0;
    return lp(Float32Array.from({length: n}, (_, i) => { ph += f / SR; return ((ph % 1) * 2 - 1) * Math.min(1, i / SR / 0.01) * Math.exp(-i / SR / 0.22); }), 1100);
  };
  const paso = 60 / 168;
  let k = 0;
  for (let t = E.y1997 + 0.2; t < E.hoy - 0.4; t += paso, k++) {
    const m = t > E.y2016 ? [38, 38, 41, 38, 43, 38, 41, 45][k % 8] : [38, 38, 41, 38][k % 4];
    add(musica, cuerda(hz(m), 0.4), t, 0.26, k % 2 ? 0.25 : -0.25);
    add(musica, cuerda(hz(m + 12), 0.3), t, 0.1, k % 2 ? -0.25 : 0.25);
  }
  // subida antes de la revelación
  const sub = E.final - E.revelacion;
  const subida = Float32Array.from({length: Math.ceil(sub * SR)}, (_, i) => {
    const t = i / SR, p = t / sub;
    return (Math.sin(2 * Math.PI * (110 + 330 * p * p) * t) * 0.3 + noise() * 0.25) * p ** 2.2;
  });
  add(musica, lp(subida, 3000), E.revelacion, 0.55);
  add(musica, golpeGrave(40, 4.5), E.final, 1.0);
}

// ---------- efectos ----------
const fx = stereo();
for (const [t, pan] of [[E.turing, -0.3], [E.pregunta, 0.3], [E.eniac, 0], [E.dartmouth, 0], [E.marina, -0.2], [E.cita, 0.25], [E.informe, 0.1], [E.deepBlue, -0.3], [E.kasparov, 0], [E.tablero, 0.3], [E.lee, -0.2]]) add(fx, papel(), t, 0.9, pan);
for (const t of [E.y1950, E.y1955, E.y1958, E.y1973, E.y1997, E.y2016, E.hoy]) add(fx, golpeGrave(46, 2.6), t, 0.85);
const escribir = (t0, t1, n, g) => {
  for (let i = 0; i < n; i++) add(fx, tecla(), t0 + ((t1 - t0) * i) / n + (rnd() - 0.5) * 0.02, g * (0.75 + rnd() * 0.5), (rnd() - 0.5) * 0.4);
};
escribir(E.pregunta, E.preguntaFin - 0.6, 28, 0.25);
escribir(E.cita, E.citaFin - 0.7, 95, 0.16);
escribir(E.hoy + 0.4, E.chatFin, 28, 0.11);
add(fx, sala(campanita(), 0.3), E.preguntaFin - 0.5, 0.18, 0.4);
add(fx, sala(campanita(), 0.3), E.citaFin - 0.6, 0.16, 0.4);
// la lámpara que se enciende al empezar
add(fx, tic(700), 0.12, 0.35); add(fx, tic(650), 0.3, 0.3);
add(fx, birome(0.55), E.circuloPensar + 0.15, 0.5);
add(fx, birome(0.7), E.circuloIA, 0.5);
add(fx, birome(0.5), E.subrayaExiste, 0.45);
add(fx, birome(0.35), E.tacha + 0.1, 0.6);
add(fx, sello(), E.selloFracaso + 0.12, 0.95);
add(fx, sello(), E.selloAbandona + 0.12, 0.95);
for (const t of [E.eniac, E.y1955, E.y1958, E.tacha, E.y1973, E.y1997, E.y2016, E.hoy]) add(fx, soplido(0.9), t - 0.25, 0.28);
add(fx, soplido(2.8, 200, 3500), E.revelacion - 0.1, 0.5);
for (const [t, pan] of [[E.turing, -0.2], [E.pregunta, 0.3], [E.dartmouth, 0], [E.dartmouthTitulo, 0], [E.marina, 0.2], [E.cita, 0.3], [E.informe, 0.2], [E.deepBlue, 0.2], [E.kasparov, 0.3], [E.tablero, 0.3], [E.marcador97, -0.3], [E.lee, 0.2], [E.marcador16, 0.3], [E.jugada37, 0], [E.hoy + 1.3, 0]]) add(fx, soplido(0.55, 400, 2200), t - 0.15, 0.11, pan);
for (let y = 1974; y <= 1996; y++) add(fx, tic(1500), E.invierno + 1.1 + ((y - 1974) / 22) * (E.y1997 - 0.4 - E.invierno - 1.1), 0.12);
add(fx, tic(2200), E.marcador97 + 0.4, 0.35);
add(fx, golpeGrave(60, 1.2), E.marcador97 + 0.4, 0.5);
for (let i = 0; i < 4; i++) add(fx, tic(2000), E.marcador16 + i * 0.13, 0.25);
for (let i = 0; i < 12; i++) add(fx, tic(2300), E.jugada37 + i * 0.065, 0.15);
// la piedra de la jugada 37: golpe seco de madera y un grave
const piedra = () => {
  const n = Math.ceil(0.25 * SR);
  const x = mul(bp(ruido(0.25), 800, 4000), env(n, 0.0005, 0.012));
  const c = Float32Array.from({length: n}, (_, i) => Math.sin((2 * Math.PI * 620 * i) / SR) * Math.exp(-i / SR / 0.03));
  return sala(x.map((v, i) => v + c[i] * 0.8), 0.4);
};
add(fx, piedra(), E.jugada37 + 0.95, 0.9);
add(fx, golpeGrave(55, 1.4), E.jugada37 + 0.95, 0.45);
add(fx, birome(0.5), E.jugada37 + 1.05, 0.4);
add(fx, tic(900), E.contesta, 0.3);

for (const t of [E.selloFracaso + 0.12, E.revelacion]) {
  for (const buf of [musica, fx]) for (let c = 0; c < 2; c++) {
    const a = Math.round((t - 0.32) * SR), b = Math.round((t - 0.02) * SR);
    for (let i = a; i < b; i++) {
      const p = (i - a) / (b - a);
      buf[c][i] *= p < 0.15 ? 1 - p / 0.15 : p > 0.9 ? (p - 0.9) / 0.1 : 0;
    }
  }
}
const escribirWav = (nombre, [l, r]) => {
  let pico = 0;
  for (let i = 0; i < N; i++) pico = Math.max(pico, Math.abs(l[i]), Math.abs(r[i]));
  const g = pico > 0 ? 0.89 / pico : 1;
  const buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l[i] * g)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r[i] * g)) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(path.join(OUT, nombre), buf);
  console.log(nombre, (N / SR).toFixed(1), 's');
};
escribirWav('musica.wav', musica);
escribirWav('efectos.wav', fx);
