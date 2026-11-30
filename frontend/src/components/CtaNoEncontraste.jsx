import { Link } from 'react-router-dom';

export default function CtaNoEncontraste() {
  return (
    <div className="text-center mt-9">
      <p className="text-sm font-semibold text-ink mb-4">¿No encontraste la norma que buscabas?</p>
      <div className="flex justify-center gap-3.5 flex-wrap">
        <Link
          to="/normas"
          className="bg-navy hover:bg-navy-dark text-white py-2.5 px-6 rounded-lg text-[13.5px] font-semibold no-underline"
        >
          Buscar en todas las normas
        </Link>
        <a
          href="https://wa.me/5491171208888"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-navy hover:bg-navy-dark text-white py-2.5 px-6 rounded-lg text-[13.5px] font-semibold no-underline"
        >
          Hablá con Malvi
        </a>
      </div>
    </div>
  );
}
