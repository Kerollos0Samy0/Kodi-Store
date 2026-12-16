import { Sparkles, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import GarmentMockup from './GarmentMockup';

export default function Hero() {
  const { t } = useLanguage();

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

          <div className="hero-showcase">
            <div className="showcase-card">
              <GarmentMockup
                garmentType="stonewashed"
                garmentId="stonewashed"
                colorId="wash-black"
                colorHex="#45484E"
                view="front"
                placement="logo-chest-7cm"
                showGuide={false}
              />
              <span className="photo-tag">{t.hero.showcasePrimaryTag}</span>
            </div>
            <div className="showcase-card-light has-photo">
              <GarmentMockup
                garmentType="hoodie"
                garmentId="oversize"
                colorId="olive"
                colorHex="#46532D"
                view="front"
                placement="logo-chest-7cm"
                showGuide={false}
                compact
                flatSurface
              />
              <span className="photo-tag">{t.hero.showcaseSecondaryTag}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
