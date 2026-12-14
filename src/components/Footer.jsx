import { MessageCircle } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }} className="ltr">
              <img
                src="/kodi-logo.png"
                alt={STORE_CONFIG.brandName}
                style={{ height: 26, width: 'auto', filter: 'brightness(0) invert(1)' }}
              />
              <span style={{ fontSize: '0.78rem', color: '#9e958d', fontWeight: 600 }}>
                {STORE_CONFIG.tagline}
              </span>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#a89f97', maxWidth: 420 }}>{t.footer.bio}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.82rem' }}>
            <strong style={{ color: '#ffffff', marginBottom: 2 }}>{t.footer.policyTitle}</strong>
            {t.footer.policyLines.map((line) => (
              <div key={line} style={{ color: '#a89f97' }}>
                • {line}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-whatsapp btn-sm"
            >
              <MessageCircle size={15} />
              <span>
                WhatsApp: <span className="ltr">{STORE_CONFIG.displayPhone}</span>
              </span>
            </a>
            <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem' }}>
              <a href={STORE_CONFIG.instagramUrl} target="_blank" rel="noreferrer" style={{ color: '#dcd4cb' }}>
                Instagram
              </a>
              <a href={STORE_CONFIG.tiktokUrl} target="_blank" rel="noreferrer" style={{ color: '#dcd4cb' }}>
                TikTok
              </a>
              <a href={STORE_CONFIG.facebookUrl} target="_blank" rel="noreferrer" style={{ color: '#dcd4cb' }}>
                Facebook
              </a>
            </div>
            <div style={{ fontSize: '0.74rem', color: '#7b736c' }}>{t.footer.rights}</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
