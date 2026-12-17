import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import Header, { TabBar } from './components/Header';
import Footer from './components/Footer';
import Preloader from './components/Preloader';
import Cursor from './components/Cursor';
import Toast from './components/Toast';
import SearchOverlay from './components/SearchOverlay';
import QuickView from './components/QuickView';
import { RouteEffects } from './lib/motion';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Piece from './pages/Piece';
import Bullion from './pages/Bullion';
import Rates from './pages/Rates';
import Trousseau from './pages/Trousseau';
import Gifts from './pages/Gifts';
import Visit from './pages/Visit';
import Bag from './pages/Bag';
import Saved from './pages/Saved';
import Faq from './pages/Faq';
import NotFound from './pages/NotFound';

function LegacyPiece() {
  const { id } = useParams();
  return <Navigate to={`/piece/${id}`} replace />;
}
function LegacyLine() {
  const { line } = useParams();
  return <Navigate to={`/shop/${line === 'casual' ? 'everyday' : line}`} replace />;
}

export default function App() {
  return (
    <>
      <Preloader />
      <Cursor />
      <Header />
      <RouteEffects />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:line" element={<Shop />} />
          <Route path="/piece/:id" element={<Piece />} />
          <Route path="/bullion" element={<Bullion />} />
          <Route path="/rates" element={<Rates />} />
          <Route path="/trousseau" element={<Trousseau />} />
          <Route path="/gifts" element={<Gifts />} />
          <Route path="/visit" element={<Visit />} />
          <Route path="/bag" element={<Bag />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/product/:id" element={<LegacyPiece />} />
          <Route path="/collections/:line" element={<LegacyLine />} />
          <Route path="/cart" element={<Navigate to="/bag" replace />} />
          <Route path="/contact" element={<Navigate to="/visit" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <TabBar />
      <SearchOverlay />
      <QuickView />
      <Toast />
    </>
  );
}
