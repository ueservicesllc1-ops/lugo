import React, { useEffect, useState } from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import WhatsAppIcon from './WhatsAppIcon';
import '../../styles/marketing.css';

export default function PublicLayout({
  children,
  stickyWhatsApp = null,
}) {
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    if (!stickyWhatsApp) return undefined;
    const handleScroll = () => {
      setShowSticky(window.scrollY > 360);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [stickyWhatsApp]);

  return (
    <div className={`jl-site ${stickyWhatsApp ? 'jl-has-sticky-wa' : ''}`}>
      <a href="#main-content" className="jl-skip-link">
        Saltar al contenido principal
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      {stickyWhatsApp && (
        <div
          className={`jl-sticky-wa ${showSticky ? 'jl-sticky-wa--visible' : ''}`}
          aria-hidden={!showSticky}
        >
          <a
            href={stickyWhatsApp.href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={showSticky ? 0 : -1}
            className="jl-btn jl-btn--whatsapp jl-btn--full"
          >
            <WhatsAppIcon size={18} />
            {stickyWhatsApp.label}
          </a>
        </div>
      )}
    </div>
  );
}
