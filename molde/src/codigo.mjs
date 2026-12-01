// Copia 60 líneas del propio documental para el final («este documental no lo editó nadie»).
// Uso (desde la carpeta del molde): node src/codigo.mjs  → src/codigo.json
import fs from 'node:fs';

const lineas = fs.readFileSync('src/Documental.tsx', 'utf8').split('\n');
const desde = Math.max(0, lineas.findIndex((l) => l.includes('// ---------- cámara')));
const trozo = lineas.slice(desde, desde + 60).map((l) => (l.length > 92 ? l.slice(0, 91) + '…' : l));
fs.writeFileSync('src/codigo.json', JSON.stringify(trozo));
