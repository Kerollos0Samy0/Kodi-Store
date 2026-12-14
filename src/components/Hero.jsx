import { Sparkles, Truck, ShieldCheck, MessageSquare, Ruler } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';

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
                <span>تسوق كولكشن الشتاء (5 قطع)</span>
              </a>
              <a href="#size-guide" className="btn btn-light">
                <Ruler size={17} />
                <span>اعرف مقاسك</span>
              </a>
            </div>
          </div>

          <div className="hero-collage">
            <div className="collage-main">
              <img src="/images/hoodie-oversize-pink.jpg" alt="Kodi Oversize Hoodie Pastel Pink" />
              <span className="photo-tag">هودي أوفر سايز • تصوير حقيقي</span>
            </div>
            <div className="collage-side">
              <div className="collage-tile">
                <img src="/images/hoodie-oversize-sage.jpg" alt="Kodi Oversize Hoodie Sage Green" />
                <span className="photo-tag">Sage Green</span>
              </div>
              <div className="collage-tile">
                <img src="/images/crewneck-plum.jpg" alt="Kodi Plain Crewneck Deep Plum" />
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
