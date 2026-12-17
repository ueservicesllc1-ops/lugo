import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Instagram, Music, X, Lock, ArrowUpRight } from 'lucide-react';
import { BRAND, ROUTES, buildWhatsAppUrl } from '../config/brand';
import WhatsAppIcon from './marketing/WhatsAppIcon';
import '../styles/marketing.css';

export default function Footer() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const whatsappHref = buildWhatsAppUrl('general', location.search);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pin === '2026') {
      sessionStorage.setItem('admin_authenticated', 'true');
      setShowPinModal(false);
      setPin('');
      navigate('/admin');
    } else {
      setPinError(true);
      setTimeout(() => setPinError(false), 1800);
    }
  };

  return (
    <>
      <footer className="jl-footer">
        <div className="jl-container">
          <div className="jl-footer__grid">
            <div>
              <Link to={ROUTES.home} className="jl-brand">
                <img
                  src="/logo.png"
                  alt=""
                  width="26"
                  height="26"
                  className="jl-brand__mark"
                  loading="lazy"
                />
                <span className="jl-brand__wordmark">
                  JUNIOR<span>LUGO</span>
                </span>
              </Link>
              <p className="jl-footer__desc">
                Producción musical, arreglos, mezcla, masterización y
                multitracks a medida para artistas, bandas e iglesias.
              </p>
              <div className="jl-footer__socials">
                <a
                  href={BRAND.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jl-footer__social-link"
                  aria-label="Instagram de Junior Lugo"
                >
                  <Instagram size={18} aria-hidden="true" />
                </a>
                <a
                  href={BRAND.socials.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jl-footer__social-link"
                  aria-label="TikTok de Junior Lugo"
                >
                  <Music size={17} aria-hidden="true" />
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jl-footer__social-link"
                  aria-label="WhatsApp de Junior Lugo"
                >
                  <WhatsAppIcon size={17} />
                </a>
              </div>
            </div>

            <div>
              <h2 className="jl-footer__heading">Servicios</h2>
              <ul className="jl-footer__list">
                <li>
                  <Link
                    to={ROUTES.productionService}
                    className="jl-footer__link"
                  >
                    Producción Musical
                  </Link>
                </li>
                <li>
                  <Link
                    to={ROUTES.multitracksService}
                    className="jl-footer__link"
                  >
                    Multitracks a Medida
                  </Link>
                </li>
                <li>
                  <Link
                    to={`${ROUTES.productionService}#arreglos`}
                    className="jl-footer__link"
                  >
                    Arreglos Musicales
                  </Link>
                </li>
                <li>
                  <Link
                    to={`${ROUTES.productionService}#mezcla`}
                    className="jl-footer__link"
                  >
                    Mezcla y Mastering
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="jl-footer__heading">Explorar</h2>
              <ul className="jl-footer__list">
                <li>
                  <Link to={ROUTES.store} className="jl-footer__link">
                    Tienda de Secuencias
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.portfolio} className="jl-footer__link">
                    Portafolio
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.biography} className="jl-footer__link">
                    Biografía
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.dashboard} className="jl-footer__link">
                    Mis Compras
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="jl-footer__heading">Contacto</h2>
              <ul className="jl-footer__list">
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="jl-footer__link"
                  >
                    WhatsApp Directo
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <Link to={ROUTES.contact} className="jl-footer__link">
                    Cotizar un proyecto
                  </Link>
                </li>
                <li>
                  <a
                    href={BRAND.musoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="jl-footer__link"
                  >
                    Créditos en Muso.ai
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
                <li style={{ color: 'var(--jl-text-muted)' }}>
                  {BRAND.location}
                </li>
              </ul>
            </div>
          </div>

          <div className="jl-footer__bottom">
            <p style={{ margin: 0 }}>
              © {new Date().getFullYear()} {BRAND.fullName}. Todos los derechos
              reservados. Potenciado por{' '}
              <a
                href="https://freedomlabs.dev"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--jl-text)', fontWeight: 600 }}
              >
                Freedom Labs
              </a>
            </p>
            <div className="jl-footer__bottom-meta">
              <Link to={ROUTES.privacy} className="jl-footer__link">
                Privacidad
              </Link>
              <Link to={ROUTES.terms} className="jl-footer__link">
                Términos
              </Link>
              <button
                type="button"
                className="jl-footer__admin-btn"
                onClick={() => setShowPinModal(true)}
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Admin PIN Modal (preserved for existing Admin workflow) */}
      {showPinModal && (
        <div
          className="jl-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jl-pin-title"
          onClick={() => {
            setShowPinModal(false);
            setPin('');
          }}
        >
          <div
            className={`jl-modal-card ${pinError ? 'jl-modal-card--shake' : ''}`}
            style={{ maxWidth: 380, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="jl-modal-close"
              onClick={() => {
                setShowPinModal(false);
                setPin('');
              }}
              aria-label="Cerrar acceso maestro"
            >
              <X size={18} aria-hidden="true" />
            </button>

            <div
              className="jl-card__icon"
              style={{ margin: '0 auto 18px', width: 52, height: 52, borderRadius: '50%' }}
            >
              <Lock size={22} aria-hidden="true" />
            </div>

            <h2 id="jl-pin-title" className="jl-h3" style={{ marginBottom: 6 }}>
              Acceso maestro
            </h2>
            <p
              style={{
                color: 'var(--jl-text-secondary)',
                fontSize: '0.88rem',
                margin: '0 0 24px',
              }}
            >
              Ingresa el PIN para acceder al panel de administración.
            </p>

            <form onSubmit={handlePinSubmit}>
              <input
                autoFocus
                type="password"
                inputMode="numeric"
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                aria-label="PIN de seguridad"
                className="jl-input"
                style={{
                  textAlign: 'center',
                  letterSpacing: '0.45em',
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  marginBottom: pinError ? 10 : 18,
                  borderColor: pinError ? '#ef4444' : undefined,
                }}
              />
              {pinError && (
                <p
                  role="alert"
                  style={{
                    color: '#f87171',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    margin: '0 0 14px',
                  }}
                >
                  PIN incorrecto
                </p>
              )}
              <button
                type="submit"
                className="jl-btn jl-btn--accent jl-btn--full"
              >
                Continuar
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
