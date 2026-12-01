// «Cómo empezó la inteligencia artificial»: documental de ejemplo hecho con código.
// Un solo mundo, una cámara que no corta, fotos reales que caen, papeles escritos a máquina, círculos rojos que se
// dibujan en la palabra que dice la voz, placas de año, contadores, grano de película.
// Reglas de lectura: una sola cosa encendida por vez; nada aparece dos veces; letra grande.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import E from './eventos.json';
import CODIGO from './codigo.json';

const ROJO = '#b8261f';
const CREMA = '#e9e1cf';
const PAPEL = '#e6dfcd';
const TINTA = '#1c1a17';
const MAQUINA = '"Courier New", Courier, monospace';
const SERIF = 'Didot, "Bodoni 72", Georgia, serif';

const suave = Easing.bezier(0.65, 0, 0.35, 1);
const sale = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const entre = (t: number, a: number, b: number, ease = suave) => interpolate(t, [a, b], [0, 1], {...clamp, easing: ease});

// ---------- cámara: una sola toma, de 1950 a hoy ----------
type K = {t: number; x: number; y: number; z: number; dur?: number; lin?: boolean};
const DART = {x: 3800, y: -150, w: 700, h: 905};
const tituloDart = {x: DART.x + (0.516 - 0.5) * DART.w, y: DART.y - DART.h / 2 + 0.133 * DART.h};
const CAM: K[] = [
  {t: 0, x: -440, y: -330, z: 0.8},
  {t: E.y1950 + 0.1, x: -470, y: -330, z: 0.92, dur: 1.6},
  {t: E.turing, x: -250, y: 80, z: 1.0},
  {t: E.pregunta, x: 560, y: 40, z: 1.22},
  {t: E.eniac, x: 1950, y: 380, z: 0.92, dur: 1.5},
  {t: E.eniacEmpuje, x: 2050, y: 430, z: 1.35, dur: 2.0},
  {t: E.y1955, x: 3380, y: -640, z: 0.92, dur: 1.4},
  {t: E.dartmouth, x: 3800, y: DART.y - DART.h * 0.2, z: 1.2},
  {t: E.dartmouthTitulo, x: tituloDart.x, y: tituloDart.y + 6, z: 3.0, dur: 1.4},
  {t: E.y1958, x: 5450, y: -440, z: 0.92, dur: 1.4},
  {t: E.marina, x: 5800, y: 300, z: 0.95},
  {t: E.cita, x: 6950, y: 250, z: 1.12},
  {t: E.tacha, x: 6450, y: 220, z: 0.74, dur: 1.4},
  {t: E.y1973, x: 7800, y: -440, z: 0.92, dur: 1.2},
  {t: E.informe, x: 8150, y: 60, z: 1.08},
  {t: E.invierno, x: 8700, y: 80, z: 0.78, dur: 1.2},
  {t: E.invierno + 1.25, x: 10950, y: 60, z: 0.74, dur: E.y1997 - E.invierno - 1.4, lin: true},
  {t: E.y1997, x: 11260, y: -470, z: 0.92, dur: 1.0},
  {t: E.deepBlue, x: 11500, y: 200, z: 1.0},
  {t: E.kasparov, x: 12150, y: 150, z: 1.0},
  {t: E.tablero, x: 12950, y: 200, z: 1.0},
  {t: E.marcador97, x: 12350, y: -40, z: 0.7, dur: 1.3},
  {t: E.y2016, x: 13560, y: -690, z: 0.92, dur: 1.4},
  {t: E.lee, x: 13700, y: -100, z: 1.0},
  {t: E.marcador16, x: 14550, y: -240, z: 1.0},
  {t: E.jugada37, x: 14720, y: 400, z: 0.92},
  {t: E.hoy, x: 15880, y: -170, z: 0.95, dur: 1.4},
  {t: E.hoy + 1.3, x: 15900, y: 40, z: 1.3, dur: 1.2},
  {t: E.revelacion, x: 7800, y: -60, z: 0.105, dur: 2.6},
];
const camara = (t: number) => {
  let {x, y} = CAM[0];
  let lz = Math.log(CAM[0].z);
  for (let i = 1; i < CAM.length; i++) {
    const k = CAM[i];
    const gap = k.t - CAM[i - 1].t;
    const dur = k.dur ?? Math.min(1.15, gap * 0.9);
    const a = k.t - 0.12;
    const p = k.lin ? entre(t, a, a + dur, Easing.bezier(0.3, 0, 0.7, 1)) : entre(t, a, a + dur);
    if (p <= 0) break;
    x += (k.x - x) * p;
    y += (k.y - y) * p;
    lz += (Math.log(k.z) - lz) * p;
  }
  // nunca queda quieta: respira y deriva despacio
  const z = Math.exp(lz) * (1 + 0.018 * Math.sin(t * 0.33));
  return {x: x + 14 * Math.sin(t * 0.21), y: y + 9 * Math.sin(t * 0.17 + 1), z};
};

// ---------- una cosa encendida por vez ----------
const HEROES = [E.y1950, E.turing, E.pregunta, E.eniac, E.y1955, E.dartmouth, E.y1958, E.marina, E.cita, E.y1973, E.informe, E.y1997, E.deepBlue, E.kasparov, E.tablero, E.marcador97, E.y2016, E.lee, E.marcador16, E.jugada37, E.hoy, E.revelacion];
const luz = (t: number, desde: number, extra: [number, number][] = []) => {
  if (t < desde) return 1;
  const siguiente = HEROES.find((h) => h > desde + 0.01) ?? 9999;
  if (t >= E.revelacion) return interpolate(t, [E.revelacion, E.revelacion + 1.5], [0.4, 0.85], clamp);
  for (const [a, b] of extra) if (t >= a - 0.2 && t < b) return interpolate(t, [a - 0.2, a + 0.2], [0.35, 1], clamp);
  return interpolate(t, [siguiente - 0.15, siguiente + 0.35], [1, 0.33], clamp);
};

// ---------- piezas del mundo ----------
const foco = (t: number, brillo: number) => (t >= E.revelacion ? 0 : Math.max(0, 1 - brillo) * 6);
const caida = (t: number, t0: number) => {
  const p = entre(t, t0, t0 + 0.42, sale);
  return {opacity: entre(t, t0, t0 + 0.12, Easing.linear), s: 1.16 - 0.16 * p, dy: -40 * (1 - p), dr: 3 * (1 - p)};
};

const Foto: React.FC<{t: number; t0: number; x: number; y: number; w: number; h: number; src: string; rot?: number; rotulo?: string; brillo: number; foco?: string; tono?: string; bordes?: boolean}> = ({t, t0, x, y, w, h, src, rot = 0, rotulo, brillo, foco: encuadre = 'center', tono = '', bordes = false}) => {
  if (t < t0) return null;
  const c = caida(t, t0);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2 + c.dy, width: w, height: h, opacity: c.opacity, transform: `scale(${c.s}) rotate(${rot + c.dr}deg)`, filter: `brightness(${brillo}) blur(${foco(t, brillo)}px)`}}>
      <div style={{position: 'absolute', inset: -16, background: '#ddd6c6', boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 6px 14px rgba(0,0,0,0.5)'}} />
      <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: encuadre, filter: `grayscale(1) sepia(0.18) contrast(1.08) ${tono}`}} />
      {bordes ? <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 160px rgba(60,40,20,0.7)', mixBlendMode: 'multiply'}} /> : null}
      {rotulo ? (
        <div style={{position: 'absolute', left: -16, right: -16, top: h + 22, textAlign: 'center', fontFamily: MAQUINA, fontSize: 30, letterSpacing: 2, color: CREMA, fontWeight: 700}}>{rotulo}</div>
      ) : null}
    </div>
  );
};

const Papel: React.FC<{t: number; t0: number; x: number; y: number; w: number; h: number; rot?: number; brillo: number; children: React.ReactNode}> = ({t, t0, x, y, w, h, rot = 0, brillo, children}) => {
  if (t < t0) return null;
  const c = caida(t, t0);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2 + c.dy, width: w, height: h, opacity: c.opacity, transform: `scale(${c.s}) rotate(${rot + c.dr}deg)`, filter: `brightness(${brillo}) blur(${foco(t, brillo)}px)`, background: `radial-gradient(ellipse at 30% 20%, #efe9da, ${PAPEL} 60%, #d6cdb6)`, boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 6px 14px rgba(0,0,0,0.5)', color: TINTA}}>
      {children}
    </div>
  );
};

// Círculo a mano: dos vueltas de birome roja que se dibujan en medio segundo.
const Circulo: React.FC<{t: number; t0: number; x: number; y: number; w: number; h: number; dur?: number; grosor?: number}> = ({t, t0, x, y, w, h, dur = 0.55, grosor = 7}) => {
  if (t < t0) return null;
  const p = entre(t, t0, t0 + dur, Easing.bezier(0.4, 0, 0.6, 1));
  const rx = w / 2;
  const ry = h / 2;
  const d = `M ${rx * 1.9} ${ry * 0.55} C ${rx * 2.1} ${ry * 1.6}, ${rx * 1.2} ${ry * 2.08}, ${rx * 0.75} ${ry * 2.0} C ${rx * 0.05} ${ry * 1.9}, ${-rx * 0.08} ${ry * 0.7}, ${rx * 0.35} ${ry * 0.22} C ${rx * 0.8} ${-ry * 0.12}, ${rx * 1.7} ${-ry * 0.05}, ${rx * 2.04} ${ry * 0.62} C ${rx * 2.12} ${ry * 0.9}, ${rx * 2.0} ${ry * 1.2}, ${rx * 1.8} ${ry * 1.4}`;
  const L = 3.4 * (rx + ry) * 1.25;
  return (
    <svg style={{position: 'absolute', left: x - rx, top: y - ry, overflow: 'visible'}} width={w} height={h}>
      <path d={d} fill="none" stroke={ROJO} strokeWidth={grosor} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} opacity={0.92} />
    </svg>
  );
};

const Raya: React.FC<{t: number; t0: number; x1: number; y1: number; x2: number; y2: number; dur?: number; grosor?: number}> = ({t, t0, x1, y1, x2, y2, dur = 0.4, grosor = 7}) => {
  if (t < t0) return null;
  const p = entre(t, t0, t0 + dur);
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={ROJO} strokeWidth={grosor} strokeLinecap="round" opacity={0.92} />
    </svg>
  );
};

const Sello: React.FC<{t: number; t0: number; x: number; y: number; texto: string; rot?: number; tam?: number}> = ({t, t0, x, y, texto, rot = -8, tam = 96}) => {
  if (t < t0) return null;
  const p = entre(t, t0, t0 + 0.13, Easing.in(Easing.quad));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.1 - 1.1 * p})`, opacity: 0.25 + 0.65 * p, border: `8px solid ${ROJO}`, padding: '6px 26px', color: ROJO, fontFamily: MAQUINA, fontWeight: 700, fontSize: tam, letterSpacing: 8, whiteSpace: 'nowrap', mixBlendMode: 'multiply'}}>
      {texto}
    </div>
  );
};

const Escrito: React.FC<{t: number; t0: number; t1: number; texto: string; style?: React.CSSProperties}> = ({t, t0, t1, texto, style}) => {
  const n = Math.floor(interpolate(t, [t0, t1], [0, texto.length], clamp));
  const cursor = t < t1 + 0.6 && Math.floor(t * 2.4) % 2 === 0;
  return (
    <span style={{whiteSpace: 'pre-wrap', ...style}}>
      {texto.slice(0, n)}
      <span style={{opacity: cursor ? 1 : 0}}>▌</span>
    </span>
  );
};

const Ano: React.FC<{t: number; t0: number; x: number; y: number; texto: string; sub?: string; brillo: number; tam?: number}> = ({t, t0, x, y, texto, sub, brillo, tam = 250}) => {
  if (t < t0) return null;
  const p = entre(t, t0, t0 + 0.9, sale);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${1.06 - 0.06 * p})`, opacity: p * brillo, filter: `blur(${foco(t, brillo)}px)`, textAlign: 'center', color: CREMA, whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: SERIF, fontSize: tam, lineHeight: 1, letterSpacing: interpolate(p, [0, 1], [40, 6]), textShadow: '0 0 40px rgba(233,225,207,0.25)'}}>{texto}</div>
      {sub ? <div style={{fontFamily: MAQUINA, fontSize: 64, letterSpacing: 16, marginTop: 22, fontWeight: 700, color: CREMA, opacity: 0.9}}>{sub}</div> : null}
    </div>
  );
};

const Contador: React.FC<{t: number; t0: number; x: number; y: number; texto: (p: number) => string; sub: string; brillo: number; tam?: number}> = ({t, t0, x, y, texto, sub, brillo, tam = 190}) => {
  if (t < t0) return null;
  const p = entre(t, t0, t0 + 0.8, sale);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: Math.min(1, p * 2) * brillo, filter: `blur(${foco(t, brillo)}px)`, textAlign: 'center', color: CREMA, whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: SERIF, fontSize: tam, lineHeight: 1}}>{texto(p)}</div>
      <div style={{fontFamily: MAQUINA, fontSize: 58, letterSpacing: 12, marginTop: 18, fontWeight: 700, color: CREMA, opacity: 0.9}}>{sub}</div>
    </div>
  );
};

// Tablero de Go: aparece con la partida empezada y cae la piedra de la jugada 37, con su círculo
const PIEDRAS: [number, number, 0 | 1][] = [
  [3, 3, 0], [15, 15, 1], [15, 3, 0], [3, 15, 1], [2, 13, 0], [5, 16, 1], [13, 16, 0], [16, 13, 1], [16, 9, 0], [2, 5, 1], [5, 2, 0], [13, 2, 1], [9, 15, 0], [15, 11, 1], [14, 12, 0], [12, 15, 1], [9, 3, 0], [3, 9, 1],
];
const Tablero: React.FC<{t: number; t0: number; x: number; y: number; tam: number; brillo: number}> = ({t, t0, x, y, tam, brillo}) => {
  if (t < t0) return null;
  const c = caida(t, t0);
  const paso = tam / 20;
  const p37 = entre(t, t0 + 0.7, t0 + 0.95, Easing.in(Easing.quad));
  const onda = entre(t, t0 + 0.95, t0 + 1.8, sale);
  const [cx, cy] = [paso * (1 + 14), paso * (1 + 9)];
  return (
    <div style={{position: 'absolute', left: x - tam / 2, top: y - tam / 2 + c.dy, width: tam, height: tam, opacity: c.opacity, transform: `scale(${c.s}) rotate(${-1 + c.dr}deg)`, filter: `brightness(${brillo}) blur(${foco(t, brillo)}px)`, background: 'radial-gradient(ellipse at 35% 25%, #e2bd7c, #c9995a 70%, #a97a42)', boxShadow: '0 30px 60px rgba(0,0,0,0.65), 0 6px 14px rgba(0,0,0,0.5)'}}>
      <svg width={tam} height={tam} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {Array.from({length: 19}, (_, i) => (
          <g key={i}>
            <line x1={paso} y1={paso * (i + 1)} x2={paso * 19} y2={paso * (i + 1)} stroke="#2a1d10" strokeWidth={1.6} />
            <line x1={paso * (i + 1)} y1={paso} x2={paso * (i + 1)} y2={paso * 19} stroke="#2a1d10" strokeWidth={1.6} />
          </g>
        ))}
        {[3, 9, 15].flatMap((a) => [3, 9, 15].map((b) => <circle key={`${a}-${b}`} cx={paso * (a + 1)} cy={paso * (b + 1)} r={4} fill="#2a1d10" />))}
        {PIEDRAS.map(([a, b, n], i) => (
          <circle key={i} cx={paso * (a + 1)} cy={paso * (b + 1)} r={paso * 0.47} fill={n ? 'url(#blanca)' : 'url(#negra)'} />
        ))}
        <defs>
          <radialGradient id="negra" cx="35%" cy="30%"><stop offset="0%" stopColor="#5a5a5a" /><stop offset="100%" stopColor="#0d0d0d" /></radialGradient>
          <radialGradient id="blanca" cx="35%" cy="30%"><stop offset="0%" stopColor="#ffffff" /><stop offset="100%" stopColor="#cfcac0" /></radialGradient>
        </defs>
        {p37 > 0 ? <circle cx={cx} cy={cy} r={paso * 0.47 * (1.6 - 0.6 * p37)} fill="url(#negra)" opacity={p37} /> : null}
        {onda > 0 && onda < 1 ? <circle cx={cx} cy={cy} r={paso * (0.5 + 3.5 * onda)} fill="none" stroke={CREMA} strokeWidth={3} opacity={0.8 * (1 - onda)} /> : null}
      </svg>
      <Circulo t={t} t0={t0 + 1.05} x={cx + 2} y={cy + 2} w={paso * 2.6} h={paso * 2.2} grosor={8} />
      <div style={{position: 'absolute', left: 0, right: 0, top: tam + 26, textAlign: 'center', fontFamily: MAQUINA, fontSize: 30, letterSpacing: 2, color: CREMA, fontWeight: 700, whiteSpace: 'nowrap'}}>SEÚL · PARTIDA 2</div>
    </div>
  );
};

// ---------- el hilo rojo que une las épocas ----------
const HILO: [number, number, number][] = [
  [-250, 80, E.turing], [520, 60, E.pregunta], [1950, 380, E.eniac], [3800, -150, E.dartmouth], [5800, 300, E.marina], [6950, 250, E.cita], [8150, 50, E.informe], [11500, 200, E.deepBlue], [12150, 150, E.kasparov], [12950, 200, E.tablero], [13700, -100, E.lee], [14550, 20, E.marcador16], [15900, 0, E.hoy],
];
const Hilo: React.FC<{t: number}> = ({t}) => {
  const pts: string[] = [];
  for (let i = 0; i < HILO.length; i++) {
    const [x, y, ti] = HILO[i];
    if (t < ti) break;
    pts.push(`${x},${y}`);
    const sig = HILO[i + 1];
    if (sig && t < sig[2]) {
      const p = entre(t, ti, sig[2], Easing.bezier(0.45, 0, 0.55, 1));
      pts.push(`${x + (sig[0] - x) * p},${y + (sig[1] - y) * p}`);
    }
  }
  if (pts.length < 2) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <polyline points={pts.join(' ')} fill="none" stroke={ROJO} strokeWidth={5} opacity={0.75} strokeLinejoin="round" />
      {HILO.filter((h) => t >= h[2]).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={13} fill={ROJO} />
      ))}
    </svg>
  );
};

// polvo fijo en el mundo, para que se sienta el viaje de la cámara aun en lo vacío
const POLVO = Array.from({length: 160}, (_, i) => {
  const r = (n: number) => {
    const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
  return {x: -1500 + r(1) * 18500, y: -1600 + r(2) * 3200, s: 2 + r(3) * 5, o: 0.08 + r(4) * 0.18};
});

// motas grandes y desenfocadas, cerca del lente: se mueven más rápido que la mesa
const MOTAS = Array.from({length: 18}, (_, i) => {
  const r = (n: number) => {
    const s = Math.sin(i * 91.7 + n * 47.1) * 24634.6345;
    return s - Math.floor(s);
  };
  return {x: -1500 + r(1) * 19000, y: -900 + r(2) * 1800, s: 60 + r(3) * 110, o: 0.05 + r(4) * 0.07};
});

// ---------- la palabra de código, en color ----------
const CLAVES = /\b(const|type|let|return|number|boolean)\b/;
const colorear = (l: string) =>
  l.split(/(\/\/.*$|\b\d+(?:\.\d+)?\b|\b(?:const|type|let|return|number|boolean)\b|E\.\w+)/).map((p, i) => {
    if (!p) return null;
    const c = p.startsWith('//') ? '#857b6c' : /^\d/.test(p) ? ROJO : CLAVES.test(p) ? '#f3ead6' : p.startsWith('E.') ? '#d9a441' : undefined;
    return (
      <span key={i} style={{color: c, fontWeight: CLAVES.test(p) ? 700 : undefined}}>
        {p}
      </span>
    );
  });

// ---------- el documental ----------
export const Documental: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const cam = camara(t);
  // sacudón de cámara en los golpes fuertes (sellos, piedra, 1997, final)
  const sacudon = [[E.selloFracaso + 0.13, 1], [E.selloAbandona + 0.13, 1], [E.y1997, 0.7], [E.jugada37 + 0.95, 0.6], [E.final, 0.8]].reduce((m, [a, g]) => m + (t >= a ? g * Math.exp(-(t - a) / 0.12) : 0), 0);
  const temblor = {x: 2.4 * Math.sin(t * 1.7) + 1.4 * Math.sin(t * 3.1 + 2) + 14 * sacudon * Math.sin(t * 71), y: 1.9 * Math.sin(t * 1.3 + 1) + 1.1 * Math.sin(t * 2.7) + 10 * sacudon * Math.sin(t * 83 + 1), r: 0.12 * Math.sin(t * 0.9) + 0.25 * sacudon * Math.sin(t * 57)};
  const invierno = interpolate(t, [E.invierno - 0.2, E.invierno + 1, E.y1997 - 0.6, E.y1997 + 0.4], [0, 1, 1, 0], clamp);
  const anoInvierno = Math.round(interpolate(t, [E.invierno + 1.1, E.y1997 - 0.4], [1974, 1996], clamp));
  const negro = interpolate(t, [E.finalFin + 0.9, E.duracion - 0.3], [0, 1], clamp);
  const codigo = entre(t, E.codigo - 0.1, E.codigo + 0.7);
  // desenfoque de movimiento falso: velocidad de la cámara en pantalla
  const prev = camara(t - 1 / fps);
  const vx = Math.min(22, Math.abs((cam.x - prev.x) * cam.z) * 0.45);
  const vy = Math.min(22, Math.abs((cam.y - prev.y) * cam.z) * 0.45);
  const mueve = vx > 1.2 || vy > 1.2;
  // golpe de exposición en cada año
  const golpe = [E.y1955, E.y1958, E.y1973, E.y1997, E.y2016, E.hoy].reduce((m, a) => Math.max(m, interpolate(t, [a, a + 0.05, a + 0.45], [0, 1, 0], clamp)), 0);
  // la lámpara se enciende al empezar: dos parpadeos
  const lampara = t < 0.12 ? 1 : t < 0.2 ? 0.35 : t < 0.3 ? 0.85 : interpolate(t, [0.3, 0.85], [0.85, 0], {...clamp, easing: sale});
  const linea = Math.floor((t - E.codigo) * 9);

  const cita = '«...will be able to walk, talk, see, write, reproduce itself and be conscious of its existence.»';
  const CITA = {x: 6950, y: 250, w: 1000, h: 470};
  const PREG = {x: 520, y: 60, w: 820, h: 340};

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a241d 0%, #15120f 55%, #0b0a08 100%)', overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="movimiento" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={`${vx.toFixed(2)} ${vy.toFixed(2)}`} />
        </filter>
      </svg>
      <AbsoluteFill style={{transform: `translate(${temblor.x}px, ${temblor.y}px) rotate(${temblor.r}deg)`, overflow: 'hidden', filter: mueve ? 'url(#movimiento)' : undefined}}>
        <div style={{position: 'absolute', left: width / 2, top: height / 2, transform: `scale(${cam.z}) translate(${-cam.x}px, ${-cam.y}px)`, transformOrigin: '0 0', filter: `brightness(${(1 - 0.35 * invierno) * (1 + 0.25 * golpe)}) saturate(${1 - 0.5 * invierno})`}}>
          <div style={{position: 'absolute', left: -3200, top: -2600, width: 22000, height: 5200, backgroundImage: `url(${staticFile('textura/madera.jpg')})`, backgroundSize: '6144px 1536px', backgroundRepeat: 'repeat', filter: 'brightness(0.8) contrast(1.05)'}} />
          {POLVO.map((p, i) => (
            <div key={i} style={{position: 'absolute', left: p.x, top: p.y, width: p.s, height: p.s, borderRadius: '50%', background: CREMA, opacity: p.o}} />
          ))}
          <Hilo t={t} />

          {/* 1950 */}
          <Ano t={t} t0={E.y1950} x={-470} y={-370} texto="1950" brillo={luz(t, E.y1950)} />
          <Foto t={t} t0={E.turing} x={-250} y={80} w={480} h={640} rot={-2} src="fotos/turing-1951.jpg" rotulo="ALAN TURING" brillo={luz(t, E.turing)} foco="50% 20%" />
          <Papel t={t} t0={E.pregunta} {...PREG} rot={1.2} brillo={luz(t, E.pregunta)}>
            <div style={{position: 'absolute', left: 60, top: 66, fontFamily: MAQUINA, fontSize: 70, lineHeight: '92px', fontWeight: 700}}>
              <Escrito t={t} t0={E.pregunta} t1={E.preguntaFin - 0.6} texto={'¿Pueden pensar\nlas máquinas?'} />
            </div>
            <div style={{position: 'absolute', left: 60, bottom: 34, fontFamily: MAQUINA, fontSize: 26, color: '#5a544a', letterSpacing: 2}}>A. M. TURING · MIND · 1950</div>
            <Circulo t={t} t0={Math.max(E.circuloPensar, E.pregunta + (14 / 28) * (E.preguntaFin - 0.6 - E.pregunta)) + 0.08} x={60 + 8 * 42 + 126} y={66 + 46} w={300} h={112} />
          </Papel>

          {/* ENIAC */}
          <Foto t={t} t0={E.eniac} x={1950} y={380} w={1250} h={955} rot={1} src="fotos/eniac.jpg" rotulo="ENIAC · EJÉRCITO DE EE. UU. · HACIA 1947" brillo={luz(t, E.eniac)} />

          {/* 1955 */}
          <Ano t={t} t0={E.y1955} x={3380} y={-680} texto="1955" brillo={luz(t, E.y1955)} />
          <Foto t={t} t0={E.dartmouth} {...DART} src="fotos/dartmouth-propuesta.jpg" tono="sepia(0.5) brightness(0.72) contrast(1.15)" bordes rotulo="PROPUESTA DE DARTMOUTH · 31 DE AGOSTO DE 1955" brillo={luz(t, E.dartmouth)} />
          <Circulo t={t} t0={E.circuloIA} x={tituloDart.x + 2} y={tituloDart.y + 2} w={215} h={22} grosor={2.6} dur={0.7} />

          {/* 1958 */}
          <Ano t={t} t0={E.y1958} x={5450} y={-470} texto="1958" brillo={luz(t, E.y1958)} />
          <Foto t={t} t0={E.marina} x={5800} y={300} w={1100} h={861} rot={-1} src="fotos/perceptron-marina.jpg" rotulo="MARK I PERCEPTRON · MARINA DE EE. UU." brillo={luz(t, E.marina)} />
          <Papel t={t} t0={E.cita} {...CITA} rot={-1.5} brillo={luz(t, E.cita)}>
            <div style={{position: 'absolute', left: 56, right: 56, top: 54, fontFamily: MAQUINA, fontSize: 46, lineHeight: '62px', fontWeight: 700}}>
              <Escrito t={t} t0={E.cita} t1={E.citaFin - 0.7} texto={cita} />
            </div>
            <div style={{position: 'absolute', left: 56, bottom: 32, fontFamily: MAQUINA, fontSize: 26, color: '#5a544a', letterSpacing: 2}}>THE NEW YORK TIMES · 1958</div>
            <Raya t={t} t0={E.subrayaExiste} x1={56 + 3 * 27.6} y1={54 + 62 * 3 - 4} x2={56 + 29 * 27.6} y2={54 + 62 * 3 - 8} dur={0.5} grosor={6} />
            <Raya t={t} t0={E.tacha + 0.1} x1={30} y1={CITA.h - 60} x2={CITA.w - 30} y2={40} dur={0.35} grosor={10} />
          </Papel>

          {/* 1973 */}
          <Ano t={t} t0={E.y1973} x={7800} y={-470} texto="1973" brillo={luz(t, E.y1973)} />
          <Papel t={t} t0={E.informe} x={8150} y={60} w={760} h={560} rot={2} brillo={luz(t, E.informe)}>
            <div style={{position: 'absolute', left: 60, top: 56, fontFamily: MAQUINA, fontSize: 52, fontWeight: 700, letterSpacing: 3}}>INFORME LIGHTHILL</div>
            <div style={{position: 'absolute', left: 60, top: 128, fontFamily: MAQUINA, fontSize: 26, color: '#5a544a', letterSpacing: 1}}>Reino Unido · 1973</div>
            <div style={{position: 'absolute', left: 60, right: 60, top: 196, fontFamily: MAQUINA, fontSize: 34, lineHeight: '46px', fontWeight: 700}}>
              Artificial Intelligence:
              <br />A General Survey
            </div>
            <div style={{position: 'absolute', left: 60, top: 300, fontFamily: MAQUINA, fontSize: 28, color: '#3d3831'}}>Sir James Lighthill</div>
            {Array.from({length: 4}, (_, i) => (
              <div key={i} style={{position: 'absolute', left: 60, top: 372 + i * 34, width: [610, 560, 600, 380][i], height: 5, background: '#c4bba6', borderRadius: 2}} />
            ))}
            <Sello t={t} t0={E.selloFracaso} x={420} y={330} texto="FRACASO" />
          </Papel>
          {/* el invierno: los años pasan en lo oscuro */}
          {invierno > 0.01 ? (
            <div style={{position: 'absolute', left: cam.x, top: cam.y - 30, transform: `translate(-50%,-50%) scale(${1 / cam.z})`, opacity: invierno * 0.55, color: CREMA, fontFamily: SERIF, fontSize: 210, letterSpacing: 10}}>{anoInvierno}</div>
          ) : null}

          {/* 1997 */}
          <Ano t={t} t0={E.y1997} x={11260} y={-500} texto="1997" sub="NUEVA YORK" brillo={luz(t, E.y1997)} />
          <Foto t={t} t0={E.deepBlue} x={11500} y={200} w={520} h={780} rot={-1.5} src="fotos/deep-blue.jpg" rotulo="DEEP BLUE · IBM" brillo={luz(t, E.deepBlue, [[E.marcador97, E.y2016]])} />
          <Foto t={t} t0={E.kasparov} x={12150} y={150} w={520} h={607} rot={1.5} src="fotos/kasparov-2023.jpg" rotulo="GARRY KASPAROV" brillo={luz(t, E.kasparov, [[E.marcador97, E.y2016]])} foco="50% 25%" />
          <Foto t={t} t0={E.tablero} x={12950} y={200} w={760} h={760} rot={-1} src="fotos/kasparov-partida6-final.png" rotulo="PARTIDA 6 · 11 DE MAYO DE 1997" brillo={luz(t, E.tablero, [[E.marcador97, E.y2016]])} />
          <Sello t={t} t0={E.selloAbandona} x={12950} y={200} texto="ABANDONA" rot={-12} tam={104} />
          <Contador t={t} t0={E.marcador97} x={12250} y={-470} texto={(p) => (p > 0.5 ? '3½ – 2½' : '0 – 0')} sub="DEEP BLUE · KASPAROV" brillo={luz(t, E.marcador97)} tam={210} />

          {/* 2016 */}
          <Ano t={t} t0={E.y2016} x={13560} y={-720} texto="2016" sub="SEÚL" brillo={luz(t, E.y2016)} />
          <Foto t={t} t0={E.lee} x={13700} y={-100} w={560} h={515} rot={-1} src="fotos/lee-sedol.jpg" rotulo="LEE SEDOL" brillo={luz(t, E.lee)} />
          <Contador t={t} t0={E.marcador16} x={14550} y={-240} texto={(p) => `${Math.round(p * 4)} – ${p > 0.7 ? 1 : 0}`} sub="ALPHAGO · LEE SEDOL" brillo={luz(t, E.marcador16)} />
          <Contador t={t} t0={E.jugada37} x={15120} y={300} texto={(p) => `JUGADA ${Math.round(p * 37)}`} sub="SEGUNDA PARTIDA" brillo={luz(t, E.jugada37)} tam={120} />
          <Tablero t={t} t0={E.jugada37} x={14400} y={430} tam={620} brillo={luz(t, E.jugada37)} />

          {/* hoy: la pregunta de 1950, escrita en un chat */}
          <Ano t={t} t0={E.hoy} x={15880} y={-470} texto="HOY" brillo={luz(t, E.hoy)} />
          {t >= E.hoy ? (
            <div style={{position: 'absolute', left: 15900 - 560, top: 0 - 40 + caida(t, E.hoy).dy, width: 1120, opacity: caida(t, E.hoy).opacity, filter: `brightness(${luz(t, E.hoy)})`}}>
              <div style={{background: '#1f1d1a', border: '2px solid #4a443b', borderRadius: 28, padding: '34px 40px', fontFamily: '"Helvetica Neue", Arial, sans-serif', fontSize: 50, color: CREMA, boxShadow: '0 30px 60px rgba(0,0,0,0.6)'}}>
                <Escrito t={t} t0={E.hoy + 0.4} t1={E.chatFin} texto="¿Pueden pensar las máquinas?" />
              </div>
              {t >= E.contesta ? (
                <div style={{marginTop: 34, marginLeft: 40, display: 'flex', gap: 22, opacity: entre(t, E.contesta, E.contesta + 0.25)}}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{width: 30, height: 30, borderRadius: '50%', background: CREMA, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t * 7 - i * 0.9))}} />
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>

      {/* motas cerca del lente */}
      {MOTAS.map((m, i) => {
        const sx = width / 2 + (m.x - cam.x * 1.0) * cam.z * 1.3;
        const sy = height / 2 + (m.y - cam.y) * cam.z * 1.3;
        if (sx < -200 || sx > width + 200 || sy < -200 || sy > height + 200) return null;
        return <div key={i} style={{position: 'absolute', left: sx - m.s / 2, top: sy - m.s / 2, width: m.s, height: m.s, borderRadius: '50%', background: '#f1dcb4', opacity: m.o * (1 - codigo), filter: 'blur(14px)'}} />;
      })}
      {/* luz de lámpara, arriba a la izquierda, y el frío del invierno */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 80% at 38% 32%, rgba(255,196,128,0.42) 0%, rgba(255,170,100,0.12) 45%, rgba(0,0,0,0) 75%)', mixBlendMode: 'soft-light', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'rgb(70,105,150)', opacity: 0.32 * invierno, mixBlendMode: 'soft-light', pointerEvents: 'none'}} />

      {/* la revelación: el código de este mismo documental */}
      {codigo > 0 ? (
        <AbsoluteFill style={{background: `rgba(8,7,6,${0.86 * codigo})`, opacity: codigo}}>
          <div style={{position: 'absolute', left: 150, right: 150, top: 0, transform: `translateY(${170 - (t - E.codigo) * 70}px)`, fontFamily: MAQUINA, fontSize: 30, lineHeight: '46px', color: CREMA}}>
            {CODIGO.map((l: string, i: number) => (
              <div key={i} style={{whiteSpace: 'pre', opacity: 0.8 * entre(t, E.codigo + i * 0.05, E.codigo + i * 0.05 + 0.2) + (i === linea ? 0.2 : 0), background: i === linea ? 'rgba(184,38,31,0.22)' : undefined}}>
                <span style={{color: '#6f675a', display: 'inline-block', width: 80}}>{i + 1}</span>
                {colorear(l)}
              </div>
            ))}
          </div>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,6,1) 0%, rgba(8,7,6,0) 22%, rgba(8,7,6,0) 70%, rgba(8,7,6,1) 100%)'}} />
          {/* placa final con la frase que dice la voz */}
          <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: entre(t, E.final + 0.1, E.final + 0.8)}}>
            <div style={{background: 'rgba(8,7,6,0.82)', padding: '46px 90px', boxShadow: '0 0 120px 60px rgba(8,7,6,0.82)', fontFamily: SERIF, fontSize: 92, color: CREMA, textAlign: 'center', letterSpacing: 2, transform: `scale(${1.04 - 0.04 * entre(t, E.final + 0.1, E.final + 2)})`}}>
              Lo hizo una inteligencia artificial.
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null}

      {/* película: viñeta y grano */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.75) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{opacity: 0.13, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
        <svg width={width} height={height}>
          <filter id={`grano-${frame % 24}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 24} stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#grano-${frame % 24})`} />
        </svg>
      </AbsoluteFill>

      {/* fundido final y créditos */}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(negro, lampara)}} />
      {t > E.finalFin + 1.1 ? (
        <div style={{position: 'absolute', left: 120, right: 120, bottom: 80, textAlign: 'center', fontFamily: MAQUINA, fontSize: 30, lineHeight: '46px', color: '#b3ab99', opacity: entre(t, E.finalFin + 1.1, E.finalFin + 1.6)}}>
          Fotos: Wikimedia Commons · Elliott &amp; Fry; Ejército y Marina de EE. UU.; propuesta de Dartmouth (dominio público) · Anton Chiang (CC BY 2.0) · Lukasz Kobus (CC BY 4.0) · LG Electronics (CC BY 2.0) · Morn (CC0)
          <br />
          Voz: ElevenLabs (Ciro) · música y efectos hechos por código
        </div>
      ) : null}

      <Audio src={staticFile('sonido/mezcla.wav')} />
    </AbsoluteFill>
  );
};
