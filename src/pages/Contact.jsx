import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Music2, Sliders, Instagram, Music } from 'lucide-react';
import PublicLayout from '../components/marketing/PublicLayout';
import WhatsAppIcon from '../components/marketing/WhatsAppIcon';
import { BRAND, ROUTES, buildWhatsAppUrl } from '../config/brand';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function Contact() {
  const { search } = useLocation();
  const withSearch = (pathname) => (search ? `${pathname}${search}` : pathname);

  useDocumentMeta({
    title: 'Contacto — Junior Lugo Producciones',
    description:
      'Escríbele directo a Junior Lugo por WhatsApp para cotizar producción musical o multitracks a medida.',
    canonicalPath: '/contact',
  });

  return (
    <PublicLayout>
      <section
        className="jl-hero"
        style={{
          paddingBottom: 'clamp(56px, 8vw, 100px)',
        }}
      >
        <div className="jl-container jl-container--narrow">
          <div
            className="jl-section-header jl-section-header--center"
            style={{ marginBottom: 'clamp(32px, 5vw, 48px)' }}
          >
            <p className="jl-eyebrow jl-enter jl-enter--1">
              <span className="jl-eyebrow__dot" aria-hidden="true" />
              Contacto directo
            </p>
            <h1 className="jl-h1 jl-h1--service jl-enter jl-enter--2">
              ¿Qué proyecto quieres{' '}
              <span className="jl-accent-text">empezar hoy?</span>
            </h1>
            <p className="jl-lead jl-enter jl-enter--3">
              Elige la opción que mejor describe lo que necesitas. Se abrirá
              WhatsApp con un mensaje listo para atenderte más rápido.
            </p>
          </div>

          <div className="jl-contact-grid jl-enter jl-enter--4">
            <article className="jl-card jl-card--highlight">
              <div className="jl-card__icon" aria-hidden="true">
                <Music2 size={21} />
              </div>
              <h2 className="jl-h3">Producción Musical</h2>
              <p className="jl-card__text">
                Producción integral, arreglos musicales, mezcla y masterización
                para tu sencillo, álbum o proyecto.
              </p>
              <div className="jl-card__foot" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <a
                  href={buildWhatsAppUrl('produccion', search)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jl-btn jl-btn--whatsapp jl-btn--full"
                >
                  <WhatsAppIcon size={18} />
                  Cotizar producción
                </a>
                <Link
                  to={withSearch(ROUTES.productionService)}
                  className="jl-btn jl-btn--ghost jl-btn--sm jl-btn--full"
                >
                  Ver detalles del servicio
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className="jl-card">
              <div className="jl-card__icon" aria-hidden="true">
                <Sliders size={21} />
              </div>
              <h2 className="jl-h3">Multitracks a Medida</h2>
              <p className="jl-card__text">
                Secuencias personalizadas en tu tono, BPM y estructura con stems
                WAV, click y guía listos para tocar en vivo.
              </p>
              <div className="jl-card__foot" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <a
                  href={buildWhatsAppUrl('multitracks', search)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jl-btn jl-btn--whatsapp jl-btn--full"
                >
                  <WhatsAppIcon size={18} />
                  Cotizar multitrack
                </a>
                <Link
                  to={withSearch(ROUTES.multitracksService)}
                  className="jl-btn jl-btn--ghost jl-btn--sm jl-btn--full"
                >
                  Ver detalles del servicio
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>

          <div
            style={{
              marginTop: 36,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div className="jl-btn-group" style={{ justifyContent: 'center' }}>
              <a
                href={BRAND.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--secondary jl-btn--sm"
              >
                <Instagram size={16} aria-hidden="true" />
                @juniorlug
              </a>
              <a
                href={BRAND.socials.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--secondary jl-btn--sm"
              >
                <Music size={15} aria-hidden="true" />
                @juniorlugoproducciones
              </a>
            </div>
            <p
              style={{
                fontSize: '0.8rem',
                color: 'var(--jl-text-muted)',
                margin: 0,
              }}
            >
              {BRAND.location} · Consulta nuestro{' '}
              <Link
                to={ROUTES.privacy}
                style={{ color: 'var(--jl-text-secondary)', textDecoration: 'underline' }}
              >
                aviso de privacidad
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
