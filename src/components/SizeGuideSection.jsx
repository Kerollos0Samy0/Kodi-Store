import { useState } from 'react';
import { Ruler, Calculator, Check } from 'lucide-react';
import { SIZE_CHARTS, recommendSize } from '../data/sizeCharts';

export default function SizeGuideSection({ initialChartId = 'oversizeHoodie', inModal = false }) {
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

  const content = (
    <>
      <div className="section-header" style={{ marginBottom: inModal ? 14 : 22 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: inModal ? '1.35rem' : '1.65rem' }}>
            <Ruler size={20} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 7 }} />
            جدول المقاسات والحاسبة الذكية (بالسنتيمتر)
          </h2>
          <p className="section-subtitle">
            اختار نوع القَصّة وشوف الأبعاد الدقيقة بالسم، أو احسب مقاسك المناسب فوراً بالطول والوزن.
          </p>
        </div>
      </div>

      {/* ألسنة الجداول */}
      <div className="filter-pills" style={{ marginBottom: 16 }}>
        {Object.values(SIZE_CHARTS).map((ch) => (
          <button
            key={ch.id}
            type="button"
            className={`pill-btn ${activeChartId === ch.id ? 'active' : ''}`}
            onClick={() => setActiveChartId(ch.id)}
          >
            {ch.label}
          </button>
        ))}
      </div>

      <div className="size-grid" style={inModal ? { gridTemplateColumns: '1fr' } : undefined}>
        {/* الجدول الفعلي */}
        <div className="size-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{activeChart.label}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{activeChart.sublabel}</p>
            </div>
            <span
              style={{
                background: 'var(--surface-warm)',
                fontSize: '0.76rem',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 999,
              }}
            >
              القياسات بالسنتيمتر (cm ± 1)
            </span>
          </div>

          <table className="size-table">
            <thead>
              <tr>
                <th>المقاس</th>
                <th>الطول (سم)</th>
                <th>العرض (سم)</th>
                <th>الوزن التقريبي</th>
              </tr>
            </thead>
            <tbody>
              {activeChart.rows.map((row) => {
                const isRec = recommendation && recommendation.size === row.size;
                return (
                  <tr key={row.size} className={isRec ? 'recommended-row' : ''}>
                    <td className="ltr">
                      <strong>{row.size}</strong> {isRec ? '✓ مقترح لك' : ''}
                    </td>
                    <td>{row.length} سم</td>
                    <td>{row.width} سم</td>
                    <td>{row.weightHint}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 10 }}>
            💡 <strong>نصيحة سريعة:</strong> عرض القطعة يُقاس أفقياً من تحت الإبط للإبط، والطول من أعلى الكتف حتى نهاية الكمر.
          </p>
        </div>

        {/* الحاسبة الذكية + الرسم التوضيحي */}
        <div className="size-card" style={{ background: '#FAF8F5' }}>
          <h3 style={{ fontSize: '1.02rem', fontWeight: 800, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calculator size={17} color="var(--accent)" />
            <span>احسب مقاسك بالوزن والطول</span>
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <div>
              <label className="field-label">الطول (سم)</label>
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
              <label className="field-label">الوزن (كجم)</label>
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
            <label className="field-label">بتحب اللبس عامل إزاي؟</label>
            <div className="chip-row">
              {[
                { id: 'fitted', label: 'مظبوط وملموم' },
                { id: 'balanced', label: 'مريح ومتوازن' },
                { id: 'baggy', label: 'أوفر سايز واسع جداً' },
              ].map((pref) => (
                <button
                  key={pref.id}
                  type="button"
                  className={`chip-btn ${stylePref === pref.id ? 'active' : ''}`}
                  onClick={() => setStylePref(pref.id)}
                >
                  {pref.label}
                </button>
              ))}
            </div>
          </div>

          {recommendation ? (
            <div className="calc-result">
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>المقاس الأنسب لك في {recommendation.chartLabel}:</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                <strong style={{ fontSize: '1.35rem', color: 'var(--accent)' }} className="ltr">
                  <Check size={18} style={{ display: 'inline', verticalAlign: 'middle' }} /> {recommendation.size}
                </strong>
                <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                  ({recommendation.length} × {recommendation.width} سم)
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', marginTop: 4 }}>{recommendation.note}</p>
            </div>
          ) : (
            <p style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>أدخل طولاً (140–215 سم) ووزناً (40–150 كجم) لحساب المقاس.</p>
          )}

          {!inModal && (
            <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <svg viewBox="0 0 120 110" width="84" height="77" aria-hidden="true">
                <path
                  d="M32,18 L46,14 Q60,18 74,14 L88,18 L108,42 L112,85 L97,87 L91,52 L89,98 L31,98 L29,52 L23,87 L8,85 L12,42 Z"
                  fill="#EFE8DF"
                  stroke="#181818"
                  strokeWidth="2"
                />
                <line x1="31" y1="58" x2="89" y2="58" stroke="#7A2E2E" strokeWidth="2" strokeDasharray="3 2" />
                <text x="60" y="54" textAnchor="middle" fontSize="8" fontWeight="700" fill="#7A2E2E">
                  العرض
                </text>
                <line x1="72" y1="16" x2="72" y2="97" stroke="#181818" strokeWidth="1.6" strokeDasharray="3 2" />
                <text x="80" y="84" fontSize="8" fontWeight="700" fill="#181818">
                  الطول
                </text>
              </svg>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                <strong>طريقة التأكد في البيت:</strong> قِس هودي أو سويت شيرت بتحب تلبيسه وهو مفرود على السرير، وقارن العرض والطول بالجدول.
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );

  if (inModal) return content;

  return (
    <section id="size-guide" className="section" style={{ background: '#F4EFE8' }}>
      <div className="container">{content}</div>
    </section>
  );
}
