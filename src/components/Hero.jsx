import { Sparkles, Check, Flame } from 'lucide-react';
import { PRODUCTS, COLORS } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';
import GarmentMockup from './GarmentMockup';

function ShowcasePriceTag({ title, productId, currency }) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return <span className="photo-tag">{title}</span>;

  return (
    <span className="photo-tag hero-photo-tag">
      <span className="photo-tag-name">{title}</span>
      <span className="photo-tag-prices">
        {product.comparePrice > product.price && (
          <del className="photo-tag-old">{product.comparePrice}</del>
        )}
        <strong className="photo-tag-now">
          {product.price} {currency}
        </strong>
      </span>
    </span>
  );
}

export default function Hero({ onOpenQuickShop }) {
  const { t, currency } = useLanguage();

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
                <ShowcasePriceTag
                  title={t.hero.showcasePrimaryTag}
                  productId="stonewashed-hoodie"
                  currency={currency}
                />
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
                <ShowcasePriceTag
                  title={t.hero.showcasePantsTag}
                  productId="wideleg-pants"
                  currency={currency}
                />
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
                <ShowcasePriceTag
                  title={t.hero.showcaseSecondaryTag}
                  productId="oversize-plain-hoodie"
                  currency={currency}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
