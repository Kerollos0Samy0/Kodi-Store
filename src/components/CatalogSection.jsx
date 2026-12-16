import { useState } from 'react';
import { PRODUCTS, COLORS } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';
import GarmentMockup from './GarmentMockup';
import ProductModal from './ProductModal';

function ProductCard({ product, onOpenQuickShop }) {
  const { lang, t, pick, currency } = useLanguage();
  const [previewColor, setPreviewColor] = useState(product.defaultColor);
  const [cardView, setCardView] = useState(product.category === 'printed' ? 'back' : 'front');

  const activeColorObj = COLORS[previewColor] || COLORS.black;
  const defaultPrint = product.printThemes?.find((pt) => pt.id === product.defaultPrintId) || product.printThemes?.[0];
  const maxPrice = product.fitOptions
    ? product.price + Math.max(...product.fitOptions.map((f) => f.addPrice))
    : product.price;

  return (
    <article className="product-card">
      <div
        className="product-media has-photo"
        role="button"
        tabIndex={0}
        onClick={() => onOpenQuickShop(product, previewColor)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenQuickShop(product, previewColor);
          }
        }}
      >
        <GarmentMockup
          garmentType={product.mockupGarment}
          garmentId={product.mockupId || product.mockupGarment}
          colorId={previewColor}
          colorHex={activeColorObj.hex}
          view={product.category === 'printed' || product.mockupGarment === 'wideleg' ? cardView : 'front'}
          placement={product.logoOptions ? product.logoOptions[0].id : product.category === 'printed' ? 'front-back' : 'none'}
          printImage={defaultPrint?.image || null}
          frontPrintImage={defaultPrint?.frontImage || null}
          frontPrintIsBrandLogo={Boolean(defaultPrint?.frontIsBrand)}
          backPrintImage={defaultPrint?.backImage || defaultPrint?.image || null}
          ideaText=""
          showGuide={false}
          compact
          flatSurface
        />
        <span className="product-badge">{pick(product.badge)}</span>
        {(product.category === 'printed' || product.mockupGarment === 'wideleg') && (
          <div
            className="card-view-toggle"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            {product.category === 'printed' ? (
              <>
                <button
                  type="button"
                  className={`card-view-btn ${cardView === 'back' ? 'active' : ''}`}
                  onClick={() => setCardView('back')}
                >
                  {lang === 'ar' ? 'ضهر' : 'Back'}
                </button>
                <button
                  type="button"
                  className={`card-view-btn ${cardView === 'front' ? 'active' : ''}`}
                  onClick={() => setCardView('front')}
                >
                  {lang === 'ar' ? 'وش' : 'Front'}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={`card-view-btn ${cardView === 'front' ? 'active' : ''}`}
                  onClick={() => setCardView('front')}
                >
                  {lang === 'ar' ? 'رجالي' : 'Men'}
                </button>
                <button
                  type="button"
                  className={`card-view-btn ${cardView === 'back' ? 'active' : ''}`}
                  onClick={() => setCardView('back')}
                >
                  {lang === 'ar' ? 'حريمي' : 'Women'}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="product-body">
        <div className="product-top-row">
          <h3 className="product-title">{pick(product.name)}</h3>
          <div className="product-price-wrap">
            <span className="product-price">
              {maxPrice > product.price ? `${product.price}–${maxPrice}` : product.price} {currency}
            </span>
            {product.comparePrice > product.price && (
              <del className="product-compare-price">
                {product.comparePrice} {currency}
              </del>
            )}
          </div>
        </div>

        <p className="product-sub">{pick(product.subtitle)}</p>

        <div className="product-card-footer">
          <div className={`swatch-row ${product.colors.length === 6 ? 'swatch-row-3' : ''}`}>
            {product.colors.map((cId) => {
              const c = COLORS[cId];
              if (!c) return null;
              return (
                <button
                  key={cId}
                  type="button"
                  title={pick(c)}
                  className={`swatch ${previewColor === cId ? 'active' : ''}`}
                  style={{ backgroundColor: c.hex }}
                  onClick={() => setPreviewColor(cId)}
                />
              );
            })}
          </div>

          <button
            type="button"
            className="btn btn-light btn-sm"
            style={{ width: '100%' }}
            onClick={() => onOpenQuickShop(product, previewColor)}
          >
            {t.catalog.selectOptions}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CatalogSection({ onAddToCart, onOpenSizeGuide }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('all');
  const [activeProductModal, setActiveProductModal] = useState(null);

  const filters = [
    { id: 'all', label: t.catalog.filters.all },
    { id: 'basics', label: t.catalog.filters.basics },
    { id: 'printed', label: t.catalog.filters.printed },
    { id: 'stonewashed', label: t.catalog.filters.stonewashed },
    { id: 'sets', label: t.catalog.filters.sets },
  ];

  const basicsProducts = PRODUCTS.filter((p) => (p.categories || [p.category]).includes('basics'));
  const printedProducts = PRODUCTS.filter((p) => p.category === 'printed');
  const visibleProducts = PRODUCTS.filter((p) => (p.categories || [p.category]).includes(filter));
  const filteredGridClass =
    visibleProducts.length <= 2
      ? 'products-grid products-grid-2'
      : visibleProducts.length === 6 || visibleProducts.length === 3
        ? 'products-grid products-grid-3'
        : 'products-grid';

  const openModal = (prod, color) => setActiveProductModal({ product: prod, color });

  return (
    <section id="catalog" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">{t.catalog.title}</h2>
            <p className="section-subtitle">{t.catalog.subtitle}</p>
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

        {filter === 'all' ? (
          <div className="catalog-groups">
            <div className="catalog-group">
              <div className="catalog-group-head">
                <h3>{t.catalog.groups.basicsTitle}</h3>
                <p>{t.catalog.groups.basicsSub}</p>
              </div>
              <div className="products-grid products-grid-3">
                {basicsProducts.map((p) => (
                  <ProductCard key={p.id} product={p} onOpenQuickShop={openModal} />
                ))}
              </div>
            </div>

            <div className="catalog-group">
              <div className="catalog-group-head">
                <h3>{t.catalog.groups.printedTitle}</h3>
                <p>{t.catalog.groups.printedSub}</p>
              </div>
              <div className="products-grid">
                {printedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} onOpenQuickShop={openModal} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className={filteredGridClass}>
            {visibleProducts.map((p) => (
              <ProductCard key={p.id} product={p} onOpenQuickShop={openModal} />
            ))}
          </div>
        )}
      </div>

      {activeProductModal && (
        <ProductModal
          product={activeProductModal.product}
          initialColor={activeProductModal.color}
          onClose={() => setActiveProductModal(null)}
          onAddToCart={onAddToCart}
          onOpenSizeGuide={onOpenSizeGuide}
        />
      )}
    </section>
  );
}
