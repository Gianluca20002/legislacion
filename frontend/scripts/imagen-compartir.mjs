/* Genera public/compartir.jpg: la imagen que muestran WhatsApp, Facebook y X al compartir un enlace del sitio
   (1200 x 630, el tamaño que recomiendan). Uso: node scripts/imagen-compartir.mjs
   Sólo hace falta volver a correrlo si cambian el logo o los textos de abajo. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ANCHO = 1200;
const ALTO = 630;

const logo = await sharp(path.join(raiz, 'src/assets/logo-mma-footer.png')).resize({ height: 150 }).toBuffer();
// Este logo trae su propio fondo azul, apenas distinto: se lo vuelve transparente para que no se note el recuadro
const { data, info } = await sharp(path.join(raiz, 'src/assets/logo-malvinas-argentinas.png'))
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const [r0, g0, b0] = data;
for (let i = 0; i < data.length; i += 4) {
  if (Math.abs(data[i] - r0) + Math.abs(data[i + 1] - g0) + Math.abs(data[i + 2] - b0) < 12) data[i + 3] = 0;
}
const malvinas = await sharp(data, { raw: info }).resize({ height: 110 }).png().toBuffer();

// Textos y franja verde. La fuente del sitio (Baloo 2) no está instalada en la computadora: se usa una de sistema
const textos = Buffer.from(`
<svg width="${ANCHO}" height="${ALTO}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="${ALTO - 18}" width="${ANCHO}" height="18" fill="#57A43D"/>
  <text x="80" y="370" font-family="Segoe UI, Arial, sans-serif" font-size="74" font-weight="700" fill="#FFFFFF">Legislación Municipal</text>
  <text x="80" y="440" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#E8EBF5">Ordenanzas, decretos, resoluciones y leyes</text>
  <text x="80" y="488" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#E8EBF5">Digesto Municipal y Boletines Oficiales</text>
</svg>`);

await sharp({ create: { width: ANCHO, height: ALTO, channels: 3, background: '#324786' } })
  .composite([
    { input: logo, left: 80, top: 70 },
    { input: malvinas, left: ANCHO - 80 - Math.round((271 * 110) / 100), top: 90 },
    { input: textos, left: 0, top: 0 },
  ])
  .jpeg({ quality: 85 })
  .toFile(path.join(raiz, 'public/compartir.jpg'));

console.log('Listo: public/compartir.jpg');
