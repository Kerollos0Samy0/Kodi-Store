import { ShoppingBag, MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';

export default function Navbar({ cartCount, onOpenCart }) {
  return (
    <>
      <div className="top-strip">
        ❄️ كولكشن شتاء 26 متاح الآن • شحن لجميع المحافظات • خدمة <strong>OnePiece [1/1]</strong> حصرية على يد مصمم البراند 👑
      </div>
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#top" className="brand-mark">
            <span className="brand-sub ltr">Do it Yourself</span>
            <img src="/kodi-logo.png" alt={STORE_CONFIG.brandName} className="brand-logo-img" />
          </a>

          <nav className="nav-links" aria-label="التنقل الرئيسي">
            <a href="#catalog">كولكشن الشتاء</a>
            <a href="#bundles">الباندلات والعروض</a>
            <a href="#onepiece-studio">استوديو OnePiece 1/1</a>
            <a href="#size-guide">جدول المقاسات</a>
          </nav>

          <div className="nav-actions">
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-light btn-sm nav-wa-btn"
              title="تواصل عبر واتساب"
              aria-label={`واتساب ${STORE_CONFIG.displayPhone}`}
            >
              <MessageCircle size={16} />
              <span className="ltr nav-wa-text">{STORE_CONFIG.displayPhone}</span>
            </a>

            <button type="button" className="cart-trigger" onClick={onOpenCart}>
              <ShoppingBag size={17} />
              <span>السلة</span>
              <span className="cart-badge">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
