import { useState } from 'react';
import { PRODUCTS, COLORS } from '../data/catalog';
import { useLanguage } from '../context/languageStore';
import GarmentMockup from './GarmentMockup';

function ProductCard({ product, onOpenQuickShop }) {
  const { lang, t, pick, currency } = useLanguage();
  const [previewColor, setPreviewColor] = useState(product.defaultColor);
  const [cardView, setCardView] = useState(product.category === 'printed' ? 'back' : 'front');
  const isComingSoon = product.category === 'printed';

  const activeColorObj = COLORS[previewColor] || COLORS.black;
  const defaultPrint = product.printThemes?.find((pt) => pt.id === product.defaultPrintId) || product.printThemes?.[0];
  const maxPrice = product.fitOptions
    ? product.price + Math.max(...product.fitOptions.map((f) => f.addPrice))
    : product.price;

  return (
    <article
      className={`product-card ${isComingSoon ? 'is-coming-soon' : ''}`}
      aria-disabled={isComingSoon || undefined}
    >
      <div className="product-media has-photo">
        {isComingSoon ? (
          <div className="product-media-trigger">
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
          </div>
        ) : (
          <button
            type="button"
            className="product-media-trigger"
            aria-label={pick(product.name)}
            onClick={() => onOpenQuickShop(product, previewColor)}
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
          </button>
        )}
        <span className="product-badge">{pick(product.badge)}</span>
        {isComingSoon ? (
          <span className="coming-soon-card-tag">{t.catalog.comingSoonBadge}</span>
        ) : (
          product.mockupGarment === 'wideleg' && (
            <div className="card-view-toggle">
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
            </div>
          )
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
                  disabled={isComingSoon}
                  tabIndex={isComingSoon ? -1 : undefined}
                  className={`swatch ${previewColor === cId ? 'active' : ''}`}
                  style={{ backgroundColor: c.hex }}
                  onClick={isComingSoon ? undefined : () => setPreviewColor(cId)}
                />
              );
            })}
          </div>

          <button
            type="button"
            disabled={isComingSoon}
            tabIndex={isComingSoon ? -1 : undefined}
            className="btn btn-light btn-sm"
            style={{ width: '100%' }}
            onClick={isComingSoon ? undefined : () => onOpenQuickShop(product, previewColor)}
          >
            {isComingSoon ? t.catalog.comingSoonBtn : t.catalog.selectOptions}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CatalogSection({ onOpenQuickShop }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('all');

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

  const openModal = (prod, color) => {
    if (prod?.category === 'printed') return;
    onOpenQuickShop?.(prod, color);
  };

  const renderComingSoonShowcase = (items, gridClass = 'products-grid') => (
    <div className="coming-soon-showcase">
      <div className={`${gridClass} coming-soon-grid`} inert={true} aria-hidden="true">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} onOpenQuickShop={openModal} />
        ))}
      </div>
      <div className="coming-soon-overlay">
        <div className="coming-soon-banner">
          <span className="coming-soon-kicker">{t.catalog.comingSoonTitle}</span>
          <p>{t.catalog.comingSoonSub}</p>
        </div>
      </div>
    </div>
  );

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
              <div className="products-grid products-grid-3">
                {basicsProducts.map((p) => (
                  <ProductCard key={p.id} product={p} onOpenQuickShop={openModal} />
                ))}
              </div>
            </div>

            <div className="catalog-group">
              <div className="catalog-group-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h3>{t.catalog.groups.printedTitle}</h3>
                  <span className="coming-soon-head-pill">{t.catalog.comingSoonBadge}</span>
                </div>
                <p>{t.catalog.groups.printedSub}</p>
              </div>
              {renderComingSoonShowcase(printedProducts, 'products-grid')}
            </div>
          </div>
        ) : filter === 'printed' ? (
          renderComingSoonShowcase(visibleProducts, filteredGridClass)
        ) : (
          <div className={filteredGridClass}>
            {visibleProducts.map((p) => (
              <ProductCard key={p.id} product={p} onOpenQuickShop={openModal} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
