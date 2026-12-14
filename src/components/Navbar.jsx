import { ShoppingBag, Globe } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar({ cartCount, onOpenCart }) {
  const { t, toggleLang } = useLanguage();

  const announcement = t.announcement
    .replace('{remaining}', STORE_CONFIG.onePieceSlots.remaining)
    .replace('{month}', t.months[STORE_CONFIG.onePieceSlots.month] || STORE_CONFIG.onePieceSlots.month);

  return (
    <>
      <div className="top-strip">{announcement}</div>
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#top" className="brand-mark ltr">
            <img src="/kodi-logo.png" alt={STORE_CONFIG.brandName} className="brand-logo-img" />
            <span className="brand-sub">{STORE_CONFIG.tagline}</span>
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            <a href="#catalog">{t.nav.shop}</a>
            <a href="#onepiece-studio">{t.nav.studio}</a>
            <a href="#size-guide">{t.nav.sizes}</a>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="lang-toggle-btn"
              onClick={toggleLang}
              aria-label={t.nav.langSwitchLabel}
              title={t.nav.langSwitchLabel}
            >
              <Globe size={14} />
              <span>{t.nav.langSwitch}</span>
            </button>

            <button type="button" className="cart-trigger" onClick={onOpenCart}>
              <ShoppingBag size={16} />
              <span>{t.nav.bag}</span>
              <span className="cart-badge">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
