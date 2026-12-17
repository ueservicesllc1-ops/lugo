import React, { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth, db, storage } from '../firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  ShoppingCart,
  X,
  ArrowUpRight,
  Globe,
  LogOut,
  Menu,
  Camera,
  User,
} from 'lucide-react';
import {
  BRAND,
  ROUTES,
  buildWhatsAppUrl,
  isInAppBrowser,
} from '../config/brand';
import WhatsAppIcon from './marketing/WhatsAppIcon';
import '../styles/marketing.css';

const NAV_LINKS = [
  { label: 'Inicio', to: ROUTES.home, match: (p) => p === '/' },
  {
    label: 'Producción',
    to: ROUTES.productionService,
    match: (p) =>
      p.startsWith('/servicios/produccion') ||
      p === '/produccion' ||
      p === '/produccion-integral' ||
      p === '/mezcla-y-mastering' ||
      p === '/arreglos-musicales',
  },
  {
    label: 'Multitracks',
    to: ROUTES.multitracksService,
    match: (p) =>
      p.startsWith('/servicios/multitracks') ||
      p === '/secuencias' ||
      p === '/multitracks',
  },
  { label: 'Tienda', to: ROUTES.store, match: (p) => p.startsWith('/store') },
  {
    label: 'Portafolio',
    to: ROUTES.portfolio,
    match: (p) => p.startsWith('/portfolio'),
  },
  {
    label: 'Contacto',
    to: ROUTES.contact,
    match: (p) => p.startsWith('/contact'),
  },
];

function readCartCount() {
  try {
    const raw = localStorage.getItem(BRAND.cartStorageKey);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function subscribeCart(callback) {
  const handleStorage = (event) => {
    if (!event.key || event.key === BRAND.cartStorageKey) callback();
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener(BRAND.cartUpdatedEvent, callback);
  window.addEventListener('focus', callback);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(BRAND.cartUpdatedEvent, callback);
    window.removeEventListener('focus', callback);
  };
}

export default function Navbar({ cartCount }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [dropdownRoute, setDropdownRoute] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const localCartCount = useSyncExternalStore(
    subscribeCart,
    readCartCount,
    () => 0
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  const routeKey = `${location.pathname}${location.hash}`;
  const showDropdown = dropdownRoute === routeKey;
  const setShowDropdown = useCallback(
    (next) => {
      setDropdownRoute((prev) => {
        const isOpen = prev === routeKey;
        const shouldOpen = typeof next === 'function' ? next(isOpen) : next;
        return shouldOpen ? routeKey : null;
      });
    },
    [routeKey]
  );

  const drawerRef = useRef(null);
  const sheetRef = useRef(null);
  const closeTimerRef = useRef(null);
  const userMenuRef = useRef(null);

  // Global Auth Modal States
  const [showLoginPanel, setShowLoginPanel] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const avatarInputRef = useRef(null);

  const inAppBrowser = isInAppBrowser();
  const whatsappHref = buildWhatsAppUrl('general', location.search);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setCurrentUser(null);
        return;
      }
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          const nameParts = (user.displayName || '').split(' ');
          const derivedFirst = nameParts[0] || 'Usuario';
          const derivedLast = nameParts.slice(1).join(' ') || '';
          await setDoc(
            userRef,
            {
              firstName: derivedFirst,
              lastName: derivedLast,
              displayName: user.displayName || derivedFirst,
              email: user.email || '',
              photoURL: user.photoURL || null,
              planId: 'free',
              createdAt: serverTimestamp(),
            },
            { merge: true }
          );
          setCurrentUser({
            ...user,
            displayName: user.displayName || derivedFirst,
          });
        } else {
          const userData = userSnap.data();
          setCurrentUser({
            ...user,
            displayName:
              userData.displayName ||
              (userData.firstName
                ? `${userData.firstName} ${userData.lastName || ''}`.trim()
                : user.displayName),
          });
        }
      } catch (e) {
        console.error('Error sync user in Firestore:', e);
        setCurrentUser(user);
      }
    });

    return () => unsubscribe();
  }, []);

  // Scroll listener (passive)
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close user dropdown on outside click or Escape
  useEffect(() => {
    if (!showDropdown) return undefined;
    const handlePointerDown = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setShowDropdown(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showDropdown, setShowDropdown]);

  // Native <dialog> mobile drawer controls
  const openDrawer = useCallback(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!dialog.open) {
      dialog.showModal();
    }
    requestAnimationFrame(() => {
      dialog.setAttribute('data-open', 'true');
      setDrawerOpen(true);
    });
  }, []);

  const closeDrawer = useCallback((immediate = false) => {
    const dialog = drawerRef.current;
    if (!dialog || !dialog.open) {
      setDrawerOpen(false);
      return;
    }
    setDrawerOpen(false);
    dialog.setAttribute('data-open', 'false');

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (immediate || prefersReduced) {
      dialog.close();
      return;
    }

    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      if (dialog.open) dialog.close();
      closeTimerRef.current = null;
    }, 340);
  }, []);

  // Sync React drawerOpen with native <dialog> close event and close DOM dialog on route change
  useEffect(() => {
    const dialog = drawerRef.current;
    if (dialog?.open) {
      dialog.setAttribute('data-open', 'false');
      dialog.close();
    }
  }, [routeKey]);

  // Close auth modal on Escape
  useEffect(() => {
    if (!showLoginPanel) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setShowLoginPanel(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [showLoginPanel]);

  // Cleanup timer & object URL on unmount
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openAuthModal = (loginMode) => {
    closeDrawer(true);
    setShowDropdown(false);
    setErrorMsg('');
    setStatusMsg('');
    setIsLogin(loginMode);
    setShowLoginPanel(true);
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        if (password !== confirmPassword) {
          setErrorMsg('Las contraseñas no coinciden.');
          return;
        }
        const userCred = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        const fullName = `${firstName} ${lastName}`.trim();

        let photoURL = null;
        if (avatarFile) {
          const avatarRef = ref(storage, `avatars/${userCred.user.uid}`);
          await uploadBytes(avatarRef, avatarFile);
          photoURL = await getDownloadURL(avatarRef);
        }

        await updateProfile(userCred.user, {
          displayName: fullName,
          ...(photoURL && { photoURL }),
        });

        await setDoc(
          doc(db, 'users', userCred.user.uid),
          {
            firstName,
            lastName,
            displayName: fullName,
            email,
            ...(photoURL && { photoURL }),
            planId: 'free',
            createdAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
      setShowLoginPanel(false);
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setFirstName('');
      setLastName('');
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (error) {
      console.error('Auth error:', error);
      setErrorMsg(error.message);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setErrorMsg('Por favor, ingresa tu correo electrónico primero.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setErrorMsg('');
      setStatusMsg(
        'Te enviamos un correo para restablecer tu contraseña. Revisa tu bandeja.'
      );
    } catch (error) {
      console.error('Reset Password Error:', error);
      setErrorMsg('Error al enviar el correo: ' + error.message);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg('');
    setStatusMsg('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setShowLoginPanel(false);
    } catch (error) {
      console.error('Google Auth error:', error);
      if (
        inAppBrowser ||
        error.code === 'auth/popup-blocked' ||
        error.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        setErrorMsg(
          'El navegador de esta app bloquea el inicio con Google. Usa tu correo y contraseña o abre la página en Chrome/Safari.'
        );
      } else {
        setErrorMsg(error.message);
      }
    }
  };

  const finalCartCount = cartCount !== undefined ? cartCount : localCartCount;
  const userInitial = (
    currentUser?.displayName ||
    currentUser?.email ||
    'U'
  )[0].toUpperCase();

  const withSearch = (pathname) =>
    location.search ? `${pathname}${location.search}` : pathname;

  return (
    <>
      <header className={`jl-nav ${scrolled ? 'jl-nav--scrolled' : ''}`}>
        <div className="jl-nav__inner">
          <Link
            to={withSearch(ROUTES.home)}
            className="jl-brand"
            aria-label="Junior Lugo Producciones — Inicio"
          >
            <img
              src="/logo.png"
              alt=""
              width="28"
              height="28"
              className="jl-brand__mark"
            />
            <span className="jl-brand__wordmark">
              JUNIOR<span>LUGO</span>
            </span>
          </Link>

          <nav aria-label="Principal">
            <ul className="jl-nav__links">
              {NAV_LINKS.map((item) => {
                const isActive = item.match(location.pathname);
                return (
                  <li key={item.to}>
                    <Link
                      to={withSearch(item.to)}
                      className="jl-nav__link"
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="jl-nav__actions">
            <div className="jl-nav__auth-desktop">
              {currentUser ? (
                <div className="jl-user-menu" ref={userMenuRef}>
                  <button
                    type="button"
                    className="jl-avatar-btn"
                    onClick={() => setShowDropdown((v) => !v)}
                    aria-expanded={showDropdown}
                    aria-label="Cuenta de usuario"
                  >
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.displayName || 'Perfil'}
                      />
                    ) : (
                      userInitial
                    )}
                  </button>

                  {showDropdown && (
                    <div className="jl-user-dropdown">
                      <div className="jl-user-dropdown__head">
                        <div className="jl-user-dropdown__name">
                          {currentUser.displayName ||
                            currentUser.email?.split('@')[0]}
                        </div>
                        <div className="jl-user-dropdown__email">
                          {currentUser.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="jl-user-dropdown__item"
                        onClick={() => navigate(ROUTES.dashboard)}
                      >
                        <Globe size={16} aria-hidden="true" />
                        Nube principal
                      </button>
                      <button
                        type="button"
                        className="jl-user-dropdown__item"
                        onClick={() => navigate(ROUTES.store)}
                      >
                        <ShoppingCart size={16} aria-hidden="true" />
                        Tienda de secuencias
                      </button>
                      <button
                        type="button"
                        className="jl-user-dropdown__item jl-user-dropdown__item--danger"
                        onClick={() => {
                          auth.signOut();
                          setShowDropdown(false);
                        }}
                      >
                        <LogOut size={16} aria-hidden="true" />
                        Cerrar sesión
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="jl-btn jl-btn--ghost jl-btn--sm"
                  onClick={() => openAuthModal(true)}
                >
                  <User size={15} aria-hidden="true" />
                  Entrar
                </button>
              )}
            </div>

            <Link
              to={ROUTES.checkout}
              className="jl-icon-btn"
              aria-label={
                finalCartCount > 0
                  ? `Carrito de compras, ${finalCartCount} artículo${finalCartCount === 1 ? '' : 's'}`
                  : 'Carrito de compras'
              }
            >
              <ShoppingCart size={20} aria-hidden="true" />
              {finalCartCount > 0 && (
                <span className="jl-cart-badge" aria-hidden="true">
                  {finalCartCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              className="jl-icon-btn jl-nav__menu-btn"
              onClick={openDrawer}
              aria-label="Abrir menú de navegación"
              aria-expanded={drawerOpen}
              aria-controls="jl-mobile-drawer"
            >
              <Menu size={22} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Native <dialog> Navigation Drawer (mobile) */}
      <dialog
        ref={drawerRef}
        id="jl-mobile-drawer"
        className="jl-drawer"
        aria-label="Menú de navegación"
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target)) {
            closeDrawer();
          }
        }}
        onClose={() => {
          drawerRef.current?.setAttribute('data-open', 'false');
          setDrawerOpen(false);
        }}
        onCancel={(e) => {
          if (e.cancelable) {
            e.preventDefault();
            closeDrawer();
          }
        }}
      >
        <div ref={sheetRef} className="jl-drawer__sheet">
          <div className="jl-drawer__header">
            <Link
              to={withSearch(ROUTES.home)}
              className="jl-brand"
              onClick={() => closeDrawer(true)}
            >
              <img
                src="/logo.png"
                alt=""
                width="26"
                height="26"
                className="jl-brand__mark"
              />
              <span className="jl-brand__wordmark">
                JUNIOR<span>LUGO</span>
              </span>
            </Link>
            <button
              type="button"
              className="jl-icon-btn"
              onClick={() => closeDrawer()}
              aria-label="Cerrar menú"
              autoFocus
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>

          <nav className="jl-drawer__body" aria-label="Navegación móvil">
            <div>
              <p className="jl-drawer__group-label">Servicios</p>
              <Link
                to={withSearch(ROUTES.productionService)}
                className="jl-drawer__service-link"
                onClick={() => closeDrawer(true)}
                aria-current={
                  location.pathname.startsWith('/servicios/produccion')
                    ? 'page'
                    : undefined
                }
              >
                <span>
                  <span className="jl-drawer__service-title">
                    Producción Musical
                  </span>
                  <span className="jl-drawer__service-desc">
                    Integral, arreglos, mezcla y máster
                  </span>
                </span>
                <ArrowUpRight size={18} color="#00A3FF" aria-hidden="true" />
              </Link>
              <Link
                to={withSearch(ROUTES.multitracksService)}
                className="jl-drawer__service-link"
                onClick={() => closeDrawer(true)}
                aria-current={
                  location.pathname.startsWith('/servicios/multitracks')
                    ? 'page'
                    : undefined
                }
              >
                <span>
                  <span className="jl-drawer__service-title">
                    Multitracks a Medida
                  </span>
                  <span className="jl-drawer__service-desc">
                    Secuencias exactas para tu show en vivo
                  </span>
                </span>
                <ArrowUpRight size={18} color="#00A3FF" aria-hidden="true" />
              </Link>
            </div>

            <div>
              <p className="jl-drawer__group-label">Explorar</p>
              <ul className="jl-drawer__list">
                {[
                  { label: 'Inicio', to: ROUTES.home },
                  { label: 'Tienda de Secuencias', to: ROUTES.store },
                  { label: 'Portafolio', to: ROUTES.portfolio },
                  { label: 'Biografía', to: ROUTES.biography },
                  { label: 'Contacto', to: ROUTES.contact },
                ].map((item) => {
                  const active =
                    item.to === '/'
                      ? location.pathname === '/'
                      : location.pathname.startsWith(item.to);
                  return (
                    <li key={item.to}>
                      <Link
                        to={withSearch(item.to)}
                        className="jl-drawer__link"
                        onClick={() => closeDrawer(true)}
                        aria-current={active ? 'page' : undefined}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="jl-drawer__footer">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="jl-btn jl-btn--whatsapp jl-btn--full"
              >
                <WhatsAppIcon size={18} />
                Hablar por WhatsApp
              </a>

              {currentUser ? (
                <div className="jl-drawer__auth-row">
                  <Link
                    to={ROUTES.dashboard}
                    className="jl-btn jl-btn--secondary jl-btn--sm"
                    onClick={() => closeDrawer(true)}
                  >
                    Mi nube
                  </Link>
                  <button
                    type="button"
                    className="jl-btn jl-btn--ghost jl-btn--sm"
                    onClick={() => {
                      auth.signOut();
                      closeDrawer(true);
                    }}
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <div className="jl-drawer__auth-row">
                  <button
                    type="button"
                    className="jl-btn jl-btn--secondary jl-btn--sm"
                    onClick={() => openAuthModal(true)}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    className="jl-btn jl-btn--ghost jl-btn--sm"
                    onClick={() => openAuthModal(false)}
                  >
                    Registrarse
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      </dialog>

      {/* Auth Modal */}
      {showLoginPanel && (
        <div
          className="jl-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jl-auth-title"
          onClick={() => setShowLoginPanel(false)}
        >
          <div className="jl-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="jl-modal-close"
              onClick={() => setShowLoginPanel(false)}
              aria-label="Cerrar ventana"
            >
              <X size={18} aria-hidden="true" />
            </button>

            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <img
                src="/logo.png"
                alt=""
                width="36"
                height="36"
                style={{ margin: '0 auto 12px', objectFit: 'contain' }}
              />
              <h2
                id="jl-auth-title"
                className="jl-h3"
                style={{ marginBottom: 6 }}
              >
                {isLogin ? 'Bienvenido de nuevo' : 'Crea tu cuenta gratis'}
              </h2>
              <p
                style={{
                  color: 'var(--jl-text-secondary)',
                  fontSize: '0.88rem',
                  margin: 0,
                }}
              >
                Accede a tus compras y secuencias en la nube.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                style={{
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.28)',
                  color: '#fca5a5',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  marginBottom: 16,
                  fontSize: '0.84rem',
                  textAlign: 'center',
                }}
              >
                {errorMsg}
              </div>
            )}

            {statusMsg && (
              <div
                role="status"
                style={{
                  background: 'rgba(52, 211, 153, 0.12)',
                  border: '1px solid rgba(52, 211, 153, 0.28)',
                  color: '#6ee7b7',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  marginBottom: 16,
                  fontSize: '0.84rem',
                  textAlign: 'center',
                }}
              >
                {statusMsg}
              </div>
            )}

            <form
              onSubmit={handleEmailAuth}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              {!isLogin && (
                <>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                      marginBottom: 4,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      aria-label="Seleccionar foto de perfil opcional"
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: '50%',
                        border: '1.5px dashed var(--jl-accent)',
                        background: avatarPreview
                          ? `url(${avatarPreview}) center/cover`
                          : 'var(--jl-bg-alt)',
                        color: 'var(--jl-text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      {!avatarPreview && <Camera size={22} aria-hidden="true" />}
                    </button>
                    <span
                      style={{ fontSize: '0.76rem', color: 'var(--jl-text-muted)' }}
                    >
                      Foto de perfil (opcional)
                    </span>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setAvatarFile(file);
                        setAvatarPreview(URL.createObjectURL(file));
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 10,
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Nombre"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      className="jl-input"
                    />
                    <input
                      type="text"
                      placeholder="Apellido"
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      className="jl-input"
                    />
                  </div>
                </>
              )}

              <input
                type="email"
                placeholder="Correo electrónico"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="jl-input"
              />
              <input
                type="password"
                placeholder="Contraseña"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="jl-input"
              />
              {!isLogin && (
                <input
                  type="password"
                  placeholder="Confirmar contraseña"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="jl-input"
                />
              )}

              <button
                type="submit"
                className="jl-btn jl-btn--primary jl-btn--full"
                style={{ marginTop: 4 }}
              >
                {isLogin ? 'Entrar ahora' : 'Crear cuenta'}
              </button>

              {isLogin && (
                <div style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    style={{
                      background: 'none',
                      border: 0,
                      padding: 0,
                      fontSize: '0.78rem',
                      color: 'var(--jl-text-secondary)',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  margin: '6px 0',
                  color: 'var(--jl-text-muted)',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                }}
              >
                <span
                  style={{ flex: 1, height: 1, background: 'var(--jl-border)' }}
                />
                O CONTINÚA CON
                <span
                  style={{ flex: 1, height: 1, background: 'var(--jl-border)' }}
                />
              </div>

              <button
                type="button"
                onClick={handleGoogleAuth}
                className="jl-btn jl-btn--secondary jl-btn--full"
              >
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  width="16"
                  height="16"
                  alt=""
                />
                Google
              </button>
            </form>

            <p
              style={{
                marginTop: 20,
                marginBottom: 0,
                textAlign: 'center',
                color: 'var(--jl-text-secondary)',
                fontSize: '0.86rem',
              }}
            >
              {isLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin((v) => !v);
                  setErrorMsg('');
                  setStatusMsg('');
                }}
                style={{
                  background: 'none',
                  border: 0,
                  padding: 0,
                  color: 'var(--jl-accent)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: 'inherit',
                }}
              >
                {isLogin ? 'Regístrate' : 'Inicia sesión'}
              </button>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
