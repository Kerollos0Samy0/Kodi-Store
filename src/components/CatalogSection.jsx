import { useState } from 'react';
import { ShoppingBag, Sparkles, Ruler, Eye } from 'lucide-react';
import { PRODUCTS, BUNDLES, COLORS } from '../data/catalog';
import GarmentMockup from './GarmentMockup';

function ProductCard({ product, onAddToCart, onOpenSizeGuide }) {
  const [selectedColor, setSelectedColor] = useState(product.defaultColor);
  const [selectedFit, setSelectedFit] = useState(product.fitOptions ? product.fitOptions[0].id : null);
  const [selectedSize, setSelectedSize] = useState('L');
  const [selectedTheme, setSelectedTheme] = useState(product.printThemes ? product.printThemes[0] : '');
  const [showMockupMode, setShowMockupMode] = useState(false);

  const activeColorObj = COLORS[selectedColor] || COLORS.black;
  const activeFitObj = product.fitOptions?.find((f) => f.id === selectedFit);
  const finalPrice = product.price + (activeFitObj ? activeFitObj.addPrice : 0);
  const availableSizes =
    selectedFit === 'regular' && product.regularSizes ? product.regularSizes : product.sizes;
  const effectiveSize = availableSizes.includes(selectedSize) ? selectedSize : availableSizes[0];
  const chartId = activeFitObj ? activeFitObj.chartId : product.chartId;

  // هل اللون المختار له صورة استوديو حقيقية خاصة به أم نعرض الموك أب التفاعلي بلونه؟
  const hasDedicatedPhoto =
    activeColorObj.photo &&
    (activeColorObj.photo !== '/images/collection-rack.jpg' || product.id === 'stonewashed-hoodie');

  const handleAdd = () => {
    onAddToCart({
      key: `${product.id}-${selectedColor}-${effectiveSize}-${selectedFit || 'std'}-${selectedTheme}`,
      id: product.id,
      title: product.name,
      unitPrice: finalPrice,
      colorId: selectedColor,
      colorName: activeColorObj.name,
      size: effectiveSize,
      fitLabel: activeFitObj ? activeFitObj.label : product.fitLabel,
      printTheme: selectedTheme || null,
      quantity: 1,
      isOnePiece: false,
    });
  };

  return (
    <article className="product-card">
      <div className="product-media">
        {showMockupMode || !hasDedicatedPhoto ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'radial-gradient(circle, #f3ede5 0%, #dfd5c8 100%)',
              padding: '18px',
            }}
          >
            <GarmentMockup
              garmentType={product.mockupGarment}
              colorHex={activeColorObj.hex}
              view="front"
              placement={product.category === 'printed' ? 'center-chest' : 'none'}
              ideaText={product.category === 'printed' ? 'KODI STUDIO' : ''}
              showGuide={false}
              compact
            />
          </div>
        ) : (
          <img src={activeColorObj.photo || product.image} alt={`${product.name} - ${activeColorObj.name}`} />
        )}

        <span className="product-badge">{product.badge}</span>

        {hasDedicatedPhoto && (
          <button
            type="button"
            onClick={() => setShowMockupMode((prev) => !prev)}
            style={{
              position: 'absolute',
              bottom: '10px',
              left: '10px',
              background: 'rgba(17,17,16,0.8)',
              color: '#fff',
              border: 'none',
              borderRadius: '999px',
              padding: '4px 10px',
              fontSize: '0.73rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Eye size={13} />
            <span>{showMockupMode ? 'صورة الاستوديو' : 'معاينة الموك أب'}</span>
          </button>
        )}
      </div>

      <div className="product-body">
        <div className="product-top-row">
          <div>
            <h3 className="product-title">{product.name}</h3>
            <span className="product-en ltr">{product.enName}</span>
          </div>
          <div className="price-box">
            <span className="price-now">{finalPrice} ج.م</span>
            {product.compareAt && <span className="price-old">{product.compareAt} ج.م</span>}
          </div>
        </div>

        <p className="product-desc">{product.description}</p>

        {/* اختيار القَصّة لو متاحة */}
        {product.fitOptions && (
          <div>
            <div className="field-label">
              <span>القَصّة (Fit):</span>
            </div>
            <div className="chip-row">
              {product.fitOptions.map((fit) => (
                <button
                  key={fit.id}
                  type="button"
                  className={`chip-btn ${selectedFit === fit.id ? 'active' : ''}`}
                  onClick={() => setSelectedFit(fit.id)}
                >
                  {fit.label} {fit.addPrice > 0 ? `(+${fit.addPrice})` : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* اختيار اللون */}
        <div>
          <div className="field-label">
            <span>اللون: {activeColorObj.name}</span>
          </div>
          <div className="swatch-row">
            {product.colors.map((cId) => {
              const c = COLORS[cId];
              if (!c) return null;
              return (
                <button
                  key={cId}
                  type="button"
                  title={c.name}
                  className={`swatch ${selectedColor === cId ? 'active' : ''}`}
                  style={{ backgroundColor: c.hex }}
                  onClick={() => setSelectedColor(cId)}
                />
              );
            })}
          </div>
        </div>

        {/* اختيار نوع التصميم للقطع المطبوعة */}
        {product.printThemes && (
          <div>
            <div className="field-label">
              <span>تصميم الطباعة:</span>
            </div>
            <select
              className="select-input"
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(e.target.value)}
            >
              {product.printThemes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* اختيار المقاس + رابط جدول المقاسات */}
        <div>
          <div className="field-label">
            <span>المقاس:</span>
            <button type="button" className="link-btn" onClick={() => onOpenSizeGuide(chartId)}>
              <Ruler size={12} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 3 }} />
              جدول المقاسات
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

        <div className="card-actions">
          <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleAdd}>
            <ShoppingBag size={16} />
            <span>أضف للسلة</span>
          </button>
          {product.category !== 'printed' && (
            <a
              href="#onepiece-studio"
              className="btn btn-light btn-sm"
              title="تخصيص بتصميم حصري OnePiece 1/1"
            >
              <Sparkles size={14} />
              <span>1/1</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function CatalogSection({ onAddToCart, onOpenSizeGuide }) {
  const [filter, setFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'الكل (5 قطع)' },
    { id: 'stonewashed', label: 'هودي محجّر' },
    { id: 'basics', label: 'الأساسيات السادة' },
    { id: 'printed', label: 'المطبوع (Studio Prints)' },
  ];

  const visibleProducts =
    filter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);

  return (
    <section id="catalog" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">كولكشن شتاء 26 — الـ 5 قطع الأساسية</h2>
            <p className="section-subtitle">
              اختر اللون والمقاس وتأكد من الأبعاد بالسنتيمتر، أو حوّل أي قطعة لنسخة{' '}
              <strong className="ltr">OnePiece [1/1]</strong> حصرية.
            </p>
          </div>

          <div className="filter-pills">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`pill-btn ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="products-grid">
          {visibleProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onAddToCart={onAddToCart}
              onOpenSizeGuide={onOpenSizeGuide}
            />
          ))}
        </div>

        {/* قسم الباندلات */}
        <div id="bundles" style={{ marginTop: 46 }}>
          <div className="section-header" style={{ marginBottom: 16 }}>
            <div>
              <h2 className="section-title">باندلات الشتاء الموفّرة (Winter Bundles)</h2>
              <p className="section-subtitle">اطلب قطعتين معاً بخصم فوري يصل إلى 190 ج.م</p>
            </div>
          </div>

          <div className="bundles-grid">
            {BUNDLES.map((b) => (
              <div key={b.id} className="bundle-card">
                <div className="bundle-thumbs">
                  <img src={b.image} alt={b.name} />
                  <img src={b.secondaryImage} alt={b.subtitle} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      alignSelf: 'flex-start',
                      background: '#f3e5dc',
                      color: '#6b2727',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: 999,
                    }}
                  >
                    {b.badge} • وفر {b.savings} ج.م
                  </span>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{b.name}</h3>
                  <p style={{ fontSize: '0.83rem', color: 'var(--ink-muted)' }}>{b.description}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                    <div>
                      <strong style={{ fontSize: '1.15rem', color: 'var(--accent)' }}>{b.price} ج.م</strong>{' '}
                      <span style={{ fontSize: '0.82rem', textDecoration: 'line-through', color: '#888' }}>
                        {b.originalPrice} ج.م
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        onAddToCart({
                          key: `${b.id}-default`,
                          id: b.id,
                          title: b.name,
                          unitPrice: b.price,
                          colorName: 'تحديد الألوان في الشات',
                          size: 'تحديد المقاسات في الشات',
                          fitLabel: b.itemsSummary,
                          quantity: 1,
                          isOnePiece: false,
                        })
                      }
                    >
                      <ShoppingBag size={15} />
                      <span>أضف الباندل</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
