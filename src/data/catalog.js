// إعدادات متجر Kodi وبيانات المنتجات
// ملحوظة للمؤسس: يمكنك تعديل الأسعار ومصاريف الشحن والألوان من هذا الملف مباشرة قبل النشر

export const STORE_CONFIG = {
  brandName: 'Kodi',
  tagline: 'Do it Yourself • Unisex Wear',
  whatsappNumber: '201030359939',
  displayPhone: '01030359939',
  instagramUrl: 'https://www.instagram.com/kodi.eg',
  tiktokUrl: 'https://www.tiktok.com/@kodi.eg',
  facebookUrl: 'https://www.facebook.com/share/1DGVpLyQiG/',
  onePieceSlots: {
    month: 'ديسمبر',
    total: 15,
    remaining: 11,
  },
};

// يمكنك إضافة رابط الصورة الرسمية لكل لون لاحقاً عبر خاصية photo: '/images/...'
export const COLORS = {
  sage: { id: 'sage', name: 'أخضر سيج', en: 'Sage Green', hex: '#5D7A6E' },
  pink: { id: 'pink', name: 'بيبي بينك', en: 'Pastel Pink', hex: '#E39AA8' },
  royal: { id: 'royal', name: 'أزرق رويال', en: 'Royal Blue', hex: '#284C8F' },
  petrol: { id: 'petrol', name: 'أزرق بترولي', en: 'Petrol Blue', hex: '#1F5C73' },
  plum: { id: 'plum', name: 'برجندي غامق', en: 'Deep Plum', hex: '#432440' },
  navy: { id: 'navy', name: 'كحلي', en: 'Navy Blue', hex: '#212B46' },
  black: { id: 'black', name: 'أسود فحمي', en: 'Jet Black', hex: '#181818' },
  charcoal: { id: 'charcoal', name: 'رمادي محجّر', en: 'Washed Charcoal', hex: '#46494E' },
  brown: { id: 'brown', name: 'بني شوكولاتة', en: 'Espresso Brown', hex: '#633725' },
  offwhite: { id: 'offwhite', name: 'أوف وايت', en: 'Off-White', hex: '#EAE4DA' },
};

// أسعار مقترحة للبيع القطاعي بناءً على تكلفة الجملة + الطباعة والتغليف (عدّلها حسب هامش ربحك)
export const PRODUCTS = [
  {
    id: 'stonewashed-hoodie',
    category: 'stonewashed',
    badge: 'الأكثر جذباً 🔥',
    name: 'هودي محجّر (Stonewashed)',
    enName: 'Stonewashed Street Hoodie',
    price: 790,
    compareAt: 890,
    fitLabel: 'Stonewashed Fit',
    chartId: 'stonewashedHoodie',
    description:
      'هودي شتوي بتأثير حجرى (Vintage Washed) وخامة قطن تقيلة مبطنة تدي مظهر Streetwear عالمي جاهز بدون مجهود.',
    highlights: ['تأثير محجّر مميز', 'قطن تقيل مبطن', 'Unisex Wear'],
    colors: ['charcoal', 'black', 'brown', 'navy', 'plum'],
    sizes: ['M', 'L', 'XL', '2XL'],
    defaultColor: 'charcoal',
    hasMockupPreview: true,
    mockupGarment: 'stonewashed',
  },
  {
    id: 'plain-hoodie',
    category: 'basics',
    badge: 'Kodi Basics',
    name: 'هودي سادة',
    enName: 'Essential Plain Hoodie',
    price: 690,
    oversizeAddOn: 30, // +30 ج.م للأوفر سايز (720 ج.م)
    fitOptions: [
      { id: 'oversize', label: 'أوفر سايز (Drop Shoulder)', chartId: 'oversizeHoodie', addPrice: 30 },
      { id: 'regular', label: 'تلبيس عادي (كلاسيك)', chartId: 'regularHoodie', addPrice: 0 },
    ],
    fitLabel: 'Oversize / Regular',
    chartId: 'oversizeHoodie',
    description:
      'القطعة الأساسية لكل يوم — خامة قطن تقيلة ناعمة من الداخل، متوفر بقَصّة أوفر سايز أو تلبيس عادي بألوان شتوية غنية.',
    highlights: ['متوفر تلبيس عادي وأوفر سايز', 'أكمام وأساور متماسكة', 'ثبات لون بعد الغسيل'],
    colors: ['sage', 'pink', 'royal', 'petrol', 'black', 'brown', 'offwhite'],
    sizes: ['M', 'L', 'XL', '2XL'],
    regularSizes: ['M', 'L', 'XL', '2XL', '3XL'],
    defaultColor: 'sage',
    hasMockupPreview: true,
    mockupGarment: 'hoodie',
  },
  {
    id: 'printed-hoodie',
    category: 'printed',
    badge: 'Studio Prints 🎨',
    name: 'هودي مطبوع',
    enName: 'Graphic Printed Hoodie',
    price: 820,
    compareAt: 920,
    fitOptions: [
      { id: 'oversize', label: 'أوفر سايز (Drop Shoulder)', chartId: 'oversizeHoodie', addPrice: 30 },
      { id: 'regular', label: 'تلبيس عادي (كلاسيك)', chartId: 'regularHoodie', addPrice: 0 },
    ],
    fitLabel: 'Oversize / Regular',
    chartId: 'oversizeHoodie',
    description:
      'اختر من تصاميم استوديو Kodi الجاهزة أو ابعتلنا تصميمك/صورتك نطبعها بجودة DTF عالية الثبات على خامة قطن تقيلة.',
    highlights: ['طباعة أصلية عالية الثبات', 'مناسب للهدايا والكابلز', 'تنفيذ خلال 2–4 أيام'],
    printThemes: ['تصميم من استوديو Kodi', 'كورة / رياضة', 'أنمي / بوب كالتشر', 'كابلز / أصدقاء', 'سأرسل صورتي على واتساب'],
    colors: ['black', 'sage', 'pink', 'royal', 'offwhite', 'brown'],
    sizes: ['M', 'L', 'XL', '2XL'],
    regularSizes: ['M', 'L', 'XL', '2XL', '3XL'],
    defaultColor: 'pink',
    hasMockupPreview: true,
    mockupGarment: 'hoodie',
  },
  {
    id: 'plain-crewneck',
    category: 'basics',
    badge: 'الأكثر عملية',
    name: 'كرونيك سادة',
    enName: 'Essential Plain Crewneck',
    price: 590,
    fitLabel: 'Crewneck Fit',
    chartId: 'crewneck',
    description:
      'سويت شيرت رقبة دائرية بدون كابيشو — مثالي للجامعة والشغل أو اللبس تحت الجاكيت (Layering) بمظهر أنيق ومرتب.',
    highlights: ['مثالي تحت الجاكيت', 'ياقة وأساور ريب عالية الجودة', 'أفضل سعر دخول للبراند'],
    colors: ['plum', 'navy', 'black', 'offwhite', 'sage'],
    sizes: ['M', 'L', 'XL', '2XL'],
    defaultColor: 'plum',
    hasMockupPreview: true,
    mockupGarment: 'crewneck',
  },
  {
    id: 'printed-crewneck',
    category: 'printed',
    badge: 'Smart Graphic',
    name: 'كرونيك مطبوع',
    enName: 'Graphic Printed Crewneck',
    price: 720,
    fitLabel: 'Crewneck Fit',
    chartId: 'crewneck',
    description:
      'نفس أناقة الكرونيك السادة مع لمسة جرافيك أو طباعة مخصصة على الصدر أو الظهر لإطلالة عصرية مختلفة عن الهوديز التقليدية.',
    highlights: ['شياكة بدون كابيشو', 'خيارات طباعة صدر أو ظهر', 'مناسب للخروجات والكافيهات'],
    printThemes: ['تصميم Minimal من Kodi', 'جملة عربية / تيبوجرافي', 'تصميم كابلز', 'سأرسل صورتي على واتساب'],
    colors: ['navy', 'plum', 'black', 'offwhite'],
    sizes: ['M', 'L', 'XL', '2XL'],
    defaultColor: 'navy',
    hasMockupPreview: true,
    mockupGarment: 'crewneck',
  },
];

export const BUNDLES = [
  {
    id: 'bundle-university',
    badge: 'الأكثر توفيراً',
    name: 'باندل الجامعة والشتاء (Layering Bundle)',
    subtitle: 'هودي أوفر سايز سادة + كرونيك سادة',
    price: 1160,
    originalPrice: 1310,
    savings: 150,
    description: 'قطعتين تغطي طول الأسبوع (الكرونيك للشغل والجامعة تحت الجاكيت + الهودي للخروجات) بخصم فوري 150 ج.م.',
    itemsSummary: '1x هودي أوفر سايز سادة + 1x كرونيك سادة',
    mockups: [
      { type: 'hoodie', hex: '#5D7A6E', printed: false },
      { type: 'crewneck', hex: '#432440', printed: false },
    ],
  },
  {
    id: 'bundle-duo-printed',
    badge: 'هدايا وكابلز 🖤',
    name: 'باندل الكابلز والأصدقاء (Duo Printed)',
    subtitle: '2 هودي مطبوع (بتصميم موحد أو تصميمين)',
    price: 1450,
    originalPrice: 1640,
    savings: 190,
    description: 'اختيار مثالي لرأس السنة وأعياد الميلاد — خصم 190 ج.م على الهوديين المطبوعين مع تغليف هدايا مرتب.',
    itemsSummary: '2x هودي مطبوع (كابلز / أصدقاء)',
    mockups: [
      { type: 'hoodie', hex: '#E39AA8', printed: true },
      { type: 'hoodie', hex: '#284C8F', printed: true },
    ],
  },
];

export const ONEPIECE_CONFIG = {
  baseGarments: [
    {
      id: 'oversize',
      label: 'هودي أوفر سايز سادة',
      sub: 'Drop Shoulder • ثقيل 100% قطن',
      price: 990,
      chartId: 'oversizeHoodie',
      mockupType: 'hoodie',
      colors: ['black', 'sage', 'pink', 'royal', 'brown', 'offwhite'],
      sizes: ['M', 'L', 'XL', '2XL'],
    },
    {
      id: 'stonewashed',
      label: 'هودي محجّر (Stonewashed)',
      sub: 'أعلى فئة • Vintage Washed',
      price: 1090,
      chartId: 'stonewashedHoodie',
      mockupType: 'stonewashed',
      colors: ['charcoal', 'black', 'brown', 'navy', 'plum'],
      sizes: ['M', 'L', 'XL', '2XL'],
    },
    {
      id: 'crewneck',
      label: 'كرونيك سادة',
      sub: 'قَصّة شيك بدون كابيشو',
      price: 890,
      chartId: 'crewneck',
      mockupType: 'crewneck',
      colors: ['plum', 'navy', 'black', 'offwhite', 'sage'],
      sizes: ['M', 'L', 'XL', '2XL'],
    },
  ],
  placements: [
    { id: 'left-chest', label: 'صدر صغير (Left Chest)', view: 'front', addPrice: 0 },
    { id: 'center-chest', label: 'وسط الصدر (Center Front)', view: 'front', addPrice: 0 },
    { id: 'full-back', label: 'ظهر كبير (Full Back)', view: 'back', addPrice: 0 },
    { id: 'front-back', label: 'صدر + ظهر معاً', view: 'back', addPrice: 100 },
  ],
  vibes: [
    'Streetwear / جريء',
    'Minimalist / هادئ',
    'تيبوجرافي عربي',
    'أنمي / جيمينج',
    'ذكرى خاصة / كابلز',
  ],
};

export const GOVERNORATES = [
  { id: 'cairo-giza', label: 'القاهرة والجيزة', shipping: 65 },
  { id: 'qalyubia-alex', label: 'القليوبية والإسكندرية', shipping: 75 },
  { id: 'delta-canal', label: 'الدلتا ومدن القناة', shipping: 80 },
  { id: 'upper-border', label: 'الصعيد والمحافظات الأخرى', shipping: 95 },
];
