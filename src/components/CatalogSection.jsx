import { useState } from 'react';
import { PRODUCTS, COLORS } from '../data/catalog';
import { useLanguage } from '../context/LanguageContext';
import GarmentMockup from './GarmentMockup';
import ProductModal from './ProductModal';

function ProductCard({ product, onOpenQuickShop }) {
  const { t, pick, currency } = useLanguage();
  const [previewColor, setPreviewColor] = useState(product.defaultColor);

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
          view="front"
          placement={product.logoOptions ? product.logoOptions[0].id : product.category === 'printed' ? 'center-chest' : 'none'}
          printImage={defaultPrint?.image || null}
          ideaText={product.category === 'printed' ? 'KODI STUDIO' : ''}
          showGuide={false}
          compact
          flatSurface
        />
        <span className="product-badge">{pick(product.badge)}</span>
      </div>

      <div className="product-body">
        <div className="product-top-row">
          <h3 className="product-title">{pick(product.name)}</h3>
          <span className="product-price">
            {maxPrice > product.price ? `${product.price}–${maxPrice}` : product.price} {currency}
          </span>
        </div>

        <p className="product-sub">{pick(product.subtitle)}</p>

        <div className="swatch-row">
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
          style={{ width: '100%', marginTop: 'auto' }}
          onClick={() => onOpenQuickShop(product, previewColor)}
        >
          {t.catalog.selectOptions}
        </button>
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
    { id: 'stonewashed', label: t.catalog.filters.stonewashed },
    { id: 'basics', label: t.catalog.filters.basics },
    { id: 'printed', label: t.catalog.filters.printed },
  ];

  const visibleProducts =
    filter === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => (p.categories || [p.category]).includes(filter));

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

        <div className="products-grid">
          {visibleProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onOpenQuickShop={(prod, color) => setActiveProductModal({ product: prod, color })}
            />
          ))}
        </div>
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
