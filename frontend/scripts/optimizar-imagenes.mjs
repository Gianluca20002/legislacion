/* Convierte las imágenes originales (originales/) a WebP livianas para el sitio.
   Uso: npm run imagenes
   - originales/tapas/*.jpg|png  -> public/digesto/tapas/*.webp  (300px de ancho: el doble de lo que se muestran, para pantallas de alta densidad)
   - originales/banners/*.png|jpg -> src/assets/*.webp           (tamaño original)
   Para sumar una tapa o un banner, dejá la imagen original en la carpeta que corresponde y volvé a correrlo. */
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const TAREAS = [
  { origen: 'originales/tapas', destino: 'public/digesto/tapas', ancho: 300 },
  { origen: 'originales/banners', destino: 'src/assets' },
];

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;

let antes = 0;
let despues = 0;
for (const { origen, destino, ancho } of TAREAS) {
  const dirOrigen = path.join(raiz, origen);
  const archivos = (await readdir(dirOrigen).catch(() => [])).filter((f) => /\.(jpe?g|png)$/i.test(f));
  await mkdir(path.join(raiz, destino), { recursive: true });
  for (const f of archivos) {
    const entrada = path.join(dirOrigen, f);
    const salida = path.join(raiz, destino, f.replace(/\.\w+$/, '.webp'));
    let img = sharp(entrada);
    if (ancho) img = img.resize({ width: ancho, withoutEnlargement: true });
    await img.webp({ quality: 80 }).toFile(salida);
    const [a, d] = [(await stat(entrada)).size, (await stat(salida)).size];
    antes += a;
    despues += d;
    console.log(`${f.padEnd(28)} ${kb(a).padStart(7)} -> ${kb(d)}`);
  }
}
console.log(`\nTotal: ${kb(antes)} -> ${kb(despues)}`);
