import { useState } from 'react';
import { X, ShoppingBag, Ruler, Sparkles } from 'lucide-react';
import { COLORS } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';
import GarmentMockup from './GarmentMockup';

export default function ProductModal({ product, initialColor, onClose, onAddToCart, onOpenSizeGuide }) {
  const { lang, t, pick, currency } = useLanguage();
  const initialPrintIdx = Math.max(
    0,
    product.printThemes?.findIndex((pt) => pt.id === product.defaultPrintId) ?? 0
  );
  const [selectedColor, setSelectedColor] = useState(initialColor || product.defaultColor);
  const [selectedFit, setSelectedFit] = useState(product.fitOptions ? product.fitOptions[0].id : null);
  const [selectedLogoIdx, setSelectedLogoIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('L');
  const [selectedThemeIdx, setSelectedThemeIdx] = useState(initialPrintIdx);
  const [selectedPrintPlaceIdx, setSelectedPrintPlaceIdx] = useState(0);
  const [view, setView] = useState('front');

  const activeColorObj = COLORS[selectedColor] || COLORS.black;
  const activeFitObj = product.fitOptions?.find((f) => f.id === selectedFit);
  const logoObj = product.logoOptions?.[selectedLogoIdx] || null;
  const finalPrice = product.price + (activeFitObj ? activeFitObj.addPrice : 0);
  const availableSizes =
    selectedFit === 'regular' && product.regularSizes ? product.regularSizes : product.sizes;
  const effectiveSize = availableSizes.includes(selectedSize) ? selectedSize : availableSizes[0];
  const chartId = activeFitObj ? activeFitObj.chartId : product.chartId;
  const themeObj = product.printThemes?.[selectedThemeIdx] || null;
  const printPlaceObj = product.printPlacements?.[selectedPrintPlaceIdx] || null;

  const activePlacement = logoObj
    ? logoObj.id
    : printPlaceObj
      ? printPlaceObj.id
      : product.category === 'printed'
        ? 'center-chest'
        : 'none';

  const handleConfirm = () => {
    const title = pick(product.name);
    onAddToCart({
      key: `${product.id}-${selectedColor}-${effectiveSize}-${selectedFit || 'std'}-${logoObj?.id || `${themeObj?.id || 'std'}-${printPlaceObj?.id || 'front'}`}`,
      id: product.id,
      title,
      unitPrice: finalPrice,
      colorId: selectedColor,
      colorName: pick(activeColorObj),
      size: effectiveSize,
      fitLabel: activeFitObj ? pick(activeFitObj.label) : pick(product.fitLabel),
      placementLabel: logoObj ? pick(logoObj.label) : printPlaceObj ? pick(printPlaceObj.label) : null,
      printTheme: themeObj ? pick(themeObj) : null,
      quantity: 1,
      isOnePiece: false,
    });
    onClose();
  };

  return (
    <div
      className="overlay overlay-center"
      role="dialog"
      aria-modal="true"
      aria-label={pick(product.name)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box" style={{ maxWidth: 740 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span
            style={{
              background: 'var(--surface-warm)',
              color: 'var(--ink)',
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 999,
            }}
          >
            {pick(product.badge)}
          </span>
          <button type="button" className="btn btn-light btn-sm" onClick={onClose} aria-label={t.catalog.close}>
            <X size={16} />
            <span>{t.catalog.close}</span>
          </button>
        </div>

        <div className="product-modal-grid">
          <div className="product-modal-stage has-photo" style={{ flexDirection: 'column', gap: 8 }}>
            <div className="modal-view-switch">
              <button
                type="button"
                className={`pill-btn ${view === 'front' ? 'active' : ''}`}
                style={{ padding: '4px 12px', fontSize: '0.74rem' }}
                onClick={() => setView('front')}
              >
                {t.studio.frontBtn}
              </button>
              <button
                type="button"
                className={`pill-btn ${view === 'back' ? 'active' : ''}`}
                style={{ padding: '4px 12px', fontSize: '0.74rem' }}
                onClick={() => setView('back')}
              >
                {t.studio.backBtn}
              </button>
            </div>
            <GarmentMockup
              garmentType={product.mockupGarment}
              garmentId={selectedFit || product.mockupId || product.mockupGarment}
              colorId={selectedColor}
              colorHex={activeColorObj.hex}
              view={view}
              placement={activePlacement}
              printImage={themeObj?.image || null}
              ideaText={
                product.category === 'printed' && themeObj?.id === 'custom'
                  ? lang === 'ar'
                    ? 'صورتك الخاصة'
                    : 'YOUR ARTWORK'
                  : ''
              }
              showGuide={false}
              flatSurface
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 900 }}>{pick(product.name)}</h2>
              <strong style={{ fontSize: '1.22rem', fontWeight: 900, color: 'var(--accent)', whiteSpace: 'nowrap' }}>
                {finalPrice} {currency}
              </strong>
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{pick(product.description)}</p>

            <div
              style={{
                background: 'var(--surface-warm)',
                color: 'var(--ink)',
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid var(--border)',
              }}
            >
              {t.catalog.fabricBadge}
            </div>

            {product.fitOptions && (
              <div>
                <div className="field-label">
                  <span>{t.catalog.fitLabel}:</span>
                </div>
                <div className="chip-row">
                  {product.fitOptions.map((fit) => (
                    <button
                      key={fit.id}
                      type="button"
                      className={`chip-btn ${selectedFit === fit.id ? 'active' : ''}`}
                      onClick={() => setSelectedFit(fit.id)}
                    >
                      {pick(fit.label)} {fit.addPrice > 0 ? `(+${fit.addPrice})` : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="field-label">
                <span>
                  {t.catalog.colorLabel}: {pick(activeColorObj)}
                </span>
              </div>
              <div className="swatch-row">
                {product.colors.map((cId) => {
                  const c = COLORS[cId];
                  if (!c) return null;
                  return (
                    <button
                      key={cId}
                      type="button"
                      title={pick(c)}
                      className={`swatch ${selectedColor === cId ? 'active' : ''}`}
                      style={{ backgroundColor: c.hex, width: 26, height: 26 }}
                      onClick={() => setSelectedColor(cId)}
                    />
                  );
                })}
              </div>
            </div>

            {product.logoOptions && (
              <div>
                <div className="field-label">
                  <span>{t.catalog.logoLabel}:</span>
                </div>
                <div className="chip-row">
                  {product.logoOptions.map((opt, idx) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`chip-btn ${selectedLogoIdx === idx ? 'active' : ''}`}
                      onClick={() => setSelectedLogoIdx(idx)}
                    >
                      {pick(opt.label)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.printThemes && (
              <div>
                <div className="field-label">
                  <span>{t.catalog.printLabel}:</span>
                </div>
                <div className="print-album-grid">
                  {product.printThemes.map((theme, idx) => (
                    <button
                      key={theme.id}
                      type="button"
                      className={`print-album-card ${selectedThemeIdx === idx ? 'active' : ''} ${!theme.image ? 'is-custom' : ''}`}
                      onClick={() => setSelectedThemeIdx(idx)}
                    >
                      {theme.image ? (
                        <img src={theme.image} alt={pick(theme)} className="print-album-thumb" />
                      ) : (
                        <Sparkles size={20} color="var(--accent)" />
                      )}
                      <span>{pick(theme)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.printPlacements && (
              <div>
                <div className="field-label">
                  <span>{t.catalog.printPlaceLabel}:</span>
                </div>
                <div className="chip-row">
                  {product.printPlacements.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`chip-btn ${selectedPrintPlaceIdx === idx ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedPrintPlaceIdx(idx);
                        setView(p.view);
                      }}
                    >
                      {pick(p.label)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="field-label">
                <span>{t.catalog.sizeLabel}:</span>
                <button type="button" className="link-btn" onClick={() => onOpenSizeGuide(chartId)}>
                  <Ruler size={12} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: 4 }} />
                  {t.catalog.sizeGuideLink}
                </button>
              </div>
              <div className="chip-row">
                {availableSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`chip-btn ltr ${effectiveSize === sz ? 'active' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
              <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={handleConfirm}>
                <ShoppingBag size={16} />
                <span>
                  {t.catalog.addToBag} — {finalPrice} {currency}
                </span>
              </button>

              {product.category !== 'printed' && (
                <a
                  href="#onepiece-studio"
                  onClick={onClose}
                  className="btn btn-light btn-sm"
                  style={{ width: '100%' }}
                >
                  <Sparkles size={14} />
                  <span>{t.catalog.customizeOnePiece}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
