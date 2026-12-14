import { Sparkles, Truck, ShieldCheck, MessageSquare, Ruler } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import GarmentMockup from './GarmentMockup';

export default function Hero() {
  return (
    <section id="top" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div>
            <div className="hero-kicker">
              <Sparkles size={15} />
              <span>
                Winter 26 Drop • متاح {STORE_CONFIG.onePieceSlots.remaining} مكان فقط لـ{' '}
                <span className="ltr">OnePiece [1/1]</span>
              </span>
            </div>

            <h1 className="hero-title">
              خامة قطن تقيلة وقَصّة مظبوطة — تلبسها بيزيك، محجّر، أو{' '}
              <span style={{ color: 'var(--accent)' }}>قطعة واحدة ليك لوحدك [1/1]</span>
            </h1>

            <p className="hero-desc">
              اكتشف كولكشن الشتاء من <strong>Kodi</strong>: هوديز سادة ومحجّر وكرونيك، أو صمّم قطعتك الحصرية على
              الموك أب التفاعلي ليرسمها مصمم البراند مخصوص لك ولا تتكرر لغيرك، مع تأكيد الطلب والدفع مباشرة عبر واتساب.
            </p>

            <div className="hero-ctas">
              <a href="#onepiece-studio" className="btn btn-accent">
                <Sparkles size={18} />
                <span>صمّم قطعتك OnePiece [1/1]</span>
              </a>
              <a href="#catalog" className="btn btn-primary">
                <span>تسوق كولكشن الشتاء (6 موديلات)</span>
              </a>
              <a href="#size-guide" className="btn btn-light">
                <Ruler size={17} />
                <span>اعرف مقاسك</span>
              </a>
            </div>
          </div>

          <div className="hero-collage">
            <div
              className="collage-main"
              style={{
                background: 'radial-gradient(circle at 50% 40%, #2a2725 0%, #141312 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '22px',
              }}
            >
              <GarmentMockup
                garmentType="stonewashed"
                colorHex="#46494E"
                view="front"
                placement="center-chest"
                ideaText="WINTER 26"
                showGuide={false}
              />
              <span className="photo-tag">هودي محجّر • قريباً الصور الرسمية</span>
            </div>
            <div className="collage-side">
              <div
                className="collage-tile"
                style={{
                  background: 'radial-gradient(circle, #f3ede5 0%, #dfd5c8 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '12px',
                }}
              >
                <GarmentMockup
                  garmentType="hoodie"
                  colorHex="#5D7A6E"
                  view="front"
                  placement="none"
                  showGuide={false}
                  compact
                />
                <span className="photo-tag">هودي أوفر سايز</span>
              </div>
              <div
                className="collage-tile"
                style={{
                  background: 'radial-gradient(circle, #f3ede5 0%, #dfd5c8 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '12px',
                }}
              >
                <GarmentMockup
                  garmentType="crewneck"
                  colorHex="#432440"
                  view="front"
                  placement="none"
                  showGuide={false}
                  compact
                />
                <span className="photo-tag">كرونيك سادة</span>
              </div>
            </div>
          </div>
        </div>

        <div className="trust-strip">
          <div className="trust-item">
            <span className="trust-icon">
              <ShieldCheck size={18} />
            </span>
            <span>خامات قطن 100% تقيلة ومبطنة</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">
              <Sparkles size={18} />
            </span>
            <span>خدمة OnePiece [1/1] حصرية لا تتكرر</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">
              <Truck size={18} />
            </span>
            <span>شحن سريع لجميع محافظات مصر</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">
              <MessageSquare size={18} />
            </span>
            <span>تأكيد الطلب والدفع عبر واتساب مباشرة</span>
          </div>
        </div>
      </div>
    </section>
  );
}
