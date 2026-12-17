import {
  BrowserRouter,
  HashRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import Landing from './pages/Landing';
import MultitracksService from './pages/MultitracksService';
import ProductionService from './pages/ProductionService';
import ScrollToTop from './components/ScrollToTop';
import './index.css';

// Secondary & heavy routes — loaded on demand so Instagram/ManyChat landings stay fast
const Store = lazy(() => import('./pages/Store'));
const Admin = lazy(() => import('./pages/Admin'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Multitrack = lazy(() => import('./pages/Multitrack'));
const Academy = lazy(() => import('./pages/Academy'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Vendedores = lazy(() => import('./pages/Vendedores'));
const SellerProfile = lazy(() => import('./pages/SellerProfile'));
const Library = lazy(() => import('./pages/Library'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Biography = lazy(() => import('./pages/Biography'));
const Contact = lazy(() => import('./pages/Contact'));
const About = lazy(() => import('./pages/About'));
const Software = lazy(() => import('./pages/Software'));
const Recursos = lazy(() => import('./pages/Recursos'));
const RecursosAudio = lazy(() => import('./pages/RecursosAudio'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));

const PageLoader = () => (
  <div
    role="status"
    aria-label="Cargando página"
    style={{
      minHeight: '100svh',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#07090D',
      color: '#00A3FF',
    }}
  >
    <div
      style={{
        width: 34,
        height: 34,
        border: '2.5px solid rgba(255, 255, 255, 0.1)',
        borderTopColor: '#00A3FF',
        borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }}
    />
  </div>
);

// Detecta si corre dentro de Capacitor (Android/iOS) o archivo local
const isNativeApp = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.Capacitor?.isNativePlatform?.() === true ||
    window.location.protocol === 'file:'
  );
};

// Redirects legacy `#/ruta` URLs to clean BrowserRouter paths while keeping UTMs/fbclid
function LegacyHashRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const rawHash = window.location.hash;
    if (!rawHash || !rawHash.startsWith('#/')) return;

    const hashBody = rawHash.slice(1); // starts with '/'
    const [hashPath, hashQuery = ''] = hashBody.split('?');
    const mergedParams = new URLSearchParams(window.location.search);
    if (hashQuery) {
      const fromHash = new URLSearchParams(hashQuery);
      fromHash.forEach((value, key) => {
        if (!mergedParams.has(key)) mergedParams.set(key, value);
      });
    }
    const qs = mergedParams.toString();
    const target = `${hashPath || '/'}${qs ? `?${qs}` : ''}`;
    navigate(target, { replace: true });
  }, [navigate]);

  return null;
}

// Preserves UTM / ref parameters across canonical route aliases and legacy redirects
function RedirectWithSearch({ to, hash = '' }) {
  const { search } = useLocation();
  return <Navigate to={{ pathname: to, search, hash }} replace />;
}

function App() {
  const native = isNativeApp();
  const Router = native ? HashRouter : BrowserRouter;

  return (
    <Router>
      {!native && <LegacyHashRedirect />}
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route
            path="/"
            element={native ? <Navigate to="/multitrack" replace /> : <Landing />}
          />

          {/* Enlaces principales para Instagram / ManyChat */}
          <Route path="/servicios/multitracks" element={<MultitracksService />} />
          <Route path="/servicios/produccion" element={<ProductionService />} />

          {/* Alias cortos amigables */}
          <Route path="/secuencias" element={<RedirectWithSearch to="/servicios/multitracks" />} />
          <Route path="/multitracks" element={<RedirectWithSearch to="/servicios/multitracks" />} />
          <Route path="/produccion" element={<RedirectWithSearch to="/servicios/produccion" />} />

          {/* Compatibilidad con rutas de producción anteriores */}
          <Route
            path="/produccion-integral"
            element={<RedirectWithSearch to="/servicios/produccion" hash="#integral" />}
          />
          <Route
            path="/arreglos-musicales"
            element={<RedirectWithSearch to="/servicios/produccion" hash="#arreglos" />}
          />
          <Route
            path="/mezcla-y-mastering"
            element={<RedirectWithSearch to="/servicios/produccion" hash="#mezcla" />}
          />

          {/* Páginas públicas y tienda */}
          <Route path="/store" element={<Store />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/biografia" element={<Biography />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/software" element={<Software />} />
          <Route path="/recursos" element={<Recursos />} />
          <Route path="/recursos/audio" element={<RecursosAudio />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />

          {/* App interna / plataforma */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/multitrack" element={<Multitrack />} />
          <Route path="/library" element={<Library />} />
          <Route path="/academy" element={<Academy />} />
          <Route path="/vendedores" element={<Vendedores />} />
          <Route path="/seller/:id" element={<SellerProfile />} />
          <Route path="/admin" element={<Admin />} />

          {/* Evita pantallas en blanco ante URLs inválidas */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
