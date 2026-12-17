import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from './context/languageStore';
import { STORE_CONFIG } from './data/catalog';
import { deleteCartArtwork, clearCartArtworks } from './utils/artworkCache';
import { fetchOnePieceMonthlySlots, trackStoreVisit } from './utils/supabaseOrders';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CatalogSection from './components/CatalogSection';
import ProductModal from './components/ProductModal';
import OnePieceStudio from './components/OnePieceStudio';
import SizeGuideSection from './components/SizeGuideSection';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';

const STORAGE_KEY = 'kodi_winter26_cart_v1';

export default function App() {
  const { t } = useLanguage();
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [activeProductModal, setActiveProductModal] = useState(null);
  const [sizeModalChart, setSizeModalChart] = useState(null);
  const [toast, setToast] = useState('');
  const [liveSlots, setLiveSlots] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    fetchOnePieceMonthlySlots(STORE_CONFIG.onePieceSlots.total).then((res) => {
      if (res) setLiveSlots(res);
    });
    return trackStoreVisit();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  const showToast = (msg) => {
    window.clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2600);
  };

  const handleAddToCart = (newItem) => {
    setCart((prev) => {
      const existing = prev.find((it) => it.key === newItem.key);
      if (existing) {
        return prev.map((it) =>
          it.key === newItem.key ? { ...it, quantity: it.quantity + newItem.quantity } : it
        );
      }
      return [...prev, newItem];
    });
    showToast(t.catalog.addedToast.replace('{title}', newItem.title));
  };

  const handleOpenCheckoutWithItem = (newItem) => {
    setCart((prev) => [...prev, newItem]);
    setCartOpen(true);
  };

  const handleUpdateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((it) => (it.key === key ? { ...it, quantity: it.quantity + delta } : it))
        .filter((it) => {
          if (it.quantity <= 0) deleteCartArtwork(it.key);
          return it.quantity > 0;
        })
    );
  };

  const handleRemoveItem = (key) => {
    deleteCartArtwork(key);
    setCart((prev) => prev.filter((it) => it.key !== key));
  };

  const handleClearCart = () => {
    clearCartArtworks();
    setCart([]);
  };

  const handleOpenQuickShop = (product, color) => {
    if (!product || product.category === 'printed') return;
    setActiveProductModal({ product, color: color || product.defaultColor });
  };

  const cartCount = cart.reduce((sum, it) => sum + it.quantity, 0);

  return (
    <>
      <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main>
        <Hero onOpenQuickShop={handleOpenQuickShop} />
        <CatalogSection onOpenQuickShop={handleOpenQuickShop} />
        <OnePieceStudio
          onAddToCart={handleAddToCart}
          onOpenCheckoutWithItem={handleOpenCheckoutWithItem}
          onOpenSizeGuide={(chartId) => setSizeModalChart(chartId || 'oversizeHoodie')}
          liveSlots={liveSlots}
        />
        <SizeGuideSection />
      </main>

      <Footer />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOrderSuccess={() => {
          fetchOnePieceMonthlySlots(STORE_CONFIG.onePieceSlots.total).then((res) => {
            if (res) setLiveSlots(res);
          });
        }}
      />

      {activeProductModal && (
        <ProductModal
          product={activeProductModal.product}
          initialColor={activeProductModal.color}
          onClose={() => setActiveProductModal(null)}
          onAddToCart={handleAddToCart}
          onOpenSizeGuide={(chartId) => setSizeModalChart(chartId || 'oversizeHoodie')}
        />
      )}

      {sizeModalChart && (
        <div
          className="overlay overlay-center"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSizeModalChart(null);
          }}
        >
          <div className="modal-box">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
              <button
                type="button"
                className="btn btn-light btn-sm"
                onClick={() => setSizeModalChart(null)}
              >
                <X size={16} />
                <span>{t.catalog.close}</span>
              </button>
            </div>
            <SizeGuideSection key={sizeModalChart} initialChartId={sizeModalChart} inModal />
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
