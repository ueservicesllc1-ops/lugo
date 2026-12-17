import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Layers,
  Headphones,
  Sliders,
  Disc3,
  ShoppingBag,
  Users,
  Mic2,
  Music,
} from 'lucide-react';
import PublicLayout from '../components/marketing/PublicLayout';
import SectionHeader from '../components/marketing/SectionHeader';
import ProcessSteps from '../components/marketing/ProcessSteps';
import FaqAccordion from '../components/marketing/FaqAccordion';
import WhatsAppIcon from '../components/marketing/WhatsAppIcon';
import { ROUTES, buildWhatsAppUrl } from '../config/brand';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const DELIVERABLES = [
  {
    icon: Layers,
    title: 'Pistas separadas (Stems WAV)',
    description:
      'Cada instrumento viene en su propio canal de audio de alta calidad para que controles volúmenes o mutees lo que ya tocan tus músicos en vivo.',
  },
  {
    icon: Headphones,
    title: 'Click y guía sincronizados',
    description:
      'Metrónomo preciso y guía de voz con indicaciones claras de cada sección para que toda la banda entre y cambie sin perderse.',
  },
  {
    icon: Sliders,
    title: 'Tu tono, BPM y estructura',
    description:
      'No te adaptes a pistas genéricas. Programamos tu secuencia en la tonalidad exacta de tu cantante, con cortes, intros, finales o medleys.',
  },
  {
    icon: Disc3,
    title: 'Lista para cualquier plataforma',
    description:
      'Archivos ordenados, limpios y correctamente etiquetados para importar en minutos y ensayar sin dolores de cabeza.',
  },
];

const COMPATIBILITY = [
  'Ableton Live',
  'Prime / Loop Community',
  'Playback (MultiTracks)',
  'Lugo Stage',
  'MainStage / Logic Pro',
  'WAV 24-bit y MP3',
];

const AUDIENCES = [
  {
    icon: Mic2,
    title: 'Artistas y solistas',
    description:
      'Presenta un show con sonido de banda completa incluso cuando viajas con pocos músicos o en formato ligero.',
  },
  {
    icon: Users,
    title: 'Bandas y orquestas',
    description:
      'Refuerza metales, cuerdas, percusión, sintetizadores o coros manteniendo el control total sobre el escenario.',
  },
  {
    icon: Music,
    title: 'Iglesias y ministerios',
    description:
      'Secuencias fieles, sólidas y adaptadas al tono de tu equipo para ensayos ágiles y un sonido consistente cada domingo.',
  },
];

const STEPS = [
  {
    title: 'Envía tu referencia',
    description:
      'Compárteme por WhatsApp el link de la canción, el tono que necesitas y si lleva algún cambio de estructura o medley.',
  },
  {
    title: 'Cotización y fecha',
    description:
      'Reviso la complejidad del tema y te envío el precio exacto y el tiempo de entrega antes de empezar.',
  },
  {
    title: 'Producción y entrega',
    description:
      'Creo el multitrack a medida, revisamos detalles y te entrego la carpeta completa con stems, click y guía listos para tocar.',
  },
];

const BRIEF_ITEMS = [
  'Nombre de la canción y artista (o un enlace de YouTube / Spotify).',
  'Tono y BPM deseados (si no los sabes, te ayudo a confirmarlos).',
  'Si la quieres igual a la original o con cambios (medley, corte, final).',
  'Fecha en la que la necesitas lista para ensayar o tocar.',
];

const FAQS = [
  {
    question: '¿Cuál es la diferencia entre este servicio y la tienda?',
    answer:
      'En la tienda compras secuencias que ya están hechas y listas para descarga inmediata. En este servicio a medida, produzco el multitrack desde cero o adaptado específicamente a tu canción, tu tono, tus músicos y la estructura exacta que necesitas.',
  },
  {
    question: '¿En qué formatos recibo mi multitrack?',
    answer:
      'Recibes una carpeta ordenada con las pistas individuales (stems) en formato WAV de alta calidad, además de los canales de click y guía. También puedo incluir mezcla estéreo de referencia si la necesitas.',
  },
  {
    question: '¿Puedo pedir un medley, cambio de tono o versión especial?',
    answer:
      'Sí. Esa es precisamente la ventaja del servicio personalizado: adaptamos transiciones, tonalidades, repeticiones, intros o arreglos para que encajen con tu show.',
  },
  {
    question: '¿Qué géneros musicales trabajan?',
    answer:
      'Pop, balada, worship / música congregacional, salsa, cumbia, urbano, fusión latina y más. Si tienes una referencia clara, la podemos trabajar.',
  },
  {
    question: '¿Cuánto tarda la entrega y cuánto cuesta?',
    answer:
      'El precio y el tiempo dependen de la duración, la cantidad de instrumentos y si incluye cambios de arreglo o medley. Escríbeme por WhatsApp con tu referencia y te paso una cotización exacta.',
  },
];

export default function MultitracksService() {
  const { search } = useLocation();
  const whatsappUrl = buildWhatsAppUrl('multitracks', search);
  const withSearch = (pathname) => (search ? `${pathname}${search}` : pathname);

  useDocumentMeta({
    title: 'Multitracks a Medida — Junior Lugo Producciones',
    description:
      'Creamos secuencias y multitracks personalizados a tu tono y estructura. Stems WAV, click y guía listos para Ableton, Prime, Playback y Lugo Stage.',
    canonicalPath: '/servicios/multitracks',
  });

  return (
    <PublicLayout
      stickyWhatsApp={{
        href: whatsappUrl,
        label: 'Cotizar mi multitrack',
      }}
    >
      {/* HERO */}
      <section className="jl-service-hero">
        <div className="jl-container">
          <div className="jl-hero__grid">
            <div className="jl-hero__content">
              <Link to={withSearch(ROUTES.home)} className="jl-breadcrumb jl-enter">
                <ArrowLeft size={15} aria-hidden="true" />
                Volver al inicio
              </Link>

              <p className="jl-eyebrow jl-enter jl-enter--1">
                <span className="jl-eyebrow__dot" aria-hidden="true" />
                Servicio a medida · Por encargo
              </p>

              <h1 className="jl-h1 jl-h1--service jl-enter jl-enter--2">
                Multitracks a medida para tu{' '}
                <span className="jl-accent-text">canción o show en vivo.</span>
              </h1>

              <p className="jl-lead jl-enter jl-enter--3">
                Producimos tu secuencia exacta en tu tono, tempo y estructura.
                Pistas separadas en WAV, click y guía listos para sonar sólido
                en cualquier escenario.
              </p>

              <div className="jl-btn-group jl-enter jl-enter--4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jl-btn jl-btn--whatsapp jl-btn--lg"
                >
                  <WhatsAppIcon size={18} />
                  Cotizar mi multitrack
                </a>
                <a
                  href="#incluye"
                  className="jl-btn jl-btn--secondary jl-btn--lg"
                >
                  Ver qué incluye
                </a>
              </div>

              <p className="jl-hero-note jl-enter jl-enter--4">
                Sin crear cuenta · Cotización directa por WhatsApp
              </p>
            </div>

            <div className="jl-service-hero__media jl-enter jl-enter--2">
              <img
                src="/images/hero-multitracks-1200.webp"
                srcSet="/images/hero-multitracks-720.webp 720w, /images/hero-multitracks-1200.webp 1200w"
                sizes="(max-width: 959px) 100vw, 46vw"
                alt="Software de mezcla multipista mostrando canales y ondas de audio"
                width="1200"
                height="1200"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section
        id="incluye"
        className="jl-section jl-section--alt jl-anchor-target"
        aria-labelledby="incluye-heading"
      >
        <div className="jl-container">
          <SectionHeader
            eyebrow="Qué incluye la entrega"
            title="Todo organizado para que solo le des play"
            lead="Cada secuencia se prepara cuidando la calidad de los instrumentos, la dinámica y la sincronía con tu banda."
            headingId="incluye-heading"
          />

          <div className="jl-grid-2">
            {DELIVERABLES.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="jl-card">
                  <div className="jl-card__icon" aria-hidden="true">
                    <Icon size={21} />
                  </div>
                  <h3 className="jl-h3">{item.title}</h3>
                  <p className="jl-card__text">{item.description}</p>
                </article>
              );
            })}
          </div>

          <div style={{ marginTop: 28 }}>
            <p
              style={{
                fontSize: '0.84rem',
                color: 'var(--jl-text-muted)',
                margin: '0 0 12px',
                fontWeight: 500,
              }}
            >
              Compatible con:
            </p>
            <div className="jl-chip-row">
              {COMPATIBILITY.map((tool) => (
                <span key={tool} className="jl-chip">
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="jl-section jl-section--tight" aria-labelledby="para-quien-heading">
        <div className="jl-container">
          <SectionHeader
            eyebrow="Para quién es"
            title="Pensado para cualquier escenario"
            headingId="para-quien-heading"
          />
          <div className="jl-grid-3">
            {AUDIENCES.map((aud) => {
              const Icon = aud.icon;
              return (
                <article key={aud.title} className="jl-card">
                  <div className="jl-card__icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <h3 className="jl-h3">{aud.title}</h3>
                  <p className="jl-card__text">{aud.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section
        className="jl-section jl-section--alt"
        aria-labelledby="mt-proceso-heading"
      >
        <div className="jl-container">
          <SectionHeader
            eyebrow="Cómo pedir el tuyo"
            title="De tu referencia al escenario en 3 pasos"
            headingId="mt-proceso-heading"
          />
          <ProcessSteps steps={STEPS} />
        </div>
      </section>

      {/* WHAT TO SEND TO QUOTE */}
      <section className="jl-section" aria-labelledby="mt-brief-heading">
        <div className="jl-container">
          <div className="jl-brief-box">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p className="jl-eyebrow" style={{ margin: 0 }}>
                <span className="jl-eyebrow__dot" aria-hidden="true" />
                Ahorra tiempo al escribirme
              </p>
              <h2 id="mt-brief-heading" className="jl-h2">
                Qué enviarme para cotizarte rápido
              </h2>
              <ul className="jl-checklist">
                {BRIEF_ITEMS.map((item) => (
                  <li key={item}>
                    <Check
                      size={17}
                      className="jl-checklist__icon jl-checklist__icon--verified"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="jl-brief-box__cta">
              <h3 className="jl-h3">¿Listo para tu secuencia?</h3>
              <p className="jl-card__text">
                Al tocar el botón se abrirá WhatsApp con un mensaje listo para
                que solo agregues el nombre de tu canción.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--whatsapp jl-btn--lg jl-btn--full"
              >
                <WhatsAppIcon size={18} />
                Enviar detalles por WhatsApp
              </a>
              <p
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--jl-text-muted)',
                  margin: 0,
                  textAlign: 'center',
                }}
              >
                Atención directa · Consulta sin compromiso
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        className="jl-section jl-section--alt"
        aria-labelledby="mt-faq-heading"
      >
        <div className="jl-container jl-container--narrow">
          <SectionHeader
            eyebrow="Dudas frecuentes"
            title="Preguntas sobre multitracks a medida"
            align="center"
            headingId="mt-faq-heading"
          />
          <FaqAccordion items={FAQS} headingId="mt-faq-heading" />
        </div>
      </section>

      {/* SECONDARY ESCAPE HATCH TO READY-MADE STORE */}
      <section className="jl-section jl-section--tight">
        <div className="jl-container">
          <div className="jl-store-banner" style={{ marginTop: 0 }}>
            <div className="jl-store-banner__copy">
              <div className="jl-card__icon" aria-hidden="true">
                <ShoppingBag size={20} />
              </div>
              <div>
                <h2 className="jl-store-banner__title">
                  ¿Buscas una secuencia ya lista para descargar hoy mismo?
                </h2>
                <p className="jl-store-banner__desc">
                  Visita la tienda de catálogo con secuencias, stems y pistas
                  disponibles para compra y descarga inmediata.
                </p>
              </div>
            </div>
            <Link to={ROUTES.store} className="jl-btn jl-btn--secondary">
              Ir a la tienda
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
