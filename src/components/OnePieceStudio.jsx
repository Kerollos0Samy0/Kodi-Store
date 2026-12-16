import { useState, useRef } from 'react';
import {
  Upload,
  Trash2,
  Ruler,
  ShoppingBag,
  MessageCircle,
  Sparkles,
  Eraser,
  RotateCcw,
  Download,
} from 'lucide-react';
import { COLORS, ONEPIECE_CONFIG, STORE_CONFIG } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';
import {
  DEFAULT_IMAGE_ADJUSTMENTS,
  buildImageFilterCss,
  removeSolidBackgroundQuick,
  removeBackgroundWithAI,
  renderEditedArtworkPng,
  renderCompressedArtworkBlob,
} from '../utils/imageEditor';
import { setCartArtwork } from '../utils/artworkCache';
import GarmentMockup from './GarmentMockup';

const CURRENT_MONTH_AR = new Date().toLocaleDateString('ar-EG', { month: 'long' });
const CURRENT_MONTH_EN = new Date().toLocaleDateString('en-US', { month: 'long' });

export default function OnePieceStudio({
  onAddToCart,
  onOpenCheckoutWithItem,
  onOpenSizeGuide,
  liveSlots = null,
}) {
  const { t, lang, pick, currency } = useLanguage();
  const [garmentId, setGarmentId] = useState('stonewashed');
  const [colorId, setColorId] = useState('wash-black');
  const [size, setSize] = useState('L');
  const [view, setView] = useState('front');
  const [placementId, setPlacementId] = useState('full-back');
  const [vibeIdx, setVibeIdx] = useState(0);
  const [idea, setIdea] = useState('');
  const [certName, setCertName] = useState('');
  const [rawUploadedImage, setRawUploadedImage] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [bgMode, setBgMode] = useState(null); // null | 'quick' | 'ai'
  const [bgTolerance, setBgTolerance] = useState(36);
  const [aiProgress, setAiProgress] = useState(null);
  const [bgError, setBgError] = useState('');
  const [adjustments, setAdjustments] = useState(DEFAULT_IMAGE_ADJUSTMENTS);
  const [scale, setScale] = useState(100);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  const fileInputRef = useRef(null);

  const garment =
    ONEPIECE_CONFIG.baseGarments.find((g) => g.id === garmentId) || ONEPIECE_CONFIG.baseGarments[0];
  const activeColorId = garment.colors.includes(colorId) ? colorId : garment.colors[0];
  const activeColor = COLORS[activeColorId] || COLORS.black;
  const placement =
    ONEPIECE_CONFIG.placements.find((p) => p.id === placementId) || ONEPIECE_CONFIG.placements[1];
  const vibeObj = ONEPIECE_CONFIG.vibes[vibeIdx] || ONEPIECE_CONFIG.vibes[0];

  const totalPrice = garment.price + placement.addPrice;
  const totalComparePrice = (garment.comparePrice || 0) + placement.addPrice;
  const depositAmount = Math.round(totalPrice * 0.5);

  const remainingSlots = liveSlots?.remaining ?? STORE_CONFIG.onePieceSlots.remaining;
  const totalSlots = liveSlots?.total ?? STORE_CONFIG.onePieceSlots.total;
  const currentMonthLabel = lang === 'ar' ? CURRENT_MONTH_AR : CURRENT_MONTH_EN;

  const slotsText = t.studio.slots
    .replace('{remaining}', remainingSlots)
    .replace('{total}', totalSlots)
    .replace('{month}', currentMonthLabel);

  const handleGarmentChange = (nextId) => {
    setGarmentId(nextId);
    const nextG = ONEPIECE_CONFIG.baseGarments.find((g) => g.id === nextId);
    if (nextG && !nextG.colors.includes(colorId)) {
      setColorId(nextG.colors[0]);
    }
    if (nextG && !nextG.sizes.includes(size)) {
      setSize(nextG.sizes.includes('L') ? 'L' : nextG.sizes[0]);
    }
  };

  const handlePlacementChange = (p) => {
    setPlacementId(p.id);
    if (p.id === 'full-back') setView('back');
    else if (p.id === 'left-chest' || p.id === 'center-chest') setView('front');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawUploadedImage(reader.result);
      setUploadedImage(reader.result);
      setUploadedFileName(file.name);
      setBgMode(null);
      setBgError('');
      setAdjustments(DEFAULT_IMAGE_ADJUSTMENTS);
    };
    reader.readAsDataURL(file);
  };

  const handleQuickRemoveBg = async (nextTolerance = bgTolerance) => {
    const src = rawUploadedImage || uploadedImage;
    if (!src) return;
    setBgError('');
    try {
      const cleaned = await removeSolidBackgroundQuick(src, nextTolerance);
      setUploadedImage(cleaned);
      setBgMode('quick');
    } catch {
      setBgError(t.studio.aiBgError);
    }
  };

  const handleAIRemoveBg = async () => {
    const src = rawUploadedImage || uploadedImage;
    if (!src || aiProgress !== null) return;
    setBgError('');
    setAiProgress(0);
    try {
      const cleaned = await removeBackgroundWithAI(src, (pct) => setAiProgress(pct));
      setUploadedImage(cleaned);
      setBgMode('ai');
    } catch {
      setBgError(t.studio.aiBgError);
    } finally {
      setAiProgress(null);
    }
  };

  const handleRestoreOriginal = () => {
    if (!rawUploadedImage) return;
    setUploadedImage(rawUploadedImage);
    setBgMode(null);
    setBgError('');
  };

  const handleDownloadEdited = async () => {
    if (!uploadedImage) return;
    try {
      const editedUrl = await renderEditedArtworkPng(uploadedImage, adjustments);
      const link = document.createElement('a');
      const baseName = uploadedFileName ? uploadedFileName.replace(/\.[^.]+$/, '') : 'kodi-design';
      link.download = `${baseName}-edited.png`;
      link.href = editedUrl;
      link.click();
    } catch {
      // ignore export errors
    }
  };

  const filterCss = buildImageFilterCss(adjustments);
  const hasColorEdits =
    adjustments.brightness !== 100 ||
    adjustments.contrast !== 100 ||
    adjustments.saturation !== 100 ||
    adjustments.hue !== 0;

  const artworkEditsSummary = (() => {
    const parts = [];
    if (bgMode === 'ai') parts.push(t.studio.bgAiTag);
    if (bgMode === 'quick') parts.push(t.studio.bgQuickTag);
    if (hasColorEdits) {
      parts.push(
        `B:${adjustments.brightness}% C:${adjustments.contrast}% S:${adjustments.saturation}% H:${adjustments.hue}°`
      );
    }
    return parts.join(' | ');
  })();

  const buildOrderItem = () => {
    const key = `onepiece-${garment.id}-${activeColorId}-${size}-${placement.id}-${Date.now()}`;
    if (uploadedImage) {
      setCartArtwork(key, renderCompressedArtworkBlob(uploadedImage, adjustments));
    }
    return {
      key,
      id: `onepiece-${garment.id}`,
      title: `OnePiece — ${pick(garment.label)}`,
      unitPrice: totalPrice,
      colorId: activeColorId,
      colorName: pick(activeColor),
      size,
      fitLabel: pick(garment.label),
      placementLabel: pick(placement.label),
      vibe: pick(vibeObj),
      idea: idea.trim() || t.studio.defaultIdea,
      certName: certName.trim() || t.studio.defaultCert,
      hasUploadedImage: Boolean(uploadedImage),
      uploadedFileName,
      artworkEdits: artworkEditsSummary,
      quantity: 1,
      isOnePiece: true,
    };
  };

  return (
    <section id="onepiece-studio" className="studio-section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: 24 }}>
          <div>
            <span
              style={{
                display: 'inline-block',
                color: '#d89a7e',
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                marginBottom: 8,
              }}
            >
              {t.studio.badge}
            </span>
            <h2 className="section-title" style={{ color: '#ffffff' }}>
              {t.studio.titlePrefix ? `${t.studio.titlePrefix} ` : ''}
              <span className="ltr">Kodi OnePiece</span>{' '}
              {lang === 'ar' ? t.studio.titleSuffix : ''}
            </h2>
            <p className="section-subtitle" style={{ color: '#b8afa7' }}>
              {t.studio.subtitle}
            </p>
          </div>

          <div className="scarcity-pill">{slotsText}</div>
        </div>

        <div className="studio-grid">
          <div className="studio-stage">
            <div className="stage-topbar">
              <div className="view-tabs" role="tablist">
                <button
                  type="button"
                  className={`view-tab ${view === 'front' ? 'active' : ''}`}
                  onClick={() => setView('front')}
                >
                  {t.studio.frontBtn}
                </button>
                <button
                  type="button"
                  className={`view-tab ${view === 'back' ? 'active' : ''}`}
                  onClick={() => setView('back')}
                >
                  {t.studio.backBtn}
                </button>
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#d89a7e' }}>
                {pick(activeColor)} • {size}
              </span>
            </div>

            <div className="mockup-canvas-wrap">
              <GarmentMockup
                garmentType={garment.mockupType}
                garmentId={garment.id}
                colorId={activeColorId}
                colorHex={activeColor.hex}
                view={view}
                placement={placement.id}
                uploadedImage={uploadedImage}
                artworkFilter={filterCss}
                artworkScale={scale}
                artworkOffsetX={offsetX}
                artworkOffsetY={offsetY}
                ideaText={idea}
                vibe={pick(vibeObj)}
              />
            </div>

            <div className="stage-notice">{t.studio.designerNote}</div>
          </div>

          <div className="studio-controls">
            <div>
              <div className="studio-step-title">
                <span>{t.studio.stepGarment}</span>
                <span style={{ color: '#d89a7e', fontSize: '0.82rem', display: 'inline-flex', gap: 6, alignItems: 'baseline' }}>
                  {garment.comparePrice > garment.price && (
                    <del className="studio-compare-price">
                      {garment.comparePrice} {currency}
                    </del>
                  )}
                  <span>
                    {garment.price} {currency}
                  </span>
                </span>
              </div>
              <div className="studio-garment-grid">
                {ONEPIECE_CONFIG.baseGarments.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`dark-chip ${garmentId === g.id ? 'active' : ''}`}
                    onClick={() => handleGarmentChange(g.id)}
                  >
                    <div style={{ fontWeight: 800 }}>{pick(g.label)}</div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.85, display: 'inline-flex', gap: 6, alignItems: 'baseline' }}>
                      {g.comparePrice > g.price && (
                        <del style={{ opacity: 0.65, textDecoration: 'line-through' }}>
                          {g.comparePrice}
                        </del>
                      )}
                      <span>
                        {g.price} {currency}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between' }}>
              <div>
                <div className="studio-step-title">
                  <span>{t.studio.stepColorSize}</span>
                </div>
                <div className="swatch-row">
                  {garment.colors.map((cId) => {
                    const c = COLORS[cId];
                    if (!c) return null;
                    return (
                      <button
                        key={cId}
                        type="button"
                        title={pick(c)}
                        className={`swatch ${activeColorId === cId ? 'active' : ''}`}
                        style={{
                          backgroundColor: c.hex,
                          width: 26,
                          height: 26,
                          outlineColor: activeColorId === cId ? '#ffffff' : '#554d46',
                        }}
                        onClick={() => setColorId(cId)}
                      />
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="studio-step-title" style={{ gap: 10 }}>
                  <span>{t.catalog.sizeLabel}</span>
                  <button
                    type="button"
                    className="link-btn"
                    style={{ color: '#e8b49a', fontSize: '0.74rem' }}
                    onClick={() => onOpenSizeGuide(garment.chartId)}
                  >
                    <Ruler size={12} style={{ display: 'inline', verticalAlign: 'middle', marginInlineEnd: 3 }} />
                    {t.catalog.sizeGuideLink}
                  </button>
                </div>
                <div className="chip-row">
                  {garment.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`dark-chip ltr ${size === sz ? 'active' : ''}`}
                      style={{ minWidth: 42, padding: '6px 10px', textAlign: 'center' }}
                      onClick={() => setSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="studio-step-title">
                <span>{t.studio.stepPlacement}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 10 }}>
                {ONEPIECE_CONFIG.placements.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`dark-chip ${placementId === p.id ? 'active' : ''}`}
                    onClick={() => handlePlacementChange(p)}
                  >
                    {pick(p.label)} {p.addPrice > 0 ? `(+${p.addPrice})` : ''}
                  </button>
                ))}
              </div>

              <div className="upload-zone">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-outline-light btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={14} />
                    <span>{uploadedImage ? t.studio.changeBtn : t.studio.uploadBtn}</span>
                  </button>
                  {uploadedImage && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: '#3d1f1f', color: '#f7baba' }}
                      onClick={() => {
                        setRawUploadedImage(null);
                        setUploadedImage(null);
                        setUploadedFileName('');
                        setBgMode(null);
                        setBgError('');
                        setAdjustments(DEFAULT_IMAGE_ADJUSTMENTS);
                      }}
                    >
                      <Trash2 size={14} />
                      <span>{t.studio.removeBtn}</span>
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                </div>

                {uploadedImage && (
                  <>
                    <div className="sliders-grid">
                      <div className="slider-item">
                        <label>
                          {t.studio.scaleLabel} ({scale}%)
                        </label>
                        <input
                          type="range"
                          min="45"
                          max="130"
                          value={scale}
                          onChange={(e) => setScale(Number(e.target.value))}
                        />
                      </div>
                      <div className="slider-item">
                        <label>{t.studio.offsetXLabel}</label>
                        <input
                          type="range"
                          min="-30"
                          max="30"
                          value={offsetX}
                          onChange={(e) => setOffsetX(Number(e.target.value))}
                        />
                      </div>
                      <div className="slider-item">
                        <label>{t.studio.offsetYLabel}</label>
                        <input
                          type="range"
                          min="-30"
                          max="30"
                          value={offsetY}
                          onChange={(e) => setOffsetY(Number(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="artwork-tools-box">
                      <div className="artwork-action-row">
                        <button
                          type="button"
                          className={`btn btn-sm ${bgMode === 'ai' ? 'btn-accent' : 'btn-outline-light'}`}
                          disabled={aiProgress !== null}
                          onClick={handleAIRemoveBg}
                        >
                          <Sparkles size={14} />
                          <span>
                            {aiProgress !== null
                              ? t.studio.aiBgWorking.replace('{pct}', aiProgress)
                              : t.studio.aiBgBtn}
                          </span>
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm ${bgMode === 'quick' ? 'btn-accent' : 'btn-outline-light'}`}
                          disabled={aiProgress !== null}
                          onClick={() => handleQuickRemoveBg(bgTolerance)}
                        >
                          <Eraser size={14} />
                          <span>{t.studio.quickBgBtn}</span>
                        </button>

                        {bgMode && (
                          <button
                            type="button"
                            className="btn btn-outline-light btn-sm"
                            onClick={handleRestoreOriginal}
                          >
                            <RotateCcw size={13} />
                            <span>{t.studio.restoreBgBtn}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          className="btn btn-outline-light btn-sm"
                          onClick={handleDownloadEdited}
                        >
                          <Download size={13} />
                          <span>{t.studio.downloadEditedBtn}</span>
                        </button>
                      </div>

                      {bgMode === 'quick' && (
                        <div className="slider-item" style={{ marginTop: 6 }}>
                          <label>
                            {t.studio.quickTolLabel} ({bgTolerance})
                          </label>
                          <input
                            type="range"
                            min="12"
                            max="75"
                            value={bgTolerance}
                            onChange={(e) => {
                              const nextVal = Number(e.target.value);
                              setBgTolerance(nextVal);
                              handleQuickRemoveBg(nextVal);
                            }}
                          />
                        </div>
                      )}

                      {bgError && (
                        <div style={{ fontSize: '0.75rem', color: '#f7baba', marginTop: 4 }}>{bgError}</div>
                      )}

                      <div className="color-tools-head">
                        <span>{t.studio.colorToolsTitle}</span>
                        {hasColorEdits && (
                          <button
                            type="button"
                            className="link-btn"
                            style={{ color: '#e8b49a', fontSize: '0.74rem' }}
                            onClick={() => setAdjustments(DEFAULT_IMAGE_ADJUSTMENTS)}
                          >
                            {t.studio.resetColorsBtn}
                          </button>
                        )}
                      </div>

                      <div className="color-sliders-grid">
                        <div className="slider-item">
                          <label>
                            {t.studio.brightnessLabel} ({adjustments.brightness}%)
                          </label>
                          <input
                            type="range"
                            min="50"
                            max="150"
                            value={adjustments.brightness}
                            onChange={(e) =>
                              setAdjustments((prev) => ({ ...prev, brightness: Number(e.target.value) }))
                            }
                          />
                        </div>
                        <div className="slider-item">
                          <label>
                            {t.studio.contrastLabel} ({adjustments.contrast}%)
                          </label>
                          <input
                            type="range"
                            min="50"
                            max="150"
                            value={adjustments.contrast}
                            onChange={(e) =>
                              setAdjustments((prev) => ({ ...prev, contrast: Number(e.target.value) }))
                            }
                          />
                        </div>
                        <div className="slider-item">
                          <label>
                            {t.studio.saturationLabel} ({adjustments.saturation}%)
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="200"
                            value={adjustments.saturation}
                            onChange={(e) =>
                              setAdjustments((prev) => ({ ...prev, saturation: Number(e.target.value) }))
                            }
                          />
                        </div>
                        <div className="slider-item">
                          <label>
                            {t.studio.hueLabel} ({adjustments.hue}°)
                          </label>
                          <input
                            type="range"
                            min="-180"
                            max="180"
                            value={adjustments.hue}
                            onChange={(e) =>
                              setAdjustments((prev) => ({ ...prev, hue: Number(e.target.value) }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className="studio-meta-grid">
                  <div>
                    <label style={{ fontSize: '0.73rem', color: '#b8afa7', display: 'block', marginBottom: 4 }}>
                      {t.studio.vibeLabel}
                    </label>
                    <select
                      className="dark-input"
                      value={vibeIdx}
                      onChange={(e) => setVibeIdx(Number(e.target.value))}
                    >
                      {ONEPIECE_CONFIG.vibes.map((v, idx) => (
                        <option key={v.en} value={idx}>
                          {pick(v)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.73rem', color: '#b8afa7', display: 'block', marginBottom: 4 }}>
                      {t.studio.certLabel}
                    </label>
                    <input
                      type="text"
                      className="dark-input"
                      placeholder={t.studio.certPlaceholder}
                      value={certName}
                      onChange={(e) => setCertName(e.target.value)}
                    />
                  </div>
                </div>

                <textarea
                  rows={2}
                  className="dark-textarea"
                  placeholder={t.studio.ideaPlaceholder}
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                />
              </div>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--dark-border)',
                paddingTop: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ fontSize: '0.76rem', color: '#b8afa7' }}>{t.studio.totalLabel}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 9, flexWrap: 'wrap' }}>
                    {totalComparePrice > totalPrice && (
                      <del className="studio-compare-price" style={{ fontSize: '0.96rem' }}>
                        {totalComparePrice} {currency}
                      </del>
                    )}
                    <div style={{ fontSize: '1.36rem', fontWeight: 900, color: '#ffffff' }}>
                      {totalPrice} {currency}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '0.76rem', color: '#e8b49a', textAlign: 'end' }}>
                  {t.studio.termsLine.replace('{deposit}', depositAmount)}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-accent"
                  style={{ flex: 1 }}
                  onClick={() => onOpenCheckoutWithItem(buildOrderItem())}
                >
                  <MessageCircle size={16} />
                  <span>{t.studio.confirmWaBtn}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => onAddToCart(buildOrderItem())}
                >
                  <ShoppingBag size={16} />
                  <span>{t.studio.addBagBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
