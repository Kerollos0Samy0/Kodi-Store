import { useState } from 'react';
import { X, ShoppingBag, Ruler, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { COLORS } from '../data/catalog';
import { useLanguage } from '../context/languageStore';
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
  const [frontLogoPos, setFrontLogoPos] = useState('center');
  const [view, setView] = useState(product.category === 'printed' ? 'back' : 'front');
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 40 });

  const handleStagePointerMove = (e) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleToggleZoom = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width && rect.height && e.clientX) {
      const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
      setZoomOrigin({ x, y });
    }
    setIsZoomed((prev) => !prev);
  };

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

  const showFrontLogoPosOption =
    product.category === 'printed' &&
    product.mockupGarment === 'crewneck' &&
    Boolean(themeObj?.frontIsBrand) &&
    printPlaceObj?.id !== 'full-back';

  const frontLogoPosLabel =
    frontLogoPos === 'side'
      ? lang === 'ar'
        ? 'لوجو Kodi على الجنب (4 سم)'
        : 'Side Kodi Logo (4 cm)'
      : lang === 'ar'
        ? 'لوجو Kodi نص الصدر (7 سم — سقوط 5 سم)'
        : 'Center Chest Kodi Logo (7 cm • 5 cm drop)';

  const handleConfirm = () => {
    const title = pick(product.name);
    const resolvedPlacementLabel = logoObj
      ? pick(logoObj.label)
      : printPlaceObj
        ? showFrontLogoPosOption
          ? `${pick(printPlaceObj.label)} • ${frontLogoPosLabel}`
          : pick(printPlaceObj.label)
        : null;
    onAddToCart({
      key: `${product.id}-${selectedColor}-${effectiveSize}-${selectedFit || 'std'}-${logoObj?.id || `${themeObj?.id || 'std'}-${printPlaceObj?.id || 'front'}-${showFrontLogoPosOption ? frontLogoPos : 'none'}`}`,
      id: product.id,
      title,
      unitPrice: finalPrice,
      colorId: selectedColor,
      colorName: pick(activeColorObj),
      size: effectiveSize,
      fitLabel: activeFitObj ? pick(activeFitObj.label) : pick(product.fitLabel),
      placementLabel: resolvedPlacementLabel,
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
      <div className="modal-box modal-box-product">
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
          <div className="product-modal-stage has-photo" style={{ flexDirection: 'column', gap: 10 }}>
            <div className="modal-stage-toolbar">
              <div className="modal-view-switch">
                <button
                  type="button"
                  className={`pill-btn ${view === 'front' ? 'active' : ''}`}
                  style={{ padding: '5px 14px', fontSize: '0.78rem' }}
                  onClick={() => setView('front')}
                >
                  {product.mockupGarment === 'wideleg'
                    ? lang === 'ar'
                      ? 'رجالي'
                      : 'Men'
                    : t.studio.frontBtn}
                </button>
                <button
                  type="button"
                  className={`pill-btn ${view === 'back' ? 'active' : ''}`}
                  style={{ padding: '5px 14px', fontSize: '0.78rem' }}
                  onClick={() => setView('back')}
                >
                  {product.mockupGarment === 'wideleg'
                    ? lang === 'ar'
                      ? 'حريمي'
                      : 'Women'
                    : t.studio.backBtn}
                </button>
              </div>

              <button
                type="button"
                className={`pill-btn ${isZoomed ? 'active' : ''}`}
                style={{ padding: '5px 12px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => setIsZoomed((prev) => !prev)}
                aria-pressed={isZoomed}
              >
                {isZoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
                <span>{isZoomed ? t.catalog.zoomOut : t.catalog.zoomIn}</span>
              </button>
            </div>

            <div
              className={`modal-zoom-viewport ${isZoomed ? 'is-zoomed' : ''}`}
              onClick={handleToggleZoom}
              onPointerMove={handleStagePointerMove}
              title={t.catalog.zoomHint}
            >
              <div
                className="modal-zoom-canvas"
                style={{
                  transform: isZoomed ? 'scale(2.4)' : 'scale(1)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
              >
                <GarmentMockup
                  garmentType={product.mockupGarment}
                  garmentId={selectedFit || product.mockupId || product.mockupGarment}
                  colorId={selectedColor}
                  colorHex={activeColorObj.hex}
                  view={view}
                  placement={activePlacement}
                  printImage={themeObj?.image || null}
                  frontPrintImage={themeObj?.frontImage || null}
                  frontPrintIsBrandLogo={Boolean(themeObj?.frontIsBrand)}
                  frontLogoPos={showFrontLogoPosOption ? frontLogoPos : 'center'}
                  backPrintImage={themeObj?.backImage || themeObj?.image || null}
                  ideaText={
                    product.category === 'printed' && themeObj?.id === 'custom'
                      ? lang === 'ar'
                        ? 'صورتك الخاصة'
                        : 'YOUR ARTWORK'
                      : ''
                  }
                  showGuide={false}
                  flatSurface
                  maxWidth={540}
                />
              </div>
            </div>

            <p style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
              {t.catalog.zoomHint}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 900 }}>{pick(product.name)}</h2>
              <div className="modal-price-wrap">
                {product.comparePrice > finalPrice && (
                  <del className="modal-compare-price">
                    {product.comparePrice} {currency}
                  </del>
                )}
                <strong className="modal-current-price">
                  {finalPrice} {currency}
                </strong>
                {product.comparePrice > finalPrice && (
                  <span className="modal-save-pill ltr">
                    -{Math.round(((product.comparePrice - finalPrice) / product.comparePrice) * 100)}%
                  </span>
                )}
              </div>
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
              <div className={`swatch-row ${product.colors.length === 6 ? 'swatch-row-3' : ''}`}>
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

            {showFrontLogoPosOption && (
              <div>
                <div className="field-label">
                  <span>{lang === 'ar' ? 'مكان لوجو Kodi على الصدر:' : 'Front Kodi Logo Position:'}</span>
                </div>
                <div className="chip-row">
                  <button
                    type="button"
                    className={`chip-btn ${frontLogoPos === 'center' ? 'active' : ''}`}
                    onClick={() => {
                      setFrontLogoPos('center');
                      setView('front');
                    }}
                  >
                    {lang === 'ar' ? 'في النص (7 سم — سقوط 5 سم)' : 'Center (7 cm • 5 cm drop)'}
                  </button>
                  <button
                    type="button"
                    className={`chip-btn ${frontLogoPos === 'side' ? 'active' : ''}`}
                    onClick={() => {
                      setFrontLogoPos('side');
                      setView('front');
                    }}
                  >
                    {lang === 'ar' ? 'على الجنب (4 سم)' : 'Side (4 cm)'}
                  </button>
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
