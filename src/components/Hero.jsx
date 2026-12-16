import { Sparkles, Check, Flame } from 'lucide-react';
import { PRODUCTS, COLORS } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';
import GarmentMockup from './GarmentMockup';

export default function Hero({ onOpenQuickShop }) {
  const { t } = useLanguage();

  const openBestSeller = (productId, colorId) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (product && onOpenQuickShop) {
      onOpenQuickShop(product, colorId);
    }
  };

  return (
    <section id="top" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div>
            <span className="hero-eyebrow">{t.hero.eyebrow}</span>
            <h1 className="hero-title">{t.hero.title}</h1>
            <p className="hero-desc">{t.hero.subtitle}</p>

            <div className="hero-ctas">
              <a href="#catalog" className="btn btn-primary">
                <span>{t.hero.ctaShop}</span>
              </a>
              <a href="#onepiece-studio" className="btn btn-accent">
                <Sparkles size={16} />
                <span>{t.hero.ctaStudio}</span>
              </a>
            </div>

            <div className="hero-specs">
              {t.hero.highlights.map((item) => (
                <span key={item}>
                  <Check size={14} color="var(--accent)" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="hero-bestsellers-wrap">
            <div className="hero-bestsellers-head">
              <span className="hero-bestsellers-pill">
                <Flame size={13} />
                <span>{t.hero.bestSellersTitle}</span>
              </span>
              <span className="hero-bestsellers-hint">{t.hero.bestSellersHint}</span>
            </div>

            <div className="hero-showcase">
              <button
                type="button"
                className="showcase-card showcase-btn"
                onClick={() => openBestSeller('stonewashed-hoodie', 'wash-black')}
                aria-label={t.hero.showcasePrimaryTag}
              >
                <GarmentMockup
                  garmentType="stonewashed"
                  garmentId="stonewashed"
                  colorId="wash-black"
                  colorHex={COLORS['wash-black'].hex}
                  view="front"
                  placement="logo-chest-7cm"
                  showGuide={false}
                  flatSurface
                  maxWidth={300}
                />
                <span className="photo-tag">{t.hero.showcasePrimaryTag}</span>
              </button>

              <button
                type="button"
                className="showcase-card-light has-photo showcase-btn"
                onClick={() => openBestSeller('wideleg-pants', 'black')}
                aria-label={t.hero.showcasePantsTag}
              >
                <GarmentMockup
                  garmentType="wideleg"
                  garmentId="wideleg"
                  colorId="black"
                  colorHex={COLORS.black.hex}
                  view="front"
                  placement="logo-leg-left"
                  showGuide={false}
                  compact
                  flatSurface
                  maxWidth={300}
                />
                <span className="photo-tag">{t.hero.showcasePantsTag}</span>
              </button>

              <button
                type="button"
                className="showcase-card-light has-photo showcase-btn"
                onClick={() => openBestSeller('oversize-plain-hoodie', 'plum')}
                aria-label={t.hero.showcaseSecondaryTag}
              >
                <GarmentMockup
                  garmentType="hoodie"
                  garmentId="oversize"
                  colorId="plum"
                  colorHex={COLORS.plum.hex}
                  view="front"
                  placement="logo-chest-7cm"
                  showGuide={false}
                  compact
                  flatSurface
                  maxWidth={300}
                />
                <span className="photo-tag">{t.hero.showcaseSecondaryTag}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
