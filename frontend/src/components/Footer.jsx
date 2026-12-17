import { Link } from 'react-router-dom';
import logo from '../assets/logo-mma-footer.png';
import logoMalvinas from '../assets/logo-malvinas-argentinas.png';
import escudo from '../assets/escudo-municipalidad.png';
import IconSvg from './IconSvg';
import { contactIcons, socialIcons } from '../icons';

const TEMAS_FOOTER = [
  { id: 'tributaria', titulo: 'Tributaria y fiscal' },
  { id: 'comercio', titulo: 'Comercio e industria' },
  { id: 'urbanismo', titulo: 'Obras y planeamiento urbano' },
  { id: 'transito', titulo: 'Tránsito y transporte' },
  { id: 'ambiente', titulo: 'Ambiente e higiene urbana' },
];

const SOCIALS = [
  { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/munimalvinas/' },
  { key: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/ellugardelafamilia/' },
  { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/municipalidad-de-malvinas-argentinas' },
  { key: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/5491171208888' },
  { key: 'x', label: 'X', href: 'https://x.com/munimalvinas' },
  { key: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@munimalvinas' },
  { key: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@municipiodemalvinasargentinas' },
];

const EMERGENCIAS = [
  {
    key: 'seguridad',
    icono: 'seguridad.svg',
    ancho: 60,
    label: 'Seguridad',
    codigo: '911 | 109',
    numeros: ['0800-222-0911'],
  },
  {
    key: 'ambulancia',
    icono: 'ambulancia-captura.svg',
    ancho: 60,
    subir: 4,
    label: 'Ambulancia',
    codigo: '107 | SAME',
    numeros: ['0800-222-7263', '4660-1616'],
  },
  {
    key: 'bomberos',
    icono: 'bomberos.svg',
    label: 'Bomberos',
    codigo: '100',
    numeros: ['4660-2222', '02320-481-177', '02320-493-000'],
  },
  {
    key: 'defensa-civil',
    icono: 'defensa-civil-captura.png',
    label: 'Defensa civil',
    codigo: '103',
    numeros: ['4660.9000 (int. 2023)', '02320-681096', '02320-681095', '11-6620-3497'],
  },
  {
    key: 'violencia-genero',
    icono: 'violencia-genero-captura.png',
    label: 'Violencia de género',
    codigo: '144',
    numeros: ['4660-9000 int. 1331'],
  },
];

const linkClass = 'block text-white/80 no-underline text-[13.5px] leading-[2] hover:text-white hover:underline';

const BRAND_CLASSES = {
  whatsapp: 'bg-[#25D366] hover:bg-[#1EBE59]',
  facebook: 'bg-[#1877F2] hover:bg-[#1465D1]',
  x: 'bg-black hover:bg-[#2b2b2b]',
  tiktok: 'bg-[#010101] hover:bg-[#2b2b2b]',
  youtube: 'bg-[#FF0000] hover:bg-[#D90000]',
  linkedin: 'bg-[#0A66C2] hover:bg-[#084C93]',
  instagram:
    'bg-[radial-gradient(circle_at_30%_107%,_#fdf497_0%,_#fdf497_5%,_#fd5949_45%,_#d6249f_60%,_#285AEB_90%)] hover:opacity-85',
};

function SocialIcon({ social }) {
  const inner = <IconSvg paths={socialIcons[social.key]} size={26} strokeWidth={3.5} />;
  const baseClass = 'w-[48px] h-[48px] rounded-full flex items-center justify-center text-white transition-colors';

  return social.href ? (
    <a
      href={social.href}
      target="_blank"
      rel="noopener noreferrer"
      title={social.label}
      aria-label={social.label}
      className={`${baseClass} ${BRAND_CLASSES[social.key] ?? ''}`}
    >
      {inner}
    </a>
  ) : (
    <span
      title={`${social.label} (próximamente)`}
      aria-label={`${social.label} (próximamente)`}
      className={`${baseClass} bg-white/10 opacity-40 cursor-default`}
    >
      {inner}
    </span>
  );
}

/* Teléfono como se marca desde cualquier celular, también con chip de otra provincia o del exterior:
   "4660-1616" (fijo de AMBA) -> +541146601616 · "02320-481-177" -> +542320481177
   "11-6620-3497" (celular de AMBA) -> +5491166203497 · los 0800 quedan igual (no se marcan desde el exterior)
   Si tiene interno ("int. 1331"), se agrega después de una pausa (",") para que el teléfono lo marque solo */
function telefono(texto) {
  const digitos = texto.match(/^[\d.\-\s]+/)[0].replace(/\D/g, '');
  const interno = texto.match(/int\.\s*(\d+)/)?.[1];
  let numero;
  if (digitos.startsWith('0800')) numero = digitos;
  else if (digitos.startsWith('0')) numero = `+54${digitos.slice(1)}`;
  else if (digitos.length === 8) numero = `+5411${digitos}`;
  else if (digitos.length === 10 && digitos.startsWith('11')) numero = `+549${digitos}`;
  else numero = digitos;
  return interno ? `${numero},${interno}` : numero;
}

// "911 | 109" -> cada número corto es un enlace para llamar; lo que no es número ("SAME") queda como texto
function CodigoEmergencia({ codigo }) {
  return (
    <strong className="font-extrabold">
      {codigo.split(' | ').map((c, i) => (
        <span key={c}>
          {i > 0 && ' | '}
          {/^\d+$/.test(c) ? (
            <a href={`tel:${c}`} aria-label={`Llamar al ${c}`} className="hover:text-white hover:underline">
              {c}
            </a>
          ) : (
            c
          )}
        </span>
      ))}
    </strong>
  );
}

export default function Footer() {
  return (
    <footer className="bg-navy text-white mt-[50px]">
      <div className="max-w-[1180px] mx-auto grid grid-cols-[220px_repeat(3,1fr)] gap-8 py-11 px-6 pb-[34px] max-[900px]:grid-cols-2 max-[620px]:grid-cols-1">
        <div>
          <Link to="/">
            <img src={logo} alt="Malvinas Argentinas Municipio" className="h-14 w-auto" />
          </Link>
          <img src={logoMalvinas} alt="Las Malvinas son argentinas" className="h-[62px] w-auto mt-1.5 -ml-1.5" />
        </div>

        <div>
          <h2 className="m-0 mb-3.5 text-[13px] font-bold uppercase tracking-wide">Temas</h2>
          {TEMAS_FOOTER.map((t) => (
            <Link key={t.id} to={`/normas?tema=${t.id}`} className={linkClass}>
              {t.titulo}
            </Link>
          ))}
        </div>

        <div>
          <h2 className="m-0 mb-3.5 text-[13px] font-bold uppercase tracking-wide">Accesos de interés</h2>
          <Link to="/" className={linkClass}>
            Legislación Municipal
          </Link>
          <Link to="/normas" className={linkClass}>
            Todas las normas
          </Link>
          <Link to="/boletines" className={linkClass}>
            Digesto y Boletines Oficiales
          </Link>
          <Link to="/ayuda" className={linkClass}>
            Cómo leer una norma
          </Link>
          <Link to="/admin" className={linkClass}>
            Administración
          </Link>
        </div>

        <div>
          <h2 className="m-0 mb-3.5 text-[13px] font-bold uppercase tracking-wide">Nuestros contactos</h2>
          <div className="flex items-center gap-4 lg:-mr-5">
            <div>
              <a href="https://malvinasargentinas.gob.ar" target="_blank" rel="noopener noreferrer" className={`${linkClass} flex items-center gap-2`}>
                <IconSvg paths={contactIcons.web} size={29} strokeWidth={2.2} />
                malvinasargentinas.gob.ar
              </a>
              <a href={`tel:${telefono('4660-9000')}`} className={`${linkClass} flex items-center gap-2`}>
                <IconSvg paths={contactIcons.phone} size={29} strokeWidth={2.5} />
                4660-9000
              </a>
              <a
                href="https://wa.me/5491171208888"
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkClass} flex items-center gap-2`}
              >
                <IconSvg paths={contactIcons.phone} size={29} strokeWidth={2.5} />
                <span>
                  <strong className="font-bold text-white">Malvi</strong> 11 7120-8888
                </span>
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Av.+Pte.+Per%C3%B3n+4276"
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkClass} flex items-center gap-2`}
              >
                <IconSvg paths={contactIcons.pin} size={29} strokeWidth={2.5} />
                Av. Pte. Perón 4276
              </a>
            </div>
            <div className="flex flex-col items-center shrink-0 ml-auto">
              <span className="text-[13px] font-bold uppercase tracking-[0.12em] leading-none mb-1.5">Municipalidad</span>
              <img src={escudo} alt="Escudo de la Municipalidad de Malvinas Argentinas" className="w-[130px] h-auto" />
            </div>
          </div>
          <div className="flex gap-2.5 mt-3.5">
            {SOCIALS.map((s) => (
              <SocialIcon key={s.key} social={s} />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1180px] mx-auto flex items-start justify-between gap-6 py-7 px-6 pb-11 border-t border-white/15 flex-wrap max-[620px]:justify-start">
        {EMERGENCIAS.map((e) => (
          <div key={e.key} className="min-w-[170px]">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/35">
              <strong className="text-[16px] font-bold whitespace-nowrap">{e.label}</strong>
              <img src={`${import.meta.env.BASE_URL}icons/emergencias/${e.icono ?? `${e.key}.svg`}`} alt="" width={e.ancho ?? 45} height={45} className="shrink-0 object-contain" style={e.subir ? { transform: `translateY(-${e.subir}px)` } : undefined} />
            </div>
            <div className="text-[14px] leading-[1.8] text-white/90">
              {e.numeros.map((n, i) => (
                <div key={n}>
                  {i === 0 && <CodigoEmergencia codigo={e.codigo} />}{' '}
                  <a href={`tel:${telefono(n)}`} className="hover:text-white hover:underline">
                    {n}
                  </a>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </footer>
  );
}
