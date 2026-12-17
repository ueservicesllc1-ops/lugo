import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Mic2,
  Music,
  SlidersHorizontal,
} from 'lucide-react';
import PublicLayout from '../components/marketing/PublicLayout';
import SectionHeader from '../components/marketing/SectionHeader';
import ProcessSteps from '../components/marketing/ProcessSteps';
import FaqAccordion from '../components/marketing/FaqAccordion';
import WhatsAppIcon from '../components/marketing/WhatsAppIcon';
import { BRAND, ROUTES, buildWhatsAppUrl } from '../config/brand';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const SERVICES = [
  {
    id: 'integral',
    badge: 'Más completo',
    highlight: true,
    icon: Mic2,
    title: 'Producción Integral',
    audience: 'Ideal si tienes la idea o maqueta y quieres el tema terminado.',
    description:
      'Acompaño tu canción de principio a fin: desde definir el rumbo musical hasta entregarte el máster final listo para publicar.',
    items: [
      'Dirección artística y arreglo musical completo',
      'Programación y grabación de instrumentación',
      'Edición, limpieza y afinación vocal',
      'Mezcla y masterización para plataformas',
    ],
    ctaLabel: 'Cotizar producción integral',
    whatsappKey: 'produccionIntegral',
  },
  {
    id: 'arreglos',
    badge: null,
    highlight: false,
    icon: Music,
    title: 'Arreglos Musicales',
    audience: 'Ideal si ya tienes la melodía y buscas vestirla con carácter.',
    description:
      'Creamos una base musical a la medida de tu voz y tu mensaje, respetando tu esencia mientras elevamos el impacto y la dinámica del tema.',
    items: [
      'Análisis armónico y estructura dinámica',
      'Orquestación: pianos, cuerdas, metales y sintes',
      'Baterías, bajos y guitarras a medida',
      'Entrega de pistas / stems organizadas',
    ],
    ctaLabel: 'Cotizar arreglos',
    whatsappKey: 'arreglos',
  },
  {
    id: 'mezcla',
    badge: null,
    highlight: false,
    icon: SlidersHorizontal,
    title: 'Mezcla y Mastering',
    audience: 'Ideal si ya grabaste tu canción y necesitas claridad y fuerza.',
    description:
      'Pulimos cada pista con balance tonal, profundidad y control de dinámica para que tu música suene consistente en audífonos, autos y streaming.',
    items: [
      'Balance, ecualización y compresión detallada',
      'Profundidad espacial y cohesión profesional',
      'Volumen competitivo para Spotify y Apple Music',
      'Entrega en WAV de alta resolución y MP3',
    ],
    ctaLabel: 'Cotizar mezcla y máster',
    whatsappKey: 'mezclaMastering',
  },
];

const GENRES = [
  'Pop',
  'Balada',
  'Worship / Congregacional',
  'Salsa',
  'Cumbia',
  'Urbano',
  'Electrónica',
  'Jazz y fusión latina',
];

const STEPS = [
  {
    title: 'Escucho tu idea',
    description:
      'Me envías una nota de voz, maqueta o tus pistas grabadas por WhatsApp junto con 1 o 2 referencias de sonido.',
  },
  {
    title: 'Propuesta y plan',
    description:
      'Te indico el servicio recomendado, la inversión exacta, los entregables incluidos y las fechas de avance.',
  },
  {
    title: 'Producción y ajustes',
    description:
      'Trabajamos la canción con avances claros para que escuches y revises hasta sentirte 100% conforme.',
  },
  {
    title: 'Entrega final lista',
    description:
      'Recibes el máster final y los archivos acordados listos para subir a distribuidoras, YouTube o presentar en vivo.',
  },
];

const BRIEF_ITEMS = [
  'Qué servicio te interesa (o dime tu etapa y te oriento).',
  'Una nota de voz, maqueta o enlace a tus pistas grabadas.',
  '1 o 2 canciones de referencia que reflejen el sonido que buscas.',
  'Fecha tentativa en la que planeas lanzar o grabar.',
];

const FAQS = [
  {
    question: '¿Puedo trabajar contigo si solo tengo una nota de voz del celular?',
    answer:
      'Sí. Muchos proyectos arrancan con una simple nota de voz o guitarra y voz. Con eso definimos tono, estilo y dirección para construir toda la producción integral alrededor de tu canción.',
  },
  {
    question: 'No vivo en la Ciudad de México, ¿cómo trabajamos a distancia?',
    answer:
      'Todo el proceso funciona 100% remoto con artistas de América Latina, Estados Unidos y España. Compartimos referencias, pistas y revisiones por la nube y coordinamos cada paso directamente.',
  },
  {
    question: '¿Incluye revisiones antes de la entrega final?',
    answer:
      'Sí. Antes de cerrar el proyecto revisamos juntos la mezcla o el arreglo para ajustar detalles y asegurar que el resultado refleje tu visión.',
  },
  {
    question: '¿Qué pasa si no estoy seguro de qué servicio elegir?',
    answer:
      'No te preocupes. Escríbeme por WhatsApp contándome qué tienes grabado hoy y cuál es tu objetivo, y te recomiendo exactamente la opción que te conviene sin pagar de más.',
  },
];

export default function ProductionService() {
  const { search } = useLocation();
  const generalProdUrl = buildWhatsAppUrl('produccion', search);
  const withSearch = (pathname) => (search ? `${pathname}${search}` : pathname);

  useDocumentMeta({
    title: 'Servicios de Producción Musical — Junior Lugo',
    description:
      'Producción integral, arreglos musicales, mezcla y masterización para artistas, bandas y proyectos internacionales.',
    canonicalPath: '/servicios/produccion',
  });

  return (
    <PublicLayout
      stickyWhatsApp={{
        href: generalProdUrl,
        label: 'Cotizar mi proyecto',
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
                Producción Musical · 20+ años de trayectoria
              </p>

              <h1 className="jl-h1 jl-h1--service jl-enter jl-enter--2">
                Lleva tu canción a un{' '}
                <span className="jl-accent-text">sonido de estudio real.</span>
              </h1>

              <p className="jl-lead jl-enter jl-enter--3">
                Desde una nota de voz hasta un máster competitivo listo para
                plataformas. Producción integral, arreglos musicales, mezcla y
                masterización trabajados de forma directa contigo.
              </p>

              <div className="jl-btn-group jl-enter jl-enter--4">
                <a
                  href={generalProdUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jl-btn jl-btn--whatsapp jl-btn--lg"
                >
                  <WhatsAppIcon size={18} />
                  Cotizar mi proyecto
                </a>
                <a
                  href="#servicios"
                  className="jl-btn jl-btn--secondary jl-btn--lg"
                >
                  Ver servicios
                </a>
              </div>

              <p className="jl-hero-note jl-enter jl-enter--4">
                Trabajo remoto desde CDMX · Sin crear cuenta
              </p>
            </div>

            <div className="jl-service-hero__media jl-enter jl-enter--2">
              <img
                src="/images/hero-studio-1200.webp"
                srcSet="/images/hero-studio-720.webp 720w, /images/hero-studio-1200.webp 1200w"
                sizes="(max-width: 959px) 100vw, 46vw"
                alt="Sala de grabación con instrumentos acústicos y equipo de estudio"
                width="1200"
                height="1200"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3 PRODUCTION SERVICES */}
      <section
        id="servicios"
        className="jl-section jl-section--alt jl-anchor-target"
        aria-labelledby="prod-servicios-heading"
      >
        <div className="jl-container">
          <SectionHeader
            eyebrow="Servicios disponibles"
            title="Elige el nivel de apoyo que tu canción necesita"
            lead="Cada botón abre WhatsApp con el servicio seleccionado para darte una cotización rápida y precisa."
            headingId="prod-servicios-heading"
          />

          <div className="jl-grid-3">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.id}
                  id={service.id}
                  className={`jl-card jl-anchor-target ${
                    service.highlight ? 'jl-card--highlight' : ''
                  }`}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div className="jl-card__icon" aria-hidden="true">
                      <Icon size={21} />
                    </div>
                    {service.badge && (
                      <span className="jl-badge-inline">{service.badge}</span>
                    )}
                  </div>

                  <h3 className="jl-h3">{service.title}</h3>
                  <p className="jl-card__meta">{service.audience}</p>
                  <p className="jl-card__text">{service.description}</p>

                  <hr className="jl-card__divider" />

                  <ul className="jl-checklist">
                    {service.items.map((item) => (
                      <li key={item}>
                        <Check
                          size={16}
                          className="jl-checklist__icon"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="jl-card__foot">
                    <a
                      href={buildWhatsAppUrl(service.whatsappKey, search)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`jl-btn jl-btn--full ${
                        service.highlight
                          ? 'jl-btn--whatsapp'
                          : 'jl-btn--secondary'
                      }`}
                    >
                      <WhatsAppIcon size={17} />
                      {service.ctaLabel}
                    </a>
                  </div>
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
              Géneros y estilos frecuentes:
            </p>
            <div className="jl-chip-row">
              {GENRES.map((genre) => (
                <span key={genre} className="jl-chip">
                  {genre}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="jl-section" aria-labelledby="prod-proceso-heading">
        <div className="jl-container">
          <SectionHeader
            eyebrow="Cómo trabajamos"
            title="Un proceso claro desde el primer mensaje"
            headingId="prod-proceso-heading"
          />
          <ProcessSteps steps={STEPS} />
        </div>
      </section>

      {/* REAL PROOF — PORTFOLIO & MUSO.AI */}
      <section
        className="jl-section jl-section--alt jl-section--tight"
        aria-labelledby="prod-prueba-heading"
      >
        <div className="jl-container">
          <div className="jl-credits-card">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <p className="jl-eyebrow jl-eyebrow--verified" style={{ margin: 0 }}>
                <span className="jl-eyebrow__dot" aria-hidden="true" />
                Escucha trabajos reales
              </p>
              <h2 id="prod-prueba-heading" className="jl-h2">
                Portafolio y créditos verificados
              </h2>
              <p className="jl-lead">
                Antes de decidir, revisa producciones publicadas y mi historial
                oficial de créditos con artistas e intérpretes internacionales
                en Muso.ai.
              </p>
            </div>
            <div className="jl-credits-card__actions">
              <Link
                to={ROUTES.portfolio}
                className="jl-btn jl-btn--primary jl-btn--full"
              >
                Ver portafolio de producciones
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a
                href={BRAND.musoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--secondary jl-btn--full"
              >
                Ver créditos en Muso.ai
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT TO SEND */}
      <section className="jl-section" aria-labelledby="prod-brief-heading">
        <div className="jl-container">
          <div className="jl-brief-box">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p className="jl-eyebrow" style={{ margin: 0 }}>
                <span className="jl-eyebrow__dot" aria-hidden="true" />
                Para cotizarte hoy
              </p>
              <h2 id="prod-brief-heading" className="jl-h2">
                Qué enviarme por WhatsApp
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
              <h3 className="jl-h3">Hablemos de tu canción</h3>
              <p className="jl-card__text">
                Cuéntame tu idea o mándame tu maqueta. Te respondo con la mejor
                ruta y una cotización a tu medida.
              </p>
              <a
                href={generalProdUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--whatsapp jl-btn--lg jl-btn--full"
              >
                <WhatsAppIcon size={18} />
                Escribir por WhatsApp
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
        aria-labelledby="prod-faq-heading"
      >
        <div className="jl-container jl-container--narrow">
          <SectionHeader
            eyebrow="Dudas frecuentes"
            title="Preguntas sobre producción musical"
            align="center"
            headingId="prod-faq-heading"
          />
          <FaqAccordion items={FAQS} headingId="prod-faq-heading" />
        </div>
      </section>
    </PublicLayout>
  );
}
