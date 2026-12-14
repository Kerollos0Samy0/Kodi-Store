import { useState, useRef } from 'react';
import {
  Sparkles,
  Upload,
  Trash2,
  Ruler,
  ShoppingBag,
  MessageCircle,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';
import { COLORS, ONEPIECE_CONFIG, STORE_CONFIG } from '../data/catalog';
import GarmentMockup from './GarmentMockup';

export default function OnePieceStudio({ onAddToCart, onOpenCheckoutWithItem, onOpenSizeGuide }) {
  const [garmentId, setGarmentId] = useState('stonewashed');
  const [colorId, setColorId] = useState('charcoal');
  const [size, setSize] = useState('L');
  const [view, setView] = useState('front');
  const [placementId, setPlacementId] = useState('full-back');
  const [vibe, setVibe] = useState(ONEPIECE_CONFIG.vibes[0]);
  const [idea, setIdea] = useState('');
  const [certName, setCertName] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [scale, setScale] = useState(100);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [showRealPhoto, setShowRealPhoto] = useState(false);

  const fileInputRef = useRef(null);

  const garment =
    ONEPIECE_CONFIG.baseGarments.find((g) => g.id === garmentId) || ONEPIECE_CONFIG.baseGarments[0];
  const activeColorId = garment.colors.includes(colorId) ? colorId : garment.colors[0];
  const activeColor = COLORS[activeColorId] || COLORS.black;
  const placement =
    ONEPIECE_CONFIG.placements.find((p) => p.id === placementId) || ONEPIECE_CONFIG.placements[1];

  const totalPrice = garment.price + placement.addPrice;
  const depositAmount = Math.round(totalPrice * 0.5);

  const handleGarmentChange = (nextId) => {
    setGarmentId(nextId);
    const nextG = ONEPIECE_CONFIG.baseGarments.find((g) => g.id === nextId);
    if (nextG && !nextG.colors.includes(colorId)) {
      setColorId(nextG.colors[0]);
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
      setUploadedImage(reader.result);
      setUploadedFileName(file.name);
      setShowRealPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const buildOrderItem = () => ({
    key: `onepiece-${garment.id}-${activeColorId}-${size}-${placement.id}-${Date.now()}`,
    id: `onepiece-${garment.id}`,
    title: `OnePiece [1/1] — ${garment.label}`,
    unitPrice: totalPrice,
    colorId: activeColorId,
    colorName: activeColor.name,
    size,
    fitLabel: garment.label,
    placementLabel: placement.label,
    vibe,
    idea: idea.trim() || 'سيتم مناقشة الفكرة مع المصمم في الشات',
    certName: certName.trim() || 'باسم العميل',
    hasUploadedImage: Boolean(uploadedImage),
    uploadedFileName,
    quantity: 1,
    isOnePiece: true,
  });

  return (
    <section id="onepiece-studio" className="studio-section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: 24 }}>
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#2a221d',
                color: '#f2c8b4',
                border: '1px solid #593b2d',
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: '0.78rem',
                fontWeight: 800,
                marginBottom: 8,
              }}
            >
              <Sparkles size={14} />
              <span>EXCLUSIVE 1 OF 1 DESIGNER STUDIO</span>
            </span>
            <h2 className="section-title" style={{ color: '#ffffff' }}>
              استوديو <span className="ltr">Kodi OnePiece [1/1]</span> التفاعلي
            </h2>
            <p className="section-subtitle" style={{ color: '#c4bab1' }}>
              جرّب اللون والمقاس ومكان الطباعة على الموك أب، وارفع فكرتك أو اسكتشك ليحوله مصمم البراند إلى{' '}
              <strong style={{ color: '#ffffff' }}>قطعة واحدة ليك لوحدك — مش بتتكرر لحد تاني</strong>.
            </p>
          </div>

          <div className="scarcity-pill">
            👑 متاح {STORE_CONFIG.onePieceSlots.remaining} من {STORE_CONFIG.onePieceSlots.total} مكان فقط في شهر{' '}
            {STORE_CONFIG.onePieceSlots.month}
          </div>
        </div>

        <div className="studio-grid">
          {/* العمود الأيمن/الأول: مسرح الموك أب التفاعلي */}
          <div className="studio-stage">
            <div className="stage-topbar">
              <div className="view-tabs" role="tablist">
                <button
                  type="button"
                  className={`view-tab ${!showRealPhoto && view === 'front' ? 'active' : ''}`}
                  onClick={() => {
                    setShowRealPhoto(false);
                    setView('front');
                  }}
                >
                  الوجه الأمامي (Front)
                </button>
                <button
                  type="button"
                  className={`view-tab ${!showRealPhoto && view === 'back' ? 'active' : ''}`}
                  onClick={() => {
                    setShowRealPhoto(false);
                    setView('back');
                  }}
                >
                  الظهر (Back)
                </button>
              </div>

              <button
                type="button"
                className={`view-tab ${showRealPhoto ? 'active' : ''}`}
                style={{
                  border: '1px solid var(--dark-border)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
                onClick={() => setShowRealPhoto((prev) => !prev)}
              >
                <ImageIcon size={14} />
                <span>{showRealPhoto ? 'العودة للموك أب' : 'صورة الخامة الحقيقية'}</span>
              </button>
            </div>

            <div className="mockup-canvas-wrap">
              {showRealPhoto ? (
                <div style={{ textAlign: 'center', width: '100%' }}>
                  <img
                    src={activeColor.photo || '/images/collection-rack.jpg'}
                    alt={activeColor.name}
                    style={{
                      maxHeight: 370,
                      margin: '0 auto',
                      borderRadius: 12,
                      border: '1px solid var(--dark-border)',
                    }}
                  />
                  <p style={{ fontSize: '0.78rem', color: '#bcb3ab', marginTop: 8 }}>
                    صورة استوديو حقيقية لخامة Kodi ({activeColor.name})
                  </p>
                </div>
              ) : (
                <GarmentMockup
                  garmentType={garment.mockupType}
                  colorHex={activeColor.hex}
                  view={view}
                  placement={placement.id}
                  uploadedImage={uploadedImage}
                  artworkScale={scale}
                  artworkOffsetX={offsetX}
                  artworkOffsetY={offsetY}
                  ideaText={idea}
                  vibe={vibe}
                />
              )}
            </div>

            <div className="stage-notice">
              <strong style={{ color: '#f3d2c3' }}>ملاحظة المصمم:</strong> المعاينة دي تقريبية لتصور اللون والمكان؛
              بعد تأكيد الطلب على واتساب هيرسم لك مصمم Kodi التصميم النهائي بدقة عالية ويبعتلك الموك أب للموافقة
              (حتى تعديلين) قبل الطباعة، وبعدها التصميم بيتقفل باسمك <span className="ltr">1/1</span> للأبد.
            </div>
          </div>

          {/* العمود الثاني: خطوات التخصيص */}
          <div className="studio-controls">
            {/* خطوة 1: القطعة الأساسية */}
            <div>
              <div className="studio-step-title">
                <span>1. اختر القطعة الأساسية</span>
                <span style={{ color: '#d89a7e', fontSize: '0.8rem' }}>{garment.price} ج.م</span>
              </div>
              <div className="studio-garment-grid">
                {ONEPIECE_CONFIG.baseGarments.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`dark-chip ${garmentId === g.id ? 'active' : ''}`}
                    onClick={() => handleGarmentChange(g.id)}
                  >
                    <div style={{ fontWeight: 800 }}>{g.label}</div>
                    <div style={{ fontSize: '0.72rem', opacity: 0.78 }}>{g.price} ج.م</div>
                  </button>
                ))}
              </div>
            </div>

            {/* خطوة 2: اللون */}
            <div>
              <div className="studio-step-title">
                <span>2. اختر اللون: {activeColor.name}</span>
              </div>
              <div className="swatch-row">
                {garment.colors.map((cId) => {
                  const c = COLORS[cId];
                  if (!c) return null;
                  return (
                    <button
                      key={cId}
                      type="button"
                      title={c.name}
                      className={`swatch ${activeColorId === cId ? 'active' : ''}`}
                      style={{
                        backgroundColor: c.hex,
                        width: 28,
                        height: 28,
                        outlineColor: activeColorId === cId ? '#ffffff' : '#554d46',
                      }}
                      onClick={() => {
                        setColorId(cId);
                        setShowRealPhoto(false);
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* خطوة 3: مكان الطباعة + رفع اسكتش */}
            <div>
              <div className="studio-step-title">
                <span>3. مكان الطباعة والتصميم على الموك أب</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 10 }}>
                {ONEPIECE_CONFIG.placements.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`dark-chip ${placementId === p.id ? 'active' : ''}`}
                    onClick={() => handlePlacementChange(p)}
                  >
                    {p.label} {p.addPrice > 0 ? `(+${p.addPrice} ج.م)` : ''}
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
                    <Upload size={15} />
                    <span>{uploadedImage ? 'تغيير الصورة المرفوعة' : 'ارفع صورة أو اسكتش للمعاينة'}</span>
                  </button>
                  {uploadedImage && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: '#3d1f1f', color: '#f7baba' }}
                      onClick={() => {
                        setUploadedImage(null);
                        setUploadedFileName('');
                      }}
                    >
                      <Trash2 size={14} />
                      <span>إزالة</span>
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
                  <div className="sliders-grid">
                    <div className="slider-item">
                      <label>الحجم ({scale}%)</label>
                      <input
                        type="range"
                        min="45"
                        max="130"
                        value={scale}
                        onChange={(e) => setScale(Number(e.target.value))}
                      />
                    </div>
                    <div className="slider-item">
                      <label>إزاحة أفقية</label>
                      <input
                        type="range"
                        min="-30"
                        max="30"
                        value={offsetX}
                        onChange={(e) => setOffsetX(Number(e.target.value))}
                      />
                    </div>
                    <div className="slider-item">
                      <label>إزاحة رأسية</label>
                      <input
                        type="range"
                        min="-30"
                        max="30"
                        value={offsetY}
                        onChange={(e) => setOffsetY(Number(e.target.value))}
                      />
                    </div>
                  </div>
                )}

                <div className="studio-meta-grid">
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#c4bab1', display: 'block', marginBottom: 4 }}>
                      ستايل التصميم (Vibe)
                    </label>
                    <select
                      className="dark-input"
                      value={vibe}
                      onChange={(e) => setVibe(e.target.value)}
                    >
                      {ONEPIECE_CONFIG.vibes.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#c4bab1', display: 'block', marginBottom: 4 }}>
                      الاسم على كارت شهادة 1/1
                    </label>
                    <input
                      type="text"
                      className="dark-input"
                      placeholder="مثال: Ahmed / Youssef"
                      value={certName}
                      onChange={(e) => setCertName(e.target.value)}
                    />
                  </div>
                </div>

                <textarea
                  rows={2}
                  className="dark-textarea"
                  placeholder="اوصف فكرتك باختصار للمصمم (مثال: رسمة سيارة مع جملة عربية على الظهر بألوان دافئة...)"
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                />
              </div>
            </div>

            {/* خطوة 4: المقاس */}
            <div>
              <div className="studio-step-title">
                <span>4. اختر المقاس: {size}</span>
                <button
                  type="button"
                  className="link-btn"
                  style={{ color: '#e8b49a' }}
                  onClick={() => onOpenSizeGuide(garment.chartId)}
                >
                  <Ruler size={13} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 4 }} />
                  جدول المقاسات والحاسبة الذكية
                </button>
              </div>
              <div className="chip-row">
                {garment.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`dark-chip ltr ${size === sz ? 'active' : ''}`}
                    style={{ minWidth: 52, textAlign: 'center' }}
                    onClick={() => setSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* خطوة 5: الملخص والتحويل */}
            <div
              style={{
                borderTop: '1px solid var(--dark-border)',
                paddingTop: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#c4bab1' }}>الإجمالي الشامل للقطعة الحصرية</div>
                  <div style={{ fontSize: '1.38rem', fontWeight: 900, color: '#ffffff' }}>
                    {totalPrice} ج.م
                  </div>
                </div>
                <div style={{ textAlign: 'left', fontSize: '0.77rem', color: '#f2c8b4' }}>
                  <CheckCircle2 size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> عربون جدية 50% (
                  {depositAmount} ج.م)
                  <div>التنفيذ خلال 4–6 أيام عمل</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-accent"
                  style={{ flex: 1 }}
                  onClick={() => onOpenCheckoutWithItem(buildOrderItem())}
                >
                  <MessageCircle size={18} />
                  <span>تأكيد وطلب عبر واتساب الآن</span>
                </button>

                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => onAddToCart(buildOrderItem())}
                >
                  <ShoppingBag size={17} />
                  <span>أضف للسلة</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
