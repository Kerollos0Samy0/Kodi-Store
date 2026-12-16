// جداول المقاسات الفعلية (عربي / إنجليزي — بالسنتيمتر)
export const SIZE_CHARTS = {
  oversizeHoodie: {
    id: 'oversizeHoodie',
    label: { ar: 'هودي أوفر سايز', en: 'Oversized Hoodie' },
    sublabel: { ar: 'قَصّة واسعة (Drop Shoulder)', en: 'Relaxed Drop-Shoulder Fit' },
    rows: [
      { size: 'M', length: 77, width: 61, weightHint: { ar: '60 - 75 كجم', en: '60 - 75 kg' } },
      { size: 'L', length: 79, width: 62.5, weightHint: { ar: '75 - 88 كجم', en: '75 - 88 kg' } },
      { size: 'XL', length: 81, width: 64.5, weightHint: { ar: '88 - 102 كجم', en: '88 - 102 kg' } },
      { size: '2XL', length: 83, width: 67, weightHint: { ar: '102 - 118 كجم', en: '102 - 118 kg' } },
    ],
  },
  regularHoodie: {
    id: 'regularHoodie',
    label: { ar: 'هودي تلبيس عادي', en: 'Classic Hoodie' },
    sublabel: { ar: 'قَصّة كلاسيك مظبوطة', en: 'Standard Regular Cut' },
    rows: [
      { size: 'M', length: 75, width: 51, weightHint: { ar: '58 - 70 كجم', en: '58 - 70 kg' } },
      { size: 'L', length: 76.5, width: 53, weightHint: { ar: '70 - 80 كجم', en: '70 - 80 kg' } },
      { size: 'XL', length: 79, width: 55, weightHint: { ar: '80 - 92 كجم', en: '80 - 92 kg' } },
      { size: '2XL', length: 81, width: 57, weightHint: { ar: '92 - 105 كجم', en: '92 - 105 kg' } },
      { size: '3XL', length: 83, width: 59, weightHint: { ar: '105 - 118 كجم', en: '105 - 118 kg' } },
    ],
  },
  stonewashedHoodie: {
    id: 'stonewashedHoodie',
    label: { ar: 'هودي محجّر', en: 'Stonewashed' },
    sublabel: { ar: 'مقاسات مريحة للمحجّر', en: 'Comfort Street Fit' },
    rows: [
      { size: 'M', length: 75, width: 53, weightHint: { ar: '60 - 72 كجم', en: '60 - 72 kg' } },
      { size: 'L', length: 77, width: 55, weightHint: { ar: '72 - 84 كجم', en: '72 - 84 kg' } },
      { size: 'XL', length: 79, width: 58, weightHint: { ar: '84 - 96 كجم', en: '84 - 96 kg' } },
      { size: '2XL', length: 81, width: 61, weightHint: { ar: '96 - 110 كجم', en: '96 - 110 kg' } },
    ],
  },
  crewneck: {
    id: 'crewneck',
    label: { ar: 'كرونيك', en: 'Crewneck' },
    sublabel: { ar: 'قَصّة يومية مرتبة', en: 'Clean Daily Cut' },
    rows: [
      { size: 'M', length: 73, width: 52, weightHint: { ar: '58 - 72 كجم', en: '58 - 72 kg' } },
      { size: 'L', length: 75, width: 54.5, weightHint: { ar: '72 - 84 كجم', en: '72 - 84 kg' } },
      { size: 'XL', length: 77, width: 57, weightHint: { ar: '84 - 96 كجم', en: '84 - 96 kg' } },
      { size: '2XL', length: 79, width: 60, weightHint: { ar: '96 - 110 كجم', en: '96 - 110 kg' } },
    ],
  },
  halfZip: {
    id: 'halfZip',
    label: { ar: 'نص سوستة', en: 'Half-Zip' },
    sublabel: { ar: 'كول عالي وقَصّة مريحة', en: 'Relaxed Mock-Neck Cut' },
    rows: [
      { size: 'M', length: 73, width: 53, weightHint: { ar: '58 - 72 كجم', en: '58 - 72 kg' } },
      { size: 'L', length: 75, width: 55.5, weightHint: { ar: '72 - 84 كجم', en: '72 - 84 kg' } },
      { size: 'XL', length: 77, width: 58, weightHint: { ar: '84 - 96 كجم', en: '84 - 96 kg' } },
      { size: '2XL', length: 79, width: 61, weightHint: { ar: '96 - 110 كجم', en: '96 - 110 kg' } },
    ],
  },
  wideLegPants: {
    id: 'wideLegPants',
    label: { ar: 'بنطلون وايد ليج', en: 'Wide-Leg Pants' },
    sublabel: { ar: 'الطول × عرض الوسط مفرود (سم)', en: 'Outseam Length × Waist Width (cm)' },
    rows: [
      { size: 'M', length: 101, width: 37, weightHint: { ar: '58 - 72 كجم', en: '58 - 72 kg' } },
      { size: 'L', length: 103, width: 39.5, weightHint: { ar: '72 - 84 كجم', en: '72 - 84 kg' } },
      { size: 'XL', length: 105, width: 42, weightHint: { ar: '84 - 96 كجم', en: '84 - 96 kg' } },
      { size: '2XL', length: 107, width: 45, weightHint: { ar: '96 - 110 كجم', en: '96 - 110 kg' } },
    ],
  },
};

export function recommendSize({ heightCm, weightKg, chartId = 'oversizeHoodie', stylePref = 'balanced' }) {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!h || !w || h < 140 || h > 215 || w < 40 || w > 150) {
    return null;
  }

  let score = 0;
  if (w < 68) score = 0;
  else if (w < 80) score = 1;
  else if (w < 93) score = 2;
  else if (w < 107) score = 3;
  else score = 4;

  if (h >= 186 && score < 3) score += 1;
  else if (h >= 178 && score === 0) score = 1;
  else if (h <= 165 && score > 0 && w < 78) score -= 1;

  if (stylePref === 'baggy') score += 1;
  if (stylePref === 'fitted' && score > 0) score -= 1;

  const chart = SIZE_CHARTS[chartId] || SIZE_CHARTS.oversizeHoodie;
  const clampedIdx = Math.max(0, Math.min(chart.rows.length - 1, score));
  const row = chart.rows[clampedIdx];

  return {
    ...row,
    chartLabel: chart.label,
    note:
      stylePref === 'baggy'
        ? { ar: 'مرشح للبس واسع (Baggy Look)', en: 'Recommended for an extra-relaxed fit' }
        : stylePref === 'fitted'
          ? { ar: 'مرشح للبس مظبوط ومرتب', en: 'Recommended for a clean tailored fit' }
          : { ar: 'أفضل توازن بين الطول والعرض', en: 'Optimal chest-to-length balance' },
  };
}
