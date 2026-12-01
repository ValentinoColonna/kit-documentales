// Calcula los momentos del documental a partir de la voz: el comienzo de cada frase (frases.json)
// y el momento exacto de cada palabra (palabras.json, sacado con Whisper).
// Uso (desde la carpeta del molde): node src/eventos.mjs  → escribe src/eventos.json (segundos)
import fs from 'node:fs';

const F = JSON.parse(fs.readFileSync('src/frases.json', 'utf8'));
const P = JSON.parse(fs.readFileSync('src/palabras.json', 'utf8'));
const fr = Object.fromEntries(F.frases.map((f) => [f.id, f]));
const limpiar = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9½]/g, '');

// Primera palabra que coincide, dentro de la frase pedida. Whisper a veces adelanta unas décimas:
// nunca antes del comienzo de la frase.
const palabra = (idFrase, texto) => {
  const f = fr[idFrase];
  const w = P.find((p) => limpiar(p.w) === limpiar(texto) && p.a >= f.desde - 0.6 && p.a <= f.hasta + 0.3);
  if (!w) throw new Error(`No encontré «${texto}» en ${idFrase}`);
  return Math.max(w.a, f.desde);
};

const E = {
  duracion: F.duracion + 2, // dos segundos más de cola para los créditos
  y1950: fr.f01.desde,
  turing: fr.f02.desde,
  pregunta: fr.f03.desde,
  preguntaFin: fr.f03.hasta,
  circuloPensar: palabra('f03', 'pensar'),
  eniac: fr.f04.desde,
  eniacEmpuje: palabra('f05', 'habitacion'),
  y1955: fr.f06.desde,
  dartmouth: fr.f07.desde,
  dartmouthTitulo: fr.f08.desde,
  circuloIA: palabra('f08', 'inteligencia'),
  y1958: fr.f09.desde,
  marina: fr.f10.desde,
  cita: fr.f11.desde,
  citaFin: fr.f11.hasta,
  subrayaExiste: palabra('f11', 'existe'),
  tacha: fr.f12.desde,
  y1973: fr.f13.desde,
  informe: palabra('f13', 'informe'),
  selloFracaso: palabra('f13', 'fracaso'),
  invierno: fr.f14.desde,
  y1997: fr.f15.desde,
  deepBlue: fr.f16.desde,
  kasparov: palabra('f16', 'campeon'),
  tablero: fr.f17.desde,
  selloAbandona: palabra('f18', 'abandona'),
  marcador97: palabra('f19', 'match'),
  y2016: fr.f20.desde,
  lee: fr.f21.desde,
  marcador16: palabra('f21', 'cuatro'),
  jugada37: palabra('f22', 'jugada'),
  hoy: fr.f23.desde,
  chatFin: palabra('f23', 'maquina'),
  contesta: palabra('f23', 'contesta'),
  revelacion: fr.f24.desde,
  codigo: palabra('f24', 'edito'),
  final: fr.f25.desde,
  finalFin: fr.f25.hasta,
};
fs.writeFileSync('src/eventos.json', JSON.stringify(E, null, 1));
console.log(E);
