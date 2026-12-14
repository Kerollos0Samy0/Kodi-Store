import { MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span
                className="logo-pill"
                style={{ background: '#ffffff', color: '#111111', fontSize: '1.15rem' }}
              >
                Kodi
              </span>
              <span className="ltr" style={{ fontSize: '0.82rem', color: '#bdb4ac' }}>
                Do it Yourself • Unisex Wear
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#a89f97', maxWidth: 460 }}>
              براند أزياء شبابية مصري — خامات قطن تقيلة وقَصّة أوفر سايز مظبوطة، مع استوديو{' '}
              <strong style={{ color: '#fff' }}>OnePiece [1/1]</strong> للتصاميم الحصرية على يد مصمم البراند.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
            <div>
              <strong>سياسة التجهيز والاستبدال:</strong>
            </div>
            <div style={{ color: '#a89f97' }}>• استبدال خلال 14 يوماً للقطع السادة والمحجّر والمطبوع الجاهز.</div>
            <div style={{ color: '#a89f97' }}>• طلبات OnePiece [1/1] تُنفذ خصيصاً خلال 4–6 أيام بعربون 50%.</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-whatsapp btn-sm"
            >
              <MessageCircle size={15} />
              <span>WhatsApp: <span className="ltr">{STORE_CONFIG.displayPhone}</span></span>
            </a>
            <div style={{ display: 'flex', gap: 12, fontSize: '0.82rem' }}>
              <a href={STORE_CONFIG.instagramUrl} target="_blank" rel="noreferrer" style={{ color: '#e5ddd5' }}>
                Instagram
              </a>
              <a href={STORE_CONFIG.tiktokUrl} target="_blank" rel="noreferrer" style={{ color: '#e5ddd5' }}>
                TikTok
              </a>
              <a href={STORE_CONFIG.facebookUrl} target="_blank" rel="noreferrer" style={{ color: '#e5ddd5' }}>
                Facebook
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
