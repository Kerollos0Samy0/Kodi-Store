import { useState } from 'react';
import { Calculator, Check } from 'lucide-react';
import { SIZE_CHARTS, recommendSize } from '../data/sizeCharts';
import { useLanguage } from '../context/LanguageContext';

export default function SizeGuideSection({ initialChartId = 'oversizeHoodie', inModal = false }) {
  const { t, lang, pick } = useLanguage();
  const [activeChartId, setActiveChartId] = useState(
    SIZE_CHARTS[initialChartId] ? initialChartId : 'oversizeHoodie'
  );
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('76');
  const [stylePref, setStylePref] = useState('balanced');

  const activeChart = SIZE_CHARTS[activeChartId] || SIZE_CHARTS.oversizeHoodie;
  const recommendation = recommendSize({
    heightCm,
    weightKg,
    chartId: activeChartId,
    stylePref,
  });

  const cmUnit = lang === 'ar' ? 'سم' : 'cm';

  const content = (
    <>
      <div className="section-header" style={{ marginBottom: inModal ? 14 : 22 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: inModal ? '1.3rem' : undefined }}>
            {t.sizes.title}
          </h2>
          <p className="section-subtitle">{t.sizes.subtitle}</p>
        </div>
      </div>

      <div className="filter-pills" style={{ marginBottom: 16 }}>
        {Object.values(SIZE_CHARTS).map((ch) => (
          <button
            key={ch.id}
            type="button"
            className={`pill-btn ${activeChartId === ch.id ? 'active' : ''}`}
            onClick={() => setActiveChartId(ch.id)}
          >
            {pick(ch.label)}
          </button>
        ))}
      </div>

      <div className="size-grid" style={inModal ? { gridTemplateColumns: '1fr' } : undefined}>
        <div className="size-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>{pick(activeChart.label)}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{pick(activeChart.sublabel)}</p>
            </div>
            <span
              style={{
                background: 'var(--surface-warm)',
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 999,
              }}
            >
              {t.sizes.unitBadge}
            </span>
          </div>

          <div className="table-scroll">
            <table className="size-table">
              <thead>
                <tr>
                  <th>{t.sizes.colSize}</th>
                  <th>{t.sizes.colLength}</th>
                  <th>{t.sizes.colWidth}</th>
                  <th>{t.sizes.colWeight}</th>
                </tr>
              </thead>
              <tbody>
                {activeChart.rows.map((row) => {
                  const isRec = recommendation && recommendation.size === row.size;
                  return (
                    <tr key={row.size} className={isRec ? 'recommended-row' : ''}>
                      <td>
                        <strong className="ltr">{row.size}</strong> {isRec ? t.sizes.recommendedTag : ''}
                      </td>
                      <td>
                        {row.length} {cmUnit}
                      </td>
                      <td>
                        {row.width} {cmUnit}
                      </td>
                      <td>{pick(row.weightHint)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="size-card" style={{ background: '#FAF8F5' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calculator size={16} color="var(--accent)" />
            <span>{t.sizes.calcTitle}</span>
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <div>
              <label className="field-label">{t.sizes.heightLabel}</label>
              <input
                type="number"
                className="text-input"
                min="140"
                max="215"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">{t.sizes.weightLabel}</label>
              <input
                type="number"
                className="text-input"
                min="40"
                max="150"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label className="field-label">{t.sizes.prefLabel}</label>
            <div className="chip-row">
              {['fitted', 'balanced', 'baggy'].map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`chip-btn ${stylePref === id ? 'active' : ''}`}
                  onClick={() => setStylePref(id)}
                >
                  {t.sizes.prefs[id]}
                </button>
              ))}
            </div>
          </div>

          {recommendation ? (
            <div className="calc-result">
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                {t.sizes.resultTitle.replace('{chart}', pick(recommendation.chartLabel))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                <strong style={{ fontSize: '1.3rem', color: 'var(--accent)' }} className="ltr">
                  <Check size={17} style={{ display: 'inline', verticalAlign: 'middle' }} /> {recommendation.size}
                </strong>
                <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                  ({recommendation.length} × {recommendation.width} {cmUnit})
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', marginTop: 3 }}>{pick(recommendation.note)}</p>
            </div>
          ) : (
            <p style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>{t.sizes.invalidHint}</p>
          )}

          {!inModal && (
            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <svg viewBox="0 0 120 110" width="76" height="70" aria-hidden="true">
                <path
                  d="M32,18 L46,14 Q60,18 74,14 L88,18 L108,42 L112,85 L97,87 L91,52 L89,98 L31,98 L29,52 L23,87 L8,85 L12,42 Z"
                  fill="#EFE8DF"
                  stroke="#181818"
                  strokeWidth="2"
                />
                <line x1="31" y1="58" x2="89" y2="58" stroke="#822e24" strokeWidth="2" strokeDasharray="3 2" />
                <text x="60" y="54" textAnchor="middle" fontSize="8" fontWeight="700" fill="#822e24">
                  {t.sizes.diagramWidth}
                </text>
                <line x1="72" y1="16" x2="72" y2="97" stroke="#181818" strokeWidth="1.6" strokeDasharray="3 2" />
                <text x="80" y="84" fontSize="8" fontWeight="700" fill="#181818">
                  {t.sizes.diagramLength}
                </text>
              </svg>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{t.sizes.homeTip}</div>
            </div>
          )}
        </div>
      </div>
    </>
  );

  if (inModal) return content;

  return (
    <section id="size-guide" className="section" style={{ background: '#F2EDE6' }}>
      <div className="container">{content}</div>
    </section>
  );
}
