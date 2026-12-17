import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShoppingBag,
  Sliders,
  Music2,
} from 'lucide-react';
import PublicLayout from '../components/marketing/PublicLayout';
import SectionHeader from '../components/marketing/SectionHeader';
import ProcessSteps from '../components/marketing/ProcessSteps';
import WhatsAppIcon from '../components/marketing/WhatsAppIcon';
import { BRAND, ROUTES, buildWhatsAppUrl } from '../config/brand';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const PROCESS_STEPS = [
  {
    title: 'Cuéntame qué necesitas',
    description:
      'Escríbeme por WhatsApp con tu idea, canción de referencia o maqueta. Sin formularios largos ni crear cuenta.',
  },
  {
    title: 'Propuesta clara y tiempos',
    description:
      'Defino contigo el alcance exacto, la cotización y la fecha de entrega antes de comenzar a producir.',
  },
  {
    title: 'Entrega lista para sonar',
    description:
      'Recibes tus archivos organizados y revisados, listos para publicar en plataformas o disparar en tu show en vivo.',
  },
];

export default function Landing() {
  const { search } = useLocation();

  useDocumentMeta({
    title: 'Junior Lugo — Producción Musical y Multitracks a Medida',
    description:
      'Productor musical y arreglista con más de 20 años de trayectoria. Servicios de producción integral, mezcla, mastering y multitracks a medida para artistas, bandas e iglesias.',
    canonicalPath: '/',
  });

  const withSearch = (pathname) => (search ? `${pathname}${search}` : pathname);

  return (
    <PublicLayout>
      {/* HERO */}
      <section className="jl-hero">
        <div className="jl-container">
          <div className="jl-hero__grid">
            <div className="jl-hero__content">
              <p className="jl-eyebrow jl-enter jl-enter--1">
                <span className="jl-eyebrow__dot" aria-hidden="true" />
                Productor Musical &amp; Arreglista · CDMX
              </p>

              <h1 className="jl-h1 jl-enter jl-enter--2">
                Producción musical y{' '}
                <span className="jl-accent-text">multitracks a medida</span>{' '}
                para tu proyecto.
              </h1>

              <p className="jl-lead jl-enter jl-enter--3">
                Más de 20 años ayudando a artistas, bandas e iglesias a sonar
                con nivel profesional, tanto en estudio como en el escenario.
              </p>

              <div className="jl-btn-group jl-enter jl-enter--4">
                <Link
                  to={withSearch(ROUTES.productionService)}
                  className="jl-btn jl-btn--primary jl-btn--lg"
                >
                  Servicios de producción
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link
                  to={withSearch(ROUTES.multitracksService)}
                  className="jl-btn jl-btn--secondary jl-btn--lg"
                >
                  Multitracks a medida
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>

              <div className="jl-trust-strip jl-enter jl-enter--4">
                <div>
                  <div className="jl-trust-stat__value">20+ años</div>
                  <div className="jl-trust-stat__label">
                    De trayectoria musical
                  </div>
                </div>
                <div>
                  <div className="jl-trust-stat__value">100% remoto</div>
                  <div className="jl-trust-stat__label">
                    Artistas en todo el mundo
                  </div>
                </div>
                <div>
                  <div className="jl-trust-stat__value">Muso.ai</div>
                  <div className="jl-trust-stat__label">
                    Créditos verificados
                  </div>
                </div>
              </div>
            </div>

            <div className="jl-hero__media jl-hero__media--portrait jl-enter jl-enter--2">
              <img
                src="/images/hero-junior-1600.webp"
                srcSet="/images/hero-junior-800.webp 800w, /images/hero-junior-1600.webp 1600w"
                sizes="(max-width: 959px) 100vw, 46vw"
                alt="Junior Lugo en su estudio de producción musical frente al teclado y consola"
                width="1600"
                height="1066"
                fetchPriority="high"
                decoding="async"
              />
              <div className="jl-hero__media-caption">
                <span>Junior Lugo · Estudio CDMX</span>
                <span>Producción · Arreglos · Secuencias</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TWO CORE SERVICES */}
      <section
        id="servicios"
        className="jl-section jl-section--alt jl-anchor-target"
        aria-labelledby="servicios-heading"
      >
        <div className="jl-container">
          <SectionHeader
            eyebrow="Qué puedo hacer por ti"
            title="Dos formas directas de trabajar juntos"
            lead="Elige el servicio que mejor encaja con lo que necesitas hoy. Cada página explica exactamente qué incluye, cómo trabajamos y cómo cotizar por WhatsApp."
            headingId="servicios-heading"
          />

          <div className="jl-pillars-grid">
            {/* Pillar 1: Production */}
            <article className="jl-pillar-card">
              <div className="jl-pillar-card__media">
                <img
                  src="/images/hero-studio-1200.webp"
                  srcSet="/images/hero-studio-720.webp 720w, /images/hero-studio-1200.webp 1200w"
                  sizes="(max-width: 819px) 100vw, 48vw"
                  alt="Estudio de grabación y producción musical"
                  width="1200"
                  height="1200"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="jl-pillar-card__body">
                <span className="jl-pillar-card__tag">
                  01 · Para tu lanzamiento
                </span>
                <h3 className="jl-h3">Servicios de Producción Musical</h3>
                <p className="jl-pillar-card__desc">
                  Ideal si tienes una canción, maqueta o grabación y quieres
                  llevarla a un sonido competitivo listo para Spotify y todas
                  las plataformas.
                </p>
                <ul className="jl-checklist">
                  <li>
                    <Check
                      size={17}
                      className="jl-checklist__icon"
                      aria-hidden="true"
                    />
                    <span>Producción integral: de la idea al máster final</span>
                  </li>
                  <li>
                    <Check
                      size={17}
                      className="jl-checklist__icon"
                      aria-hidden="true"
                    />
                    <span>Arreglos musicales y dirección artística a medida</span>
                  </li>
                  <li>
                    <Check
                      size={17}
                      className="jl-checklist__icon"
                      aria-hidden="true"
                    />
                    <span>Mezcla y masterización con claridad y pegada</span>
                  </li>
                </ul>
                <div className="jl-pillar-card__foot">
                  <Link
                    to={withSearch(ROUTES.productionService)}
                    className="jl-btn jl-btn--primary jl-btn--full"
                  >
                    <Music2 size={17} aria-hidden="true" />
                    Ver servicios de producción
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {/* Pillar 2: Custom Multitracks */}
            <article className="jl-pillar-card">
              <div className="jl-pillar-card__media">
                <img
                  src="/images/hero-multitracks-1200.webp"
                  srcSet="/images/hero-multitracks-720.webp 720w, /images/hero-multitracks-1200.webp 1200w"
                  sizes="(max-width: 819px) 100vw, 48vw"
                  alt="Sesión multipista con pistas separadas en mezclador profesional"
                  width="1200"
                  height="1200"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="jl-pillar-card__body">
                <span className="jl-pillar-card__tag">
                  02 · Para tocar en vivo
                </span>
                <h3 className="jl-h3">Multitracks y Secuencias a Medida</h3>
                <p className="jl-pillar-card__desc">
                  Ideal para artistas, bandas e iglesias que necesitan una
                  secuencia hecha exactamente a su tono, tempo y estructura.
                </p>
                <ul className="jl-checklist">
                  <li>
                    <Check
                      size={17}
                      className="jl-checklist__icon"
                      aria-hidden="true"
                    />
                    <span>Stems en WAV separados y perfectamente etiquetados</span>
                  </li>
                  <li>
                    <Check
                      size={17}
                      className="jl-checklist__icon"
                      aria-hidden="true"
                    />
                    <span>Click, guía y cortes según tu arreglo o medley</span>
                  </li>
                  <li>
                    <Check
                      size={17}
                      className="jl-checklist__icon"
                      aria-hidden="true"
                    />
                    <span>
                      Listos para Ableton, Prime, Playback o Lugo Stage
                    </span>
                  </li>
                </ul>
                <div className="jl-pillar-card__foot">
                  <Link
                    to={withSearch(ROUTES.multitracksService)}
                    className="jl-btn jl-btn--accent jl-btn--full"
                  >
                    <Sliders size={17} aria-hidden="true" />
                    Ver servicio de multitracks
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          </div>

          {/* Secondary Store Banner — clearly separated from custom service */}
          <div className="jl-store-banner">
            <div className="jl-store-banner__copy">
              <div className="jl-card__icon" aria-hidden="true">
                <ShoppingBag size={20} />
              </div>
              <div>
                <h3 className="jl-store-banner__title">
                  ¿Buscas una secuencia ya lista para descargar hoy?
                </h3>
                <p className="jl-store-banner__desc">
                  Si no necesitas un encargo personalizado, explora la tienda
                  online con multitracks, stems y pistas listas para descarga
                  inmediata.
                </p>
              </div>
            </div>
            <Link to={ROUTES.store} className="jl-btn jl-btn--secondary">
              Explorar tienda
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="jl-section" aria-labelledby="proceso-heading">
        <div className="jl-container">
          <SectionHeader
            eyebrow="Proceso simple"
            title="Cómo empezamos tu proyecto"
            lead="Sin pasos confusos ni vueltas innecesarias. Todo se coordina de forma directa con Junior."
            headingId="proceso-heading"
          />
          <ProcessSteps steps={PROCESS_STEPS} />
        </div>
      </section>

      {/* CREDITS & TRAJECTORY */}
      <section
        id="creditos"
        className="jl-section jl-section--alt jl-anchor-target"
        aria-labelledby="creditos-heading"
      >
        <div className="jl-container">
          <div className="jl-credits-card">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p className="jl-eyebrow jl-eyebrow--verified" style={{ margin: 0 }}>
                <span className="jl-eyebrow__dot" aria-hidden="true" />
                Trayectoria y créditos verificados
              </p>
              <h2 id="creditos-heading" className="jl-h2">
                Experiencia real en estudio y en grandes escenarios.
              </h2>
              <p className="jl-lead">
                Pianista, tecladista, arreglista y productor radicado en la
                Ciudad de México. Ha colaborado como músico con proyectos de
                alcance internacional como Adolescentes Orquesta y Carlos Baute,
                dominando pop, balada, worship, salsa, cumbia, urbano y fusión
                latina.
              </p>
            </div>

            <div className="jl-credits-card__actions">
              <a
                href={BRAND.musoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--primary jl-btn--full"
              >
                Ver créditos en Muso.ai
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <Link
                to={ROUTES.portfolio}
                className="jl-btn jl-btn--secondary jl-btn--full"
              >
                Escuchar portafolio
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                to={ROUTES.biography}
                className="jl-btn jl-btn--ghost jl-btn--full"
              >
                Conocer más sobre Junior
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="jl-section" aria-labelledby="cta-final-heading">
        <div className="jl-container">
          <div className="jl-cta-panel">
            <p className="jl-eyebrow" style={{ margin: 0 }}>
              <span className="jl-eyebrow__dot" aria-hidden="true" />
              Contacto directo
            </p>
            <h2 id="cta-final-heading" className="jl-h2">
              ¿Tienes una canción o fecha en puerta?
            </h2>
            <p className="jl-lead">
              Escríbeme directo por WhatsApp y te ayudo a elegir la mejor opción
              para tu proyecto o presentación.
            </p>
            <div className="jl-btn-group" style={{ justifyContent: 'center', marginTop: 8 }}>
              <a
                href={buildWhatsAppUrl('produccion', search)}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--whatsapp jl-btn--lg"
              >
                <WhatsAppIcon size={18} />
                Cotizar producción
              </a>
              <a
                href={buildWhatsAppUrl('multitracks', search)}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--secondary jl-btn--lg"
              >
                <WhatsAppIcon size={18} />
                Cotizar multitrack
              </a>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
