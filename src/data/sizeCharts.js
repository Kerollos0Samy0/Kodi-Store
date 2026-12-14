// جداول المقاسات الفعلية المستخرجة من بيانات Kodi Winter 26 (بالسنتيمتر)
export const SIZE_CHARTS = {
  oversizeHoodie: {
    id: 'oversizeHoodie',
    label: 'هودي أوفر سايز',
    sublabel: 'قَصّة واسعة (Drop Shoulder)',
    rows: [
      { size: 'M', length: 77, width: 61, weightHint: '60 - 75 كجم' },
      { size: 'L', length: 79, width: 62.5, weightHint: '75 - 88 كجم' },
      { size: 'XL', length: 81, width: 64.5, weightHint: '88 - 102 كجم' },
      { size: '2XL', length: 83, width: 67, weightHint: '102 - 118 كجم' },
    ],
  },
  regularHoodie: {
    id: 'regularHoodie',
    label: 'هودي تلبيس عادي',
    sublabel: 'قَصّة كلاسيك مظبوطة',
    rows: [
      { size: 'M', length: 75, width: 51, weightHint: '58 - 70 كجم' },
      { size: 'L', length: 76.5, width: 53, weightHint: '70 - 80 كجم' },
      { size: 'XL', length: 79, width: 55, weightHint: '80 - 92 كجم' },
      { size: '2XL', length: 81, width: 57, weightHint: '92 - 105 كجم' },
      { size: '3XL', length: 83, width: 59, weightHint: '105 - 118 كجم' },
    ],
  },
  stonewashedHoodie: {
    id: 'stonewashedHoodie',
    label: 'هودي محجّر (Stonewashed)',
    sublabel: 'مقاسات مريحة مخصصة للمحجّر (تحقق في الشات لو حابب مقاس أوسع)',
    // ملحوظة للمؤسس: إذا كان مقاس المحجّر عندك مطابقاً للتلبيس العادي أو الأوفر سايز عدّل الجدول هنا بسهولة
    rows: [
      { size: 'M', length: 75, width: 53, weightHint: '60 - 72 كجم' },
      { size: 'L', length: 77, width: 55, weightHint: '72 - 84 كجم' },
      { size: 'XL', length: 79, width: 58, weightHint: '84 - 96 كجم' },
      { size: '2XL', length: 81, width: 61, weightHint: '96 - 110 كجم' },
    ],
  },
  crewneck: {
    id: 'crewneck',
    label: 'كرونيك (سادة / مطبوع)',
    sublabel: 'قَصّة مريحة للبس اليومي والـ Layering',
    // ملحوظة للمؤسس: عدّل الأبعاد لو كان مقاس دفعة الكرونيك مختلفاً عن هذا الجدول
    rows: [
      { size: 'M', length: 73, width: 52, weightHint: '58 - 72 كجم' },
      { size: 'L', length: 75, width: 54.5, weightHint: '72 - 84 كجم' },
      { size: 'XL', length: 77, width: 57, weightHint: '84 - 96 كجم' },
      { size: '2XL', length: 79, width: 60, weightHint: '96 - 110 كجم' },
    ],
  },
};

/**
 * حاسبة ترشيح المقاس الذكية حسب الطول والوزن ونوع القصة
 */
export function recommendSize({ heightCm, weightKg, chartId = 'oversizeHoodie', stylePref = 'balanced' }) {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!h || !w || h < 140 || h > 215 || w < 40 || w > 150) {
    return null;
  }

  // مؤشر مركب للطول والوزن
  let score = 0;
  if (w < 68) score = 0;
  else if (w < 80) score = 1;
  else if (w < 93) score = 2;
  else if (w < 107) score = 3;
  else score = 4;

  // تأثير الطول
  if (h >= 186 && score < 3) score += 1;
  else if (h >= 178 && score === 0) score = 1;
  else if (h <= 165 && score > 0 && w < 78) score -= 1;

  // تفضيل اللبس الواسع جداً أو الملموم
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
        ? 'مرشح للبس واسع ومريح جداً (Baggy Look)'
        : stylePref === 'fitted'
          ? 'مرشح للبس مظبوط ومرتب'
          : 'أفضل توازن بين الطول وعرض الصدر',
  };
}
