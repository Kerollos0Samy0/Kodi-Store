import { ShoppingBag, Globe, Moon, Sun } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/themeStore';

export default function Navbar({ cartCount, onOpenCart }) {
  const { t, toggleLang } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const themeText = isDark ? t.nav.themeToLight : t.nav.themeToDark;
  const themeAria = isDark ? t.nav.themeToLightLabel : t.nav.themeToDarkLabel;

  return (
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
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={themeAria}
              aria-pressed={isDark}
              title={themeAria}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
              <span>{themeText}</span>
            </button>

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
        <nav className="mobile-nav-strip" aria-label="Mobile Navigation">
          <a href="#catalog">{t.nav.shop}</a>
          <a href="#onepiece-studio">{t.nav.studio}</a>
          <a href="#size-guide">{t.nav.sizes}</a>
        </nav>
      </header>
  );
}
