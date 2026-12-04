import type { CatalogItem } from './types';

export const PLAYER_IMGS = [
  '/images/sprite-player-1.jpg',
  '/images/sprite-player-2.jpg',
  '/images/sprite-player-3.jpg',
  '/images/sprite-player-1.jpg',
  '/images/sprite-player-2.jpg',
  '/images/sprite-player-3.jpg',
  '/images/sprite-helper-1.jpg',
  '/images/sprite-player-2.jpg',
];
export const ENEMY_IMGS = [
  '/images/sprite-enemy-1.jpg',
  '/images/sprite-enemy-2.jpg',
  '/images/sprite-boss-1.jpg',
  '/images/sprite-enemy-1.jpg',
];
export const HELPER_IMGS = [
  '/images/sprite-helper-1.jpg',
  '/images/sprite-helper-2.jpg',
  '/images/sprite-player-1.jpg',
];
export const BOSS_IMGS = ['/images/sprite-boss-1.jpg', '/images/sprite-enemy-2.jpg', '/images/sprite-boss-1.jpg'];
export const SKY_IMGS = [
  '/images/sky-bg-1.jpg',
  '/images/sky-bg-2.jpg',
  '/images/sky-bg-3.jpg',
  '/images/sky-bg-4.jpg',
  '/images/sky-bg-5.jpg',
  '/images/sky-bg-6.jpg',
  '/images/sky-bg-7.jpg',
  '/images/sky-bg-8.jpg',
];

const COLORS = ['#38bdf8', '#f97316', '#f43f5e', '#a855f7', '#22c55e', '#eab308', '#06b6d4', '#fb7185', '#84cc16', '#f59e0b'];
const RARITY = ['عادي', 'نادر', 'ملحمي', 'أسطوري', 'خرافي', 'مرعب'];
const JET_P = ['صقر', 'رعد', 'شهاب', 'عاصفة', 'نمر', 'برق', 'تنين', 'فهد', 'صاعقة', 'جبار', 'نسر', 'لهيب', 'ظل', 'إعصار', 'موج'];
const JET_S = ['الليل', 'الدمار', 'الفضاء', 'اللهب', 'الجليد', 'الرعب', 'الذهب', 'الظل', 'العاصفة', 'الحديد'];
const SCARY = ['الهاوية', 'الجمجمة', 'الوهم', 'الكابوس', 'الشيطان', 'المقبرة', 'الدم', 'الرماد', 'الخراب', 'الليل'];
const HELP = ['جناح', 'درون', 'حارس', 'رفيق', 'ظل', 'مدفع', 'درع', 'قناص', 'إشارة', 'مرافق'];
const WPN = ['رشاش', 'مدفع', 'ليزر', 'بلازما', 'قاذف', 'مدمر', 'شواظ', 'إبرة', 'عاصفة', 'هاون'];

function mk(
  id: string,
  name: string,
  desc: string,
  category: CatalogItem['category'],
  price: number,
  img: string,
  power: number,
  fireLines: number,
  fireRate: number,
  hpBonus: number,
  shieldBonus: number,
  missileBonus: number,
  color: string,
  rarity: string,
): CatalogItem {
  return { id, name, desc, category, price, img, power, fireLines, fireRate, hpBonus, shieldBonus, missileBonus, color, rarity };
}

function rangeItems(
  count: number,
  builder: (i: number) => CatalogItem,
): CatalogItem[] {
  const out: CatalogItem[] = [];
  for (let i = 0; i < count; i++) out.push(builder(i));
  return out;
}

export const PLAYER_JETS = rangeItems(380, (i) =>
  mk(
    `jet-${i + 1}`,
    i === 0 ? 'الحكومة' : `${JET_P[i % JET_P.length]} ${JET_S[i % JET_S.length]} ${i + 1}`,
    'طائرة قتالية بتصميم مختلف وطلقات متعددة وقوة أعلى من السابقة.',
    'jets',
    500_000 + i * 85_000 + Math.floor(i / 10) * 40_000,
    PLAYER_IMGS[i % 8],
    12 + i * 2,
    1 + (i % 8),
    180 - Math.min(i, 120),
    40 + i,
    Math.floor(i / 3),
    Math.floor(i / 12),
    COLORS[i % 10],
    RARITY[Math.min(Math.floor(i / 70), 5)],
  ),
);

export const NEW_HORROR_JETS: CatalogItem[] = [
  mk('horror-new-1', 'الرعب القرمزي', 'طائرة مرعبة جديدة بقوة تدمير عالية وتصميم مختلف كلياً.', 'scaryJets', 6_500_000, PLAYER_IMGS[5], 220, 8, 90, 260, 80, 4, '#ef4444', 'مرعب'),
  mk('horror-new-2', 'الظل الجهنمي', 'طائرة مرعبة جديدة بطلقات كثيفة ودروع قوية.', 'scaryJets', 7_800_000, PLAYER_IMGS[3], 260, 9, 80, 300, 95, 5, '#7c3aed', 'مرعب'),
  mk('horror-new-3', 'الفناء الذهبي', 'أقوى طائرة مرعبة جديدة بستة خطوط نيران وقوة هائلة.', 'scaryJets', 9_400_000, PLAYER_IMGS[1], 320, 10, 70, 360, 120, 6, '#f59e0b', 'مرعب'),
];

export const TERROR_FLEET: CatalogItem[] = rangeItems(150, (i) => {
  const t = i / 149;
  const once = Math.round(6_000_000 + t * 19_000_000);
  const perm = Math.round(10_000_000 + t * 90_000_000);
  const it = mk(
    `terror-${i + 1}`,
    `مرعب ${SCARY[i % SCARY.length]} ${i + 1}`,
    'تصميم مرعب ومخيف مختلف كلياً وقوة أعلى.',
    'scaryJets',
    once,
    PLAYER_IMGS[(i + 2) % 8],
    100 + i * 3,
    4 + (i % 8),
    120 - Math.min(i, 70),
    160 + i * 2,
    40 + i,
    3 + Math.floor(i / 12),
    COLORS[(i + 5) % 10],
    'مرعب',
  );
  it.permPrice = perm;
  return it;
});

export const SCARY_JETS = [
  ...NEW_HORROR_JETS,
  ...rangeItems(150, (i) =>
  mk(
    `scary-${i + 1}`,
    `مرعب ${SCARY[i % SCARY.length]} ${i + 1}`,
    'تصميم مرعب يطلق رشقات كثيفة ومدمرة.',
    'scaryJets',
    2_400_000 + i * 140_000,
    PLAYER_IMGS[(i + 3) % 8],
    80 + i * 4,
    3 + (i % 10),
    140 - Math.min(i, 90),
    120 + i * 2,
    20 + i,
    2 + Math.floor(i / 8),
    COLORS[(i + 2) % 10],
    'مرعب',
  ),
),
  ...TERROR_FLEET,
];

const BASE_HELPERS: CatalogItem[] = [
  mk('help-1', 'ميرو', 'المساعدة الأساسية ميرو بقوة محيطية خاصة.', 'helpers', 500_000, HELPER_IMGS[0], 28, 3, 140, 40, 18, 1, '#f472b6', 'خرافي'),
  mk('help-elite-1', 'ميرو الدموي', 'مساعدة مرعبة بلون قرمزي وقوة عالية.', 'helpers', 2_800_000, HELPER_IMGS[1], 70, 4, 130, 80, 40, 2, '#ef4444', 'مرعب'),
  mk('help-elite-2', 'ميرو السام', 'مساعدة سامة بلون أخضر مرعب مختلف.', 'helpers', 3_100_000, HELPER_IMGS[2], 78, 4, 125, 86, 44, 2, '#22c55e', 'مرعب'),
  mk('help-elite-3', 'ميرو الجليدي', 'مساعدة جليدية بلون أزرق مرعب جديد.', 'helpers', 3_400_000, HELPER_IMGS[0], 86, 5, 120, 92, 48, 3, '#38bdf8', 'مرعب'),
  mk('help-elite-4', 'ميرو البنفسجي', 'مساعدة بنفسجية مرعبة بتصميم مختلف كلياً.', 'helpers', 3_800_000, HELPER_IMGS[1], 94, 5, 115, 100, 55, 3, '#a855f7', 'مرعب'),
  mk('help-elite-5', 'ميرو الذهبي', 'أقوى مساعدة ذهبية مرعبة بألوان فريدة.', 'helpers', 4_400_000, HELPER_IMGS[2], 110, 6, 110, 120, 70, 4, '#facc15', 'مرعب'),
];

export const HELPER_JETS = [
  ...BASE_HELPERS,
  ...rangeItems(349, (i) =>
    mk(
      `help-${i + 2}`,
      `${HELP[i % HELP.length]} محيطي ${i + 2}`,
      'طائرة مساعدة محيطية بشكل وقوة مختلفين.',
      'helpers',
      500_000 + (i + 1) * 70_000,
      HELPER_IMGS[(i + 1) % 3],
      8 + i,
      1 + (i % 4),
      220 - Math.min(i, 100),
      10 + Math.floor(i / 2),
      Math.floor(i / 4),
      Math.floor(i / 20),
      COLORS[i % 10],
      RARITY[Math.min(Math.floor(i / 80), 5)],
    ),
  ),
];

const CRAFT_NAMES = ['النسر حكومة', 'صقر السيادة', 'رعد القيادة', 'درع الوطن', 'برق الحراسة', 'شهاب النخبة', 'جبار الميدان', 'فهد الضربة', 'صاعقة الجو', 'لهيب النصر'];
const CRAFT_COLORS = ['#facc15', '#38bdf8', '#fb7185', '#a78bfa', '#34d399', '#f97316', '#e879f9', '#22d3ee', '#f472b6', '#84cc16'];

export const CRAFT_JETS: CatalogItem[] = rangeItems(100, (i) => {
  const t = i / 99;
  const it = mk(
    `craft-${i + 1}`,
    i === 0 ? 'النسر حكومة' : `${CRAFT_NAMES[i % CRAFT_NAMES.length]} ${i + 1}`,
    'طائرة حرفية حربية بتصميم وهيكل مختلف، إضاءة احترافية، صواريخ خارقة مدمرة، و3 صواريخ نووية. نقاط حياة مميزة وقوية.',
    'craftJets',
    Math.round(4_500_000 + t * 18_000_000),
    PLAYER_IMGS[i % 8],
    180 + i * 6,
    4 + (i % 6),
    95 - Math.min(i, 40),
    280 + i * 8,
    90 + i * 2,
    8 + Math.floor(i / 5),
    CRAFT_COLORS[i % CRAFT_COLORS.length],
    i > 80 ? 'خرافي' : i > 40 ? 'أسطوري' : 'ملحمي',
  );
  it.permPrice = Math.round(12_000_000 + t * 70_000_000);
  return it;
});

const WAR_HELP = ['مرافق حربي', 'درون قتال', 'جناح ضارب', 'حارس الجو', 'مدفع مساند', 'صقر الدعم', 'ظل النسر', 'قاذف محيط', 'درع متحرك', 'قناص جوي'];

export const WAR_HELPERS: CatalogItem[] = rangeItems(150, (i) =>
  mk(
    `warhelp-${i + 1}`,
    `${WAR_HELP[i % WAR_HELP.length]} ${i + 1}`,
    'مساعدة حربية بتصميم عسكري مختلف وقوة إطلاق خط واحد قوية.',
    'helpers',
    900_000 + i * 95_000,
    HELPER_IMGS[i % 3],
    40 + i * 2,
    1,
    150 - Math.min(i, 70),
    50 + i,
    20 + Math.floor(i / 2),
    2 + Math.floor(i / 15),
    CRAFT_COLORS[i % CRAFT_COLORS.length],
    RARITY[Math.min(Math.floor(i / 30), 5)],
  ),
);

export const NUKES = [
  mk('nuke-normal', 'نووي عادي', 'يدمر المرحلة بالكامل وينقلك للتالية.', 'nukes', 1_200_000, '/images/nuke-icon.jpg', 1, 0, 0, 0, 0, 0, '#fb923c', 'أسطوري'),
  mk('nuke-strong', 'نووي قوي', 'انفجار أعظم ونقل فوري مع مكافأة أعلى.', 'nukes', 3_500_000, '/images/nuke-icon.jpg', 2, 0, 0, 0, 0, 0, '#ef4444', 'خرافي'),
  mk('nuke-ultra', 'نووي خارق', 'أقوى تدمير ممكن للمرحلة.', 'nukes', 8_000_000, '/images/nuclear-blast.jpg', 3, 0, 0, 0, 0, 0, '#facc15', 'مرعب'),
];

export const MISSILES = rangeItems(40, (i) =>
  mk(
    `mis-${i + 1}`,
    `صواريخ سريعة ${i + 1}`,
    'تطلق صواريخ سريعة ومدمرة حتى الفوز أو الخسارة.',
    'missiles',
    650_000 + i * 90_000,
    '/images/missiles.jpg',
    20 + i * 3,
    0,
    90 - Math.min(i, 50),
    0,
    0,
    3 + i,
    COLORS[i % 10],
    RARITY[Math.min(Math.floor(i / 8), 5)],
  ),
);

export const LINE_PACKS = rangeItems(20, (i) => {
  const n = i + 1;
  return mk(
    `lines-${n}`,
    `حزمة خطوط نيران ×${n}`,
    'اشتر عدد خطوط النيران. السعر يرتفع مع العدد.',
    'lines',
    500_000 * n + i * 180_000,
    '/images/missiles.jpg',
    n * 5,
    n,
    0,
    0,
    0,
    0,
    '#38bdf8',
    'نادر',
  );
});

export const WEAPONS = rangeItems(100, (i) =>
  mk(
    `wpn-${i + 1}`,
    `${WPN[i % WPN.length]} سريع ${i + 1}`,
    'سلاح سريع بلون وتأثير مختلف: دروع وصواريخ ومفرقات.',
    'weapons',
    500_000 + i * 95_000,
    '/images/missiles.jpg',
    15 + i * 2,
    1 + (i % 6),
    160 - Math.min(i, 100),
    i,
    Math.floor(i / 2),
    Math.floor(i / 5),
    COLORS[i % 10],
    RARITY[Math.min(Math.floor(i / 20), 5)],
  ),
);

const FEATURE_DEFS: [string, string][] = [
  ['مضاعفة الضرر', 'يزيد ضرر الطلقات بنسبة كبيرة'],
  ['مغناطيس الصناديق', 'يجذب الصناديق المتساقطة'],
  ['إصلاح تلقائي', 'يعيد جزءاً من الدم كل عدة ثوان'],
  ['درع طوارئ', 'يمنح درعاً عند انخفاض الدم'],
  ['عملات إضافية', 'زيادة مكافأة المراحل'],
  ['تسريع الطائرة', 'حركة أسرع داخل المعركة'],
  ['طلقات خارقة', 'تخترق أكثر من عدو'],
  ['انتشار ناري', 'انفجار صغير عند الإصابة'],
  ['تعقب تلقائي', 'الطلقات تنحرف نحو الأعداء'],
  ['حماية المساعدات', 'المساعدات تتحمل ضربات أكثر'],
  ['حقل شفاء', 'يستعيد الدم عند جمع صندوق'],
  ['صد القذائف', 'فرصة لإلغاء طلقة معادية'],
  ['صواريخ متتابعة', 'صاروخ إضافي كل فترة'],
  ['صندوق ذهبي', 'فرصة صندوق عملات'],
  ['تجميد العدو', 'يبطئ الأعداء قليلاً'],
  ['امتصاص الدرع', 'جزء من الضرر يتحول لدرع'],
  ['رؤية القذائف', 'طلقات أوضح وأعرض'],
  ['زيادة الخبرة', 'مكافأة اجتياز أعلى'],
  ['انفجار القتل', 'العدو ينفجر ويضر من حوله'],
  ['صدمة نووية خفيفة', 'موجة ضرر عند بدء الجولة'],
  ['مدفع ثانوي', 'خط نيران إضافي مجاني مؤقت'],
  ['تعزيز المساعد', 'المساعد يطلق أسرع'],
  ['درع ذهبي', 'درع ابتدائي أقوى'],
  ['صيانة فورية', 'استعادة دم عند قتل الزعيم جزئياً'],
  ['صائد الزعماء', 'ضرر إضافي على الزعيم'],
  ['مخزن صواريخ', 'بداية الجولة بصاروخ مجاني إن وجد'],
  ['مقاومة اللهب', 'تقليل ضرر طلقات العدو'],
  ['جمع مزدوج', 'صندوقان أحياناً'],
  ['طلقة حارقة', 'ضرر مستمر خفيف'],
  ['دقة عالية', 'الطلقات أضيق وأقوى'],
  ['انقضاض', 'اندفاع سريع عند الحركة'],
  ['رادار', 'يظهر الزعيم مبكراً بشريط'],
  ['إمداد', 'فرصة صندوق دم أعلى'],
  ['جدار ناري', 'خط حماية أمامك'],
  ['شحن نووي', 'النووي أقوى إن استخدم'],
  ['صوت الحرب', 'تعزيز معنوي بصري'],
  ['طلاء مرعب', 'يرعب الأعداء فيبطئون'],
  ['قلب حديدي', 'دم أساسي أعلى'],
];

export const FEATURES = FEATURE_DEFS.map(([name, desc], i) =>
  mk(
    `feat-${i + 1}`,
    name,
    desc,
    'features',
    800_000 + i * 220_000,
    '/images/shield.jpg',
    10 + i * 3,
    0,
    0,
    (i % 5) * 20,
    (i % 4) * 15,
    0,
    COLORS[i % 10],
    'ملحمي',
  ),
);

export const SHIELDS = rangeItems(24, (i) =>
  mk(
    `sh-${i + 1}`,
    `درع حماية ${i + 1}`,
    'درع حماية ملون يمتص ضربات العدو.',
    'shields',
    700_000 + i * 150_000,
    '/images/shield.jpg',
    8 + i,
    0,
    0,
    0,
    40 + i * 12,
    0,
    COLORS[i % 10],
    'نادر',
  ),
);

const VIP_IMGS = ['/images/vip-jet-a.jpg', '/images/vip-jet-b.jpg', '/images/vip-jet-c.jpg'];

export const VIP_EXCLUSIVE_JETS: { id: string; name: string; desc: string; img: string; color: string }[] = [
  {
    id: 'vip-jet-1',
    name: 'الصقر الذهبي الإمبراطوري',
    desc: 'تصميم حصري فريد بالكامل غير موجود لأي طائرة أخرى في اللعبة، هيكل ذهبي أسود لامع بمحركين مزدوجين ملتهبين، حصرية 100% لأعضاء VIP فقط.',
    img: '/images/vip-jet-new-1.png',
    color: '#facc15',
  },
  {
    id: 'vip-jet-2',
    name: 'الشبح البنفسجي الملكي',
    desc: 'مجسم عضوي منحني فريد من نوعه بالكامل، بلورات طاقة بنفسجية متوهجة ولمسات ذهبية ملكية، شكل مختلف كلياً عن كل طائرات اللعبة.',
    img: '/images/vip-jet-new-2.png',
    color: '#a855f7',
  },
  {
    id: 'vip-jet-3',
    name: 'الطبق الماسي الأسطوري',
    desc: 'مجسم طبق دائري ماسي فريد بالكامل بحلقة ذهبية دوارة ومحرك طاقة أزرق متوهج، تصميم غير مسبوق ولا يوجد له مثيل بأي مكان آخر في اللعبة.',
    img: '/images/vip-jet-new-3.png',
    color: '#38bdf8',
  },
  {
    id: 'vip-jet-4',
    name: 'الشبح الأسود القاتل',
    desc: 'هيكل تخفٍّ أسود حاد الزوايا بالكامل مع خطوط طاقة حمراء متوهجة ومحركي بلازما مزدوجين، تصميم مفترس عدواني مختلف كلياً عن كل الطائرات.',
    img: '/images/vip-jet-new-4.png',
    color: '#ef4444',
  },
  {
    id: 'vip-jet-5',
    name: 'التنين السيبراني الزمردي',
    desc: 'درع متقشر أخضر زمردي يحاكي جلد التنين مع عروق طاقة يشبية متوهجة ومقدمة على شكل رأس تنين، مجسم فريد لا نظير له.',
    img: '/images/vip-jet-new-5.png',
    color: '#22c55e',
  },
  {
    id: 'vip-jet-6',
    name: 'الصقر البلوري الجليدي',
    desc: 'هيكل بلوري شفاف بلون أزرق جليدي مع أجنحة ماسية الشكل ونواة طاقة متوهجة بالداخل، شكل صقر أنيق غير مسبوق.',
    img: '/images/vip-jet-new-6.png',
    color: '#67e8f9',
  },
  {
    id: 'vip-jet-7',
    name: 'العنقاء اللهيبة',
    desc: 'أجنحة معدنية برتقالية نارية بريش متطاير كطائر العنقاء الأسطوري، نواة منصهرة متوهجة ومحركات لهب، مجسم طائر مهيب فريد.',
    img: '/images/vip-jet-new-7.png',
    color: '#fb923c',
  },
  {
    id: 'vip-jet-8',
    name: 'العاصفة القطبية الجليدية',
    desc: 'هيكل معدني أبيض مجمّد بأجنحة حادة كالجليد وخطوط طاقة زرقاء متوهجة مع جزيئات ثلج متطايرة حول الهيكل بالكامل.',
    img: '/images/vip-jet-new-8.png',
    color: '#a5f3fc',
  },
  {
    id: 'vip-jet-9',
    name: 'الثقب الأسود الكوني',
    desc: 'هيكل بنفسجي داكن يمتص الضوء مع حلقة طاقة دوارة حول قمرة القيادة وتشوه فضائي غامض، تصميم كوني غير موجود بأي مكان آخر.',
    img: '/images/vip-jet-new-9.png',
    color: '#7c3aed',
  },
  {
    id: 'vip-jet-10',
    name: 'الشعلة الشمسية الذهبية',
    desc: 'هيكل معدني ذهبي براق بامتدادات أجنحة على شكل أشعة الشمس ونواة بيضاء متوهجة تشع الضوء، تصميم شمسي فريد كلياً.',
    img: '/images/vip-jet-new-10.png',
    color: '#fde047',
  },
  {
    id: 'vip-jet-11',
    name: 'موجة المحيط العميق',
    desc: 'هيكل تركوازي عميق بأجنحة منحنية سائلة كالأمواج وخطوط طاقة مضيئة حيوية كأعماق البحر، مظهر مائي مختلف تماماً.',
    img: '/images/vip-jet-new-11.png',
    color: '#2dd4bf',
  },
  {
    id: 'vip-jet-12',
    name: 'عاصفة الصواعق الكهربائية',
    desc: 'هيكل رمادي فولاذي تتطاير عليه صواعق كهربائية زرقاء ساطعة بأجنحة حادة الزوايا على شكل البرق، مجسم غير مسبوق.',
    img: '/images/vip-jet-new-12.png',
    color: '#60a5fa',
  },
  {
    id: 'vip-jet-13',
    name: 'اللابة البركانية المنصهرة',
    desc: 'هيكل صخري بركاني متشقق تتدفق منه عروق حمم برتقالية متوهجة مع تأثير حرارة كثيفة، تصميم بركاني حصري كلياً.',
    img: '/images/vip-jet-new-13.png',
    color: '#f97316',
  },
  {
    id: 'vip-jet-14',
    name: 'النيون السيبراني الوردي',
    desc: 'هيكل أسود أنيق بخطوط نيون وردية وسماوية تحيط بكل حافة، تفاصيل هولوغرافية بجمالية مدينة سيبرانية مستقبلية.',
    img: '/images/vip-jet-new-14.png',
    color: '#f472b6',
  },
  {
    id: 'vip-jet-15',
    name: 'الزمرد الملكي المذهّب',
    desc: 'هيكل معدني زمردي لامع مزين بحواف ذهبية منحوتة بنقوش ملكية فاخرة، مظهر ثري ونبيل غير موجود بأي طائرة أخرى.',
    img: '/images/vip-jet-new-15.png',
    color: '#10b981',
  },
  {
    id: 'vip-jet-16',
    name: 'الياقوت الدموي القاتل',
    desc: 'هيكل أحمر قرمزي لامع بأطراف أجنحة من بلورات الياقوت الداكنة ونواة طاقة نابضة كنبضات القلب، تصميم حاد عدواني.',
    img: '/images/vip-jet-new-16.png',
    color: '#dc2626',
  },
  {
    id: 'vip-jet-17',
    name: 'الكروم الفضي السائل',
    desc: 'هيكل كروم فضي مصقول كالمرآة يعكس الضوء كالمعدن السائل، تصميم انسيابي بسيط بحواف طاقة بيضاء متوهجة.',
    img: '/images/vip-jet-new-17.png',
    color: '#cbd5e1',
  },
  {
    id: 'vip-jet-18',
    name: 'السمّ المشع الأخضر',
    desc: 'هيكل داكن تجري به عروق طاقة سامة خضراء مشعة مع تأثير سوائل حمضية متساقطة وخطوط تحذير، مظهر متحوّر فريد.',
    img: '/images/vip-jet-new-18.png',
    color: '#84cc16',
  },
  {
    id: 'vip-jet-19',
    name: 'سديم المجرة الكونية',
    desc: 'هيكل أزرق بنفسجي عميق ترسم عليه أنماط سدم وتجمعات نجمية متلألئة مغروسة في الدرع، جمالية كونية آسرة.',
    img: '/images/vip-jet-new-19.png',
    color: '#818cf8',
  },
  {
    id: 'vip-jet-20',
    name: 'زهرة الساكورا الوردية',
    desc: 'هيكل وردي لؤلؤي أنيق بنقوش بتلات زهور الساكورا الرقيقة وأجنحة منحنية بأناقة، مسار طاقة وردي ناعم خلفه.',
    img: '/images/vip-jet-new-20.png',
    color: '#fbcfe8',
  },
  {
    id: 'vip-jet-21',
    name: 'ظل السبج الأسود',
    desc: 'هيكل زجاجي أسود داكن كحجر السبج يمتص كل الضوء مع دخان ظل بنفسجي خفيف يتطاير من الأجنحة، مظهر شبح صامت.',
    img: '/images/vip-jet-new-21.png',
    color: '#4c1d95',
  },
  {
    id: 'vip-jet-22',
    name: 'عاصفة الصحراء الذهبية',
    desc: 'هيكل بني رملي وبرونزي محاط بجزيئات عاصفة رملية دوارة ونقوش فرعونية ذهبية منحوتة على الأجنحة، مظهر قديم أسطوري.',
    img: '/images/vip-jet-new-22.png',
    color: '#d97706',
  },
  {
    id: 'vip-jet-23',
    name: 'الذئب القطبي الشرس',
    desc: 'دروع بيضاء وزرقاء فولاذية بملمس فراء الذئب وأطراف أجنحة حادة كالأنياب وعينين متوهجتين جليديتين، مفترس لا مثيل له.',
    img: '/images/vip-jet-new-23.png',
    color: '#93c5fd',
  },
  {
    id: 'vip-jet-24',
    name: 'المنشور القوسي السحري',
    desc: 'هيكل هولوغرافي متعدد الألوان يعكس قوس قزح كامل مع أجنحة بلورية موشورية تكسر الضوء إلى أشعة ملونة، تصميم بصري خلّاب لا مثيل له.',
    img: '/images/vip-jet-new-24.png',
    color: '#f0abfc',
  },
  {
    id: 'vip-jet-25',
    name: 'الترس النحاسي البخاري',
    desc: 'هيكل نحاسي وبرونزي مصقول بتروس دوّارة ظاهرة على الطراز الفيكتوري القديم مع فتحات بخار كهرمانية متوهجة، طراز ميكانيكي كلاسيكي فريد.',
    img: '/images/vip-jet-new-25.png',
    color: '#d97706',
  },
  {
    id: 'vip-jet-26',
    name: 'الأوريغامي الذهبي المطوي',
    desc: 'هيكل ورقي أبيض وذهبي مطوي بحدة كفن الأوريغامي الياباني التقليدي، خطوط طيّ حادة هندسية رقيقة لكنها مستقبلية.',
    img: '/images/vip-jet-new-26.png',
    color: '#fbbf24',
  },
  {
    id: 'vip-jet-27',
    name: 'الهيكل العظمي اللعين',
    desc: 'هيكل أبيض عظمي بتركيب أضلاع مرعب مع فراغات مظلمة بينها وطاقة بنفسجية غامضة متوهجة بالداخل، مظهر موتى مخيف.',
    img: '/images/vip-jet-new-27.png',
    color: '#c4b5fd',
  },
  {
    id: 'vip-jet-28',
    name: 'الشعاب المرجانية الحية',
    desc: 'هيكل عضوي بملمس المرجان الوردي والبرتقالي بأجنحة متفرعة كالشعاب مع أضواء شقائق نعمان بحرية صغيرة متوهجة.',
    img: '/images/vip-jet-new-28.png',
    color: '#fb7185',
  },
  {
    id: 'vip-jet-29',
    name: 'اللوحة الإلكترونية الخضراء',
    desc: 'هيكل بلون دائرة إلكترونية خضراء داكنة بخطوط دارات ذهبية متوهجة ورقائق تفاصيل صغيرة، مع قراءات بيانات هولوغرافية.',
    img: '/images/vip-jet-new-29.png',
    color: '#4ade80',
  },
  {
    id: 'vip-jet-30',
    name: 'الرخام اليوناني الكلاسيكي',
    desc: 'هيكل رخامي أبيض مصقول بنقوش أعمدة يونانية كلاسيكية وعروق ذهبية دقيقة تجري خلاله، مظهر منحوتة أثرية أنيقة.',
    img: '/images/vip-jet-new-30.png',
    color: '#e5e7eb',
  },
  {
    id: 'vip-jet-31',
    name: 'المعبد الخشبي القديم',
    desc: 'هيكل خشبي داكن منحوت بنقوش معبد شرقي دقيقة وتفاصيل لكّية حمراء، مع نقوش تنين ذهبية محفورة على الأجنحة.',
    img: '/images/vip-jet-new-31.png',
    color: '#b91c1c',
  },
  {
    id: 'vip-jet-32',
    name: 'الزئبق السائل المتحول',
    desc: 'هيكل معدني سائل يشبه الزئبق يبدو وكأنه يذوب ويعيد التشكل باستمرار، سطح متموج يعكس كالمرآة مع قطرات فضية متطايرة.',
    img: '/images/vip-jet-new-32.png',
    color: '#d1d5db',
  },
  {
    id: 'vip-jet-33',
    name: 'سحابة العاصفة الرعدية',
    desc: 'هيكل رمادي داكن بملمس سحابي دوّار مع ومضات برق مغروسة بالداخل ومسارات ضباب متطايرة، مظهر عاصفة مهيبة.',
    img: '/images/vip-jet-new-33.png',
    color: '#94a3b8',
  },
  {
    id: 'vip-jet-34',
    name: 'الكويكب الفضائي المحترق',
    desc: 'هيكل صخري رمادي مليء بالحفر مع تشققات برتقالية منصهرة متوهجة، وحطام صخري صغير عائم حوله يشبه اصطدام نيزك.',
    img: '/images/vip-jet-new-34.png',
    color: '#fb923c',
  },
  {
    id: 'vip-jet-35',
    name: 'جناح الفراشة الملون',
    desc: 'أجنحة شفافة رقيقة متلألئة بأنماط فراشة زرقاء وبنفسجية دقيقة، جسم نحيل أنيق يحاكي جمال الفراشات الطبيعي.',
    img: '/images/vip-jet-new-35.png',
    color: '#818cf8',
  },
  {
    id: 'vip-jet-36',
    name: 'زعنفة القرش المفترسة',
    desc: 'هيكل رمادي وأبيض على شكل قرش مفترس بزعنفة ظهرية علوية حادة ونمط أسنان مسننة على المقدمة، مظهر بحري عدواني.',
    img: '/images/vip-jet-new-36.png',
    color: '#64748b',
  },
  {
    id: 'vip-jet-37',
    name: 'ريشة الطاووس الفاخرة',
    desc: 'هيكل متلألئ بلون تركوازي وزمردي بأنماط عين ريشة الطاووس الفاخرة على الأجنحة، ألوان شبه مضيئة ساحرة.',
    img: '/images/vip-jet-new-37.png',
    color: '#2dd4bf',
  },
  {
    id: 'vip-jet-38',
    name: 'درع الساموراي الأحمر',
    desc: 'صفائح درع ساموراي حمراء وسوداء لكّية مع شعار عائلي ذهبي، مقدمة حادة على شكل خوذة ياباني تقليدي.',
    img: '/images/vip-jet-new-38.png',
    color: '#dc2626',
  },
  {
    id: 'vip-jet-39',
    name: 'قناع الفرعون الذهبي',
    desc: 'هيكل ذهبي مصري قديم مع لمسات لازورد أزرق ومقدمة على شكل قناع فرعوني، نقوش هيروغليفية مهيبة تزين الجسم.',
    img: '/images/vip-jet-new-39.png',
    color: '#facc15',
  },
  {
    id: 'vip-jet-40',
    name: 'قنديل البحر المتوهج',
    desc: 'هيكل هلامي شفاف أزرق مع مسارات أجنحة تشبه مجسات قنديل البحر، بقع حيوية متوهجة تنبض بهدوء كمخلوقات أعماق البحار.',
    img: '/images/vip-jet-new-40.png',
    color: '#22d3ee',
  },
  {
    id: 'vip-jet-41',
    name: 'العنكبوت الآلي المرعب',
    desc: 'هيكل معدني داكن بامتدادات أجنحة حادة تشبه أرجل العنكبوت وعينين حمراوين متوهجتين، مظهر آلي مفترس مخيف.',
    img: '/images/vip-jet-new-41.png',
    color: '#ef4444',
  },
  {
    id: 'vip-jet-42',
    name: 'الطائرة الورقية التقليدية',
    desc: 'هيكل ورقي ماسي الشكل ملون بإطار خيزران وأشرطة زينة متطايرة، ألوان احتفالية حمراء وذهبية زاهية.',
    img: '/images/vip-jet-new-42.png',
    color: '#f87171',
  },
  {
    id: 'vip-jet-43',
    name: 'توربين طاحونة الرياح',
    desc: 'هيكل أبيض وفولاذي بأجنحة توربين دوّارة ضخمة، طاقة نظيفة خضراء متوهجة تجري عبر الجسم بأسلوب صناعي.',
    img: '/images/vip-jet-new-43.png',
    color: '#34d399',
  },
  {
    id: 'vip-jet-44',
    name: 'كهف الجيود البلوري',
    desc: 'هيكل صخري خارجي متشقق يكشف عن بلورات جمشت بنفسجية متوهجة بالداخل، تباين مذهل بين الخام والفخامة البلورية.',
    img: '/images/vip-jet-new-44.png',
    color: '#a78bfa',
  },
  {
    id: 'vip-jet-45',
    name: 'الفانوس الورقي المضيء',
    desc: 'هيكل بملمس فانوس ورقي أحمر وذهبي يتوهج بدفء من الداخل، تفاصيل إطار خيزران رقيقة بأسلوب احتفالي شرقي.',
    img: '/images/vip-jet-new-45.png',
    color: '#f97316',
  },
  {
    id: 'vip-jet-46',
    name: 'فارس الشطرنج الملكي',
    desc: 'مقدمة على شكل رأس حصان شطرنج رخامي أبيض وأسود مع نقشة مربعات الشطرنج على الأجنحة، أناقة استراتيجية فريدة.',
    img: '/images/vip-jet-new-46.png',
    color: '#e2e8f0',
  },
  {
    id: 'vip-jet-47',
    name: 'عمود الطوطم القبلي',
    desc: 'هيكل خشبي منحوت مطلي بأنماط وجوه طوطم قبلية بألوان أحمر وتركوازي وأسود، فن قبلي أصيل مهيب.',
    img: '/images/vip-jet-new-47.png',
    color: '#0d9488',
  },
  {
    id: 'vip-jet-48',
    name: 'ذيل المذنّب المتوهج',
    desc: 'نواة صخرية جليدية زرقاء بيضاء يتبعها ذيل مذنّب طويل متوهج من الضوء يتلألأ خلفها، سرعة كونية آسرة.',
    img: '/images/vip-jet-new-48.png',
    color: '#93c5fd',
  },
  {
    id: 'vip-jet-49',
    name: 'جمجمة النسر الصحراوي',
    desc: 'هيكل عظمي أبيض باهت على شكل جمجمة نسر مع أجنحة بملمس ريش متهرئ، مظهر كاسر جيف صحراوي قاسٍ.',
    img: '/images/vip-jet-new-49.png',
    color: '#d6d3d1',
  },
  {
    id: 'vip-jet-50',
    name: 'مجسات الأخطبوط العملاق',
    desc: 'هيكل عضوي بنفسجي داكن بامتدادات أجنحة ملتوية تشبه مجسات الأخطبوط مغطاة بأكواب امتصاص، مظهر مخلوق بحري غريب.',
    img: '/images/vip-jet-new-50.png',
    color: '#7c3aed',
  },
  {
    id: 'vip-jet-51',
    name: 'الهيكل الخارجي الآلي',
    desc: 'هيكل ميكانيكي أبيض وبرتقالي بمفاصل هيدروليكية ظاهرة ومكابس معدنية، طراز آلي صناعي متقن.',
    img: '/images/vip-jet-new-51.png',
    color: '#fb923c',
  },
  {
    id: 'vip-jet-52',
    name: 'الشفق القطبي الراقص',
    desc: 'هيكل أزرق منتصف الليل تتدفق حوله أشرطة ضوء الشفق القطبي الأخضر والوردي، مظهر سماوي ساحر نادر.',
    img: '/images/vip-jet-new-52.png',
    color: '#4ade80',
  },
  {
    id: 'vip-jet-53',
    name: 'وادي الحجر الرملي',
    desc: 'هيكل بطبقات صخرية رملية حمراء وبرتقالية كتكوينات الوادي الصحراوي، منحنيات أجنحة ناعمة نحتها الزمن.',
    img: '/images/vip-jet-new-53.png',
    color: '#ea580c',
  },
  {
    id: 'vip-jet-54',
    name: 'خنفساء الدرع اللامع',
    desc: 'هيكل بقشرة خنفساء متلألئة أخضر مزرق مع أجنحة صلبة كالغطاء الخارجي، مظهر حشري لامع فريد.',
    img: '/images/vip-jet-new-54.png',
    color: '#06b6d4',
  },
  {
    id: 'vip-jet-55',
    name: 'ذيل العقرب اللاسع',
    desc: 'هيكل كهرماني داكن بذيل عقرب منحني مقطّع كالإبرة الخلفية وامتدادات مقدمة كالكماشات، مفترس صحراوي شرس.',
    img: '/images/vip-jet-new-55.png',
    color: '#b45309',
  },
  {
    id: 'vip-jet-56',
    name: 'مجسات الأخطبوط العملاق الأسطوري',
    desc: 'هيكل بملمس وحش بحري تركوازي داكن بأجنحة مجسات ضخمة ملتفة مغطاة ببرنقيل، مظهر وحش بحري أسطوري مهيب.',
    img: '/images/vip-jet-new-56.png',
    color: '#0f766e',
  },
  {
    id: 'vip-jet-57',
    name: 'جناح اليعسوب الشفاف',
    desc: 'جسم معدني نحيل تركوازي مع أجنحة يعسوب شفافة عريضة مورّقة تعكس ألوان قوس قزح، رشاقة حشرية آسرة.',
    img: '/images/vip-jet-new-57.png',
    color: '#5eead4',
  },
  {
    id: 'vip-jet-58',
    name: 'إبرة الدبور اللاسعة',
    desc: 'هيكل مخطط أسود وأصفر مع ذيل حاد كإبرة الدبور وأجنحة دبور رقيقة شفافة، مظهر حشري عدواني.',
    img: '/images/vip-jet-new-58.png',
    color: '#facc15',
  },
  {
    id: 'vip-jet-59',
    name: 'زخات النيازك الليلية',
    desc: 'هيكل رمادي داكن تحيط به عدة مسارات نيازك متوهجة متساقطة صغيرة، مظهر سماء ليلية درامية.',
    img: '/images/vip-jet-new-59.png',
    color: '#e0e7ff',
  },
  {
    id: 'vip-jet-60',
    name: 'سحابة الرماد البركاني',
    desc: 'هيكل رمادي كالرماد ملفوف بدخان بركاني دوّار مع جمرات متوهجة عائمة حوله، مظهر نهاية العالم الدرامي.',
    img: '/images/vip-jet-new-60.png',
    color: '#78716c',
  },
  {
    id: 'vip-jet-61',
    name: 'صليب فرسان الهيكل',
    desc: 'هيكل أبيض وفضي مصقول بشعار صليب أحمر جريء على الأجنحة، طراز فارس صليبي من العصور الوسطى.',
    img: '/images/vip-jet-new-61.png',
    color: '#f8fafc',
  },
  {
    id: 'vip-jet-62',
    name: 'جمجمة القرصان الأسطورية',
    desc: 'هيكل خشبي وحديدي متآكل بشعار جمجمة وعظمتين متقاطعتين، أجنحة على شكل أشرعة سوداء ممزقة، طراز قراصنة.',
    img: '/images/vip-jet-new-62.png',
    color: '#1c1917',
  },
  {
    id: 'vip-jet-63',
    name: 'رخام عصر النهضة',
    desc: 'هيكل رخامي كريمي بنقوش باروك ذهبية مزخرفة، طراز نحت كلاسيكي من عصر النهضة الأوروبي الفاخر.',
    img: '/images/vip-jet-new-63.png',
    color: '#fde68a',
  },
  {
    id: 'vip-jet-64',
    name: 'خطوط النمر الشرسة',
    desc: 'هيكل بملمس فرو مخطط برتقالي وأسود يحاكي جلد النمر، عينان كهرمانيتان متوهجتان على المقدمة، مفترس قوي.',
    img: '/images/vip-jet-new-64.png',
    color: '#f97316',
  },
  {
    id: 'vip-jet-65',
    name: 'جناح الملاك الأبيض',
    desc: 'هيكل لؤلؤي أبيض نقي بأجنحة ريش ملائكية ناعمة كبيرة، هالة ضوء إلهية متوهجة حول المقدمة.',
    img: '/images/vip-jet-new-65.png',
    color: '#f8fafc',
  },
  {
    id: 'vip-jet-66',
    name: 'قرن الشيطان الناري',
    desc: 'هيكل أحمر قرمزي وأسود بأطراف أجنحة منحنية حادة كقرون الشيطان، تشققات طاقة جهنمية برتقالية متوهجة.',
    img: '/images/vip-jet-new-66.png',
    color: '#991b1b',
  },
  {
    id: 'vip-jet-67',
    name: 'العنقاء الجليدية المتجمدة',
    desc: 'أجنحة بلورية بيضاء وزرقاء باهتة على شكل ريش عنقاء متجمدة، نواة طاقة جليدية زرقاء متوهجة، مظهر طائر أسطوري متجمد.',
    img: '/images/vip-jet-new-67.png',
    color: '#a5f3fc',
  },
  {
    id: 'vip-jet-68',
    name: 'درع إله الرعد',
    desc: 'هيكل برونزي وأزرق منقوش برموز برق كهربائية متوهجة، طراز إله أسطوري قوي مستوحى من ملاحم الرعد.',
    img: '/images/vip-jet-new-68.png',
    color: '#3b82f6',
  },
  {
    id: 'vip-jet-69',
    name: 'صدفة اللؤلؤ المحيطية',
    desc: 'هيكل بلون صدف اللؤلؤ المتلألئ بمنحنيات أجنحة ناعمة تحاكي شكل الصدفة، بريق قوس قزح رقيق أنيق.',
    img: '/images/vip-jet-new-69.png',
    color: '#fbcfe8',
  },
  {
    id: 'vip-jet-70',
    name: 'الياقوت الأزرق المصقول',
    desc: 'هيكل بلوري أزرق داكن مصقول كحجر الياقوت الثمين بأجنحة مصقولة هندسية حادة تتلألأ بالضوء.',
    img: '/images/vip-jet-new-70.png',
    color: '#2563eb',
  },
  {
    id: 'vip-jet-71',
    name: 'الجمشت البنفسجي النادر',
    desc: 'هيكل بلوري بنفسجي مصقول كحجر الجمشت الثمين بتكوينات أجنحة بلورية هندسية حادة تشع ضوءاً داخلياً.',
    img: '/images/vip-jet-new-71.png',
    color: '#8b5cf6',
  },
  {
    id: 'vip-jet-72',
    name: 'الترس البرونزي الروماني',
    desc: 'هيكل برونزي متآكل بشكل ترس فيلق روماني قديم مع شعار نسر محفور بارز، طراز حروب تاريخي مهيب.',
    img: '/images/vip-jet-new-72.png',
    color: '#b45309',
  },
  {
    id: 'vip-jet-73',
    name: 'التمويه العسكري التكتيكي',
    desc: 'هيكل بنمط تمويه رقمي زيتوني وبني، طراز عسكري تكتيكي خشن بلمسة نهائية غير لامعة.',
    img: '/images/vip-jet-new-73.png',
    color: '#65a30d',
  },
  {
    id: 'vip-jet-74',
    name: 'ألياف الكربون السريعة',
    desc: 'هيكل أسود منسوج من ألياف الكربون اللامعة مع لمسات أحمر سباقات جريئة، طراز رياضي فائق السرعة.',
    img: '/images/vip-jet-new-74.png',
    color: '#dc2626',
  },
  {
    id: 'vip-jet-75',
    name: 'الخيزران الشرقي الهادئ',
    desc: 'هيكل بملمس ساق خيزران أخضر طبيعي بأجنحة منسوجة من ألواح خيزران، هدوء حديقة زن شرقية.',
    img: '/images/vip-jet-new-75.png',
    color: '#65a30d',
  },
  {
    id: 'vip-jet-76',
    name: 'زهرة اللوتس الوردية',
    desc: 'طبقات أجنحة على شكل بتلات لوتس وردية وبيضاء ناعمة، هدوء وسكينة زهرة الماء مع توهج رقيق.',
    img: '/images/vip-jet-new-76.png',
    color: '#f9a8d4',
  },
  {
    id: 'vip-jet-77',
    name: 'جناح الغريفين الأسطوري',
    desc: 'أجنحة نسر ذهبية بنية بريش مدمجة مع هيكل جسم بملمس أسد، مظهر وحش الغريفين الأسطوري المهيب.',
    img: '/images/vip-jet-new-77.png',
    color: '#b45309',
  },
  {
    id: 'vip-jet-78',
    name: 'الخزف المتشقق الذهبي',
    desc: 'هيكل خزفي أبيض برسمة صيني أزرق أنيقة وخطوط إصلاح ذهبية دقيقة على طراز كينتسوغي، جمال هش راقٍ.',
    img: '/images/vip-jet-new-78.png',
    color: '#fbbf24',
  },
  {
    id: 'vip-jet-79',
    name: 'الذهب المنصهر السائل',
    desc: 'هيكل من الذهب السائل المتدفق يبدو وكأنه يقطر ويتوهج ككنز منصهر، فخامة ثراء متلألئة لا حدود لها.',
    img: '/images/vip-jet-new-79.png',
    color: '#eab308',
  },
  {
    id: 'vip-jet-gov',
    name: 'شبح الحكومة الخارق',
    desc: 'الطائرة الأسطورية الأكثر تميزاً في اللعبة بأكملها! مجسم شبحي ثلاثي الأبعاد فريد كلياً بهيكل جناح طائر متطور غير مسبوق، ألوان هولوغرافية متغيرة باستمرار بين الأسود العميق وقوس قزح معدني متوهج، طراز حكومي سري نخبوي خارق لا مثيل له إطلاقاً.',
    img: '/images/vip-jet-gov.png',
    color: '#38bdf8',
  },
];

export const VIP_JETS: CatalogItem[] = rangeItems(100, (i) => {
  const exclusive = VIP_EXCLUSIVE_JETS[i];
  const lowFireLines = 1 + (i % 3);
  if (exclusive) {
    return mk(
      exclusive.id,
      exclusive.name,
      exclusive.desc,
      'vipJets',
      0,
      exclusive.img,
      420 + i * 6,
      lowFireLines,
      70,
      320 + i * 4,
      140 + i * 2,
      8,
      exclusive.color,
      'VIP',
    );
  }
  return mk(
    `vip-jet-${i + 1}`,
    `VIP النسر ${i + 1}`,
    'طائرة VIP ذهبية حصرية تُمنح فقط من الإدارة ولا تُشترى.',
    'vipJets',
    0,
    VIP_IMGS[i % 3],
    280 + i * 4,
    lowFireLines,
    90 - Math.min(i, 40),
    220 + i * 2,
    80 + i,
    6,
    ['#facc15', '#eab308', '#fde047', '#f59e0b', '#fbbf24'][i % 5],
    'VIP',
  );
});

export const VIP_EXCLUSIVE_IDS: string[] = VIP_EXCLUSIVE_JETS.map((j) => j.id);

export const VIP_HELPERS: CatalogItem[] = rangeItems(50, (i) =>
  mk(
    `vip-help-${i + 1}`,
    `VIP ميرو ${i + 1}`,
    'مساعدة VIP حربية حصرية تُمنح فقط من الإدارة.',
    'helpers',
    0,
    VIP_IMGS[(i + 2) % 3],
    90 + i * 3,
    1,
    110,
    80 + i,
    40 + i,
    4,
    ['#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#34d399'][i % 5],
    'VIP',
  ),
);

export const ALL_ITEMS: CatalogItem[] = [
  ...PLAYER_JETS,
  ...SCARY_JETS,
  ...CRAFT_JETS,
  ...VIP_JETS,
  ...HELPER_JETS,
  ...WAR_HELPERS,
  ...VIP_HELPERS,
  ...NUKES,
  ...MISSILES,
  ...LINE_PACKS,
  ...WEAPONS,
  ...FEATURES,
  ...SHIELDS,
];

const map: Record<string, CatalogItem> = {};
for (const it of ALL_ITEMS) map[it.id] = it;

export function getItem(id: string): CatalogItem | undefined {
  return map[id];
}

export function ownedPrice(priceOrItem: number | CatalogItem): number {
  if (typeof priceOrItem === 'number') return priceOrItem * 25;
  if (priceOrItem.permPrice) return priceOrItem.permPrice;
  return priceOrItem.price * 25;
}

export const TOTAL_STAGES = 500;

export const MODE_IMGS = [
  '/images/mode-1.jpg',
  '/images/mode-2.jpg',
  '/images/mode-3.jpg',
  '/images/mode-4.jpg',
  '/images/mode-5.jpg',
  '/images/mode-6.jpg',
  '/images/mode-7.jpg',
  '/images/mode-8.jpg',
];

const STAGE_BG: Record<number, string> = {
  1: '/images/lv1-bg.png',
  2: '/images/lv2-bg.jpg',
  3: '/images/lv3-bg.jpg',
  4: '/images/mode-4.jpg',
  5: '/images/mode-5.jpg',
  11: '/images/lv-11.jpg',
  12: '/images/lv-12.jpg',
  13: '/images/lv-13.jpg',
  14: '/images/lv-14.jpg',
  15: '/images/lv-15.jpg',
  23: '/images/lv-23.jpg',
  24: '/images/lv-24.jpg',
  25: '/images/lv-25.jpg',
  26: '/images/lv-26.jpg',
  27: '/images/lv-27.jpg',
  28: '/images/lv-28.jpg',
  29: '/images/lv-29.jpg',
  30: '/images/lv-30.jpg',
  31: '/images/lv-31.jpg',
  32: '/images/lv-32.jpg',
  33: '/images/lv-33.jpg',
  34: '/images/lv-34.jpg',
  35: '/images/lv-35.jpg',
  36: '/images/lv-36.jpg',
  37: '/images/lv-37.jpg',
  38: '/images/lv-38.jpg',
  39: '/images/lv-39.jpg',
  40: '/images/lv-40.jpg',
  41: '/images/lv-41.jpg',
  42: '/images/lv-42.jpg',
  43: '/images/lv-43.jpg',
  44: '/images/lv-44.jpg',
  45: '/images/lv-45.jpg',
  46: '/images/lv-46.jpg',
  47: '/images/lv-47.jpg',
  48: '/images/lv-48.jpg',
  49: '/images/lv-49.jpg',
  50: '/images/lv-50.jpg',
  122: '/images/lv-122.jpg',
};

const RAND_BGS = [
  '/images/full-1.jpg',
  '/images/full-2.jpg',
  '/images/full-3.jpg',
  '/images/full-4.jpg',
  '/images/full-5.jpg',
  '/images/full-6.jpg',
  '/images/full-7.jpg',
  '/images/full-8.jpg',
  '/images/sky-bg-1.jpg',
  '/images/sky-bg-2.jpg',
  '/images/sky-bg-3.jpg',
  '/images/sky-bg-6.jpg',
];

export function stageSky(stage: number): string {
  if (STAGE_BG[stage]) return STAGE_BG[stage];
  return RAND_BGS[(stage * 17 + 3) % RAND_BGS.length];
}
export function stageEnemyImg(stage: number): string {
  return ENEMY_IMGS[(stage - 1) % ENEMY_IMGS.length];
}
export function stageBossImg(stage: number): string {
  return BOSS_IMGS[(stage - 1) % BOSS_IMGS.length];
}
export type ModeInfo = {
  name: string;
  overlay: string;
  bullet: string;
  enemyBullet: string;
  accent: string;
};

export const GAME_MODES: ModeInfo[] = [
  { name: 'ناري', overlay: 'rgba(255,80,0,.18)', bullet: '#fdba74', enemyBullet: '#fb7185', accent: '#fb923c' },
  { name: 'ليلي', overlay: 'rgba(15,23,42,.35)', bullet: '#93c5fd', enemyBullet: '#818cf8', accent: '#60a5fa' },
  { name: 'جليدي', overlay: 'rgba(125,211,252,.16)', bullet: '#e0f2fe', enemyBullet: '#67e8f9', accent: '#22d3ee' },
  { name: 'صحراوي', overlay: 'rgba(251,191,36,.16)', bullet: '#fde68a', enemyBullet: '#fdba74', accent: '#f59e0b' },
  { name: 'بركاني', overlay: 'rgba(220,38,38,.22)', bullet: '#fecaca', enemyBullet: '#f97316', accent: '#ef4444' },
  { name: 'سيبراني', overlay: 'rgba(34,211,238,.14)', bullet: '#67e8f9', enemyBullet: '#c084fc', accent: '#22d3ee' },
  { name: 'فضائي', overlay: 'rgba(30,27,75,.32)', bullet: '#c4b5fd', enemyBullet: '#818cf8', accent: '#a78bfa' },
  { name: 'عاصف', overlay: 'rgba(148,163,184,.18)', bullet: '#e2e8f0', enemyBullet: '#94a3b8', accent: '#cbd5e1' },
  { name: 'سام', overlay: 'rgba(132,204,22,.16)', bullet: '#bef264', enemyBullet: '#a3e635', accent: '#84cc16' },
  { name: 'مرعب', overlay: 'rgba(127,29,29,.28)', bullet: '#fda4af', enemyBullet: '#e11d48', accent: '#fb7185' },
  { name: 'ذهبي', overlay: 'rgba(234,179,8,.15)', bullet: '#facc15', enemyBullet: '#fbbf24', accent: '#eab308' },
  { name: 'نيون', overlay: 'rgba(236,72,153,.16)', bullet: '#f472b6', enemyBullet: '#e879f9', accent: '#ec4899' },
  { name: 'شبحي', overlay: 'rgba(226,232,240,.12)', bullet: '#f8fafc', enemyBullet: '#cbd5e1', accent: '#e2e8f0' },
  { name: 'كهرومغناطيسي', overlay: 'rgba(59,130,246,.16)', bullet: '#60a5fa', enemyBullet: '#818cf8', accent: '#3b82f6' },
  { name: 'دموي', overlay: 'rgba(153,27,27,.26)', bullet: '#fecaca', enemyBullet: '#b91c1c', accent: '#dc2626' },
  { name: 'زمردي', overlay: 'rgba(16,185,129,.15)', bullet: '#6ee7b7', enemyBullet: '#34d399', accent: '#10b981' },
  { name: 'ملكي', overlay: 'rgba(109,40,217,.18)', bullet: '#c4b5fd', enemyBullet: '#a78bfa', accent: '#8b5cf6' },
  { name: 'غبار نجمي', overlay: 'rgba(99,102,241,.18)', bullet: '#a5b4fc', enemyBullet: '#818cf8', accent: '#6366f1' },
  { name: 'حمضي', overlay: 'rgba(190,242,100,.14)', bullet: '#d9f99d', enemyBullet: '#a3e635', accent: '#bef264' },
  { name: 'قطبي', overlay: 'rgba(165,243,252,.14)', bullet: '#a5f3fc', enemyBullet: '#22d3ee', accent: '#06b6d4' },
  { name: 'خسوف', overlay: 'rgba(2,6,23,.42)', bullet: '#fde68a', enemyBullet: '#64748b', accent: '#f59e0b' },
  { name: 'شروق', overlay: 'rgba(251,146,60,.16)', bullet: '#fdba74', enemyBullet: '#fb7185', accent: '#f97316' },
  { name: 'غروب دموي', overlay: 'rgba(190,18,60,.22)', bullet: '#fb7185', enemyBullet: '#e11d48', accent: '#f43f5e' },
  { name: 'عاصفة رملية', overlay: 'rgba(217,119,6,.18)', bullet: '#fcd34d', enemyBullet: '#d97706', accent: '#f59e0b' },
  { name: 'جليد أسود', overlay: 'rgba(15,23,42,.38)', bullet: '#bae6fd', enemyBullet: '#64748b', accent: '#38bdf8' },
  { name: 'لهب أزرق', overlay: 'rgba(14,165,233,.18)', bullet: '#7dd3fc', enemyBullet: '#38bdf8', accent: '#0ea5e9' },
  { name: 'لهب بنفسجي', overlay: 'rgba(168,85,247,.18)', bullet: '#d8b4fe', enemyBullet: '#c084fc', accent: '#a855f7' },
  { name: 'صاعقة', overlay: 'rgba(250,204,21,.14)', bullet: '#fef08a', enemyBullet: '#facc15', accent: '#eab308' },
  { name: 'ضباب سام', overlay: 'rgba(101,163,13,.18)', bullet: '#d9f99d', enemyBullet: '#65a30d', accent: '#84cc16' },
  { name: 'معدني', overlay: 'rgba(148,163,184,.16)', bullet: '#e2e8f0', enemyBullet: '#94a3b8', accent: '#cbd5e1' },
  { name: 'كريستالي', overlay: 'rgba(165,180,252,.16)', bullet: '#c7d2fe', enemyBullet: '#818cf8', accent: '#6366f1' },
  { name: 'قنبلي', overlay: 'rgba(239,68,68,.2)', bullet: '#fecaca', enemyBullet: '#f97316', accent: '#ef4444' },
  { name: 'ظل', overlay: 'rgba(0,0,0,.36)', bullet: '#a1a1aa', enemyBullet: '#52525b', accent: '#d4d4d8' },
  { name: 'قوس قزح', overlay: 'rgba(244,114,182,.12)', bullet: '#f9a8d4', enemyBullet: '#c4b5fd', accent: '#f472b6' },
  { name: 'ليزر', overlay: 'rgba(244,63,94,.16)', bullet: '#fb7185', enemyBullet: '#f43f5e', accent: '#e11d48' },
  { name: 'بلازما', overlay: 'rgba(6,182,212,.16)', bullet: '#67e8f9', enemyBullet: '#22d3ee', accent: '#06b6d4' },
  { name: 'نووي بارد', overlay: 'rgba(56,189,248,.16)', bullet: '#bae6fd', enemyBullet: '#38bdf8', accent: '#0ea5e9' },
  { name: 'جحيم', overlay: 'rgba(127,29,29,.3)', bullet: '#fdba74', enemyBullet: '#dc2626', accent: '#f97316' },
  { name: 'ملائكي', overlay: 'rgba(254,249,195,.14)', bullet: '#fef9c3', enemyBullet: '#fde68a', accent: '#facc15' },
  { name: 'شيطاني', overlay: 'rgba(69,10,10,.32)', bullet: '#fda4af', enemyBullet: '#9f1239', accent: '#e11d48' },
  { name: 'محيطي', overlay: 'rgba(8,47,73,.28)', bullet: '#7dd3fc', enemyBullet: '#0284c7', accent: '#0ea5e9' },
  { name: 'أعماق', overlay: 'rgba(12,74,110,.3)', bullet: '#67e8f9', enemyBullet: '#155e75', accent: '#22d3ee' },
  { name: 'غابة مظلمة', overlay: 'rgba(20,83,45,.28)', bullet: '#86efac', enemyBullet: '#166534', accent: '#22c55e' },
  { name: 'خريف ناري', overlay: 'rgba(194,65,12,.2)', bullet: '#fdba74', enemyBullet: '#ea580c', accent: '#f97316' },
  { name: 'شتاء قارس', overlay: 'rgba(186,230,253,.16)', bullet: '#e0f2fe', enemyBullet: '#7dd3fc', accent: '#38bdf8' },
  { name: 'ربيع سام', overlay: 'rgba(190,242,100,.14)', bullet: '#d9f99d', enemyBullet: '#65a30d', accent: '#a3e635' },
  { name: 'خسوف دموي', overlay: 'rgba(136,19,55,.3)', bullet: '#fb7185', enemyBullet: '#9f1239', accent: '#e11d48' },
  { name: ' نيزك', overlay: 'rgba(68,64,60,.28)', bullet: '#fdba74', enemyBullet: '#a8a29e', accent: '#f97316' },
  { name: 'ثقب أسود', overlay: 'rgba(2,6,23,.48)', bullet: '#c4b5fd', enemyBullet: '#334155', accent: '#a78bfa' },
  { name: 'موجة صادمة', overlay: 'rgba(251,191,36,.14)', bullet: '#fde68a', enemyBullet: '#f59e0b', accent: '#eab308' },
  { name: 'درع مكسور', overlay: 'rgba(125,211,252,.12)', bullet: '#bae6fd', enemyBullet: '#64748b', accent: '#38bdf8' },
  { name: 'انفجار نجمي', overlay: 'rgba(244,114,182,.14)', bullet: '#f9a8d4', enemyBullet: '#c084fc', accent: '#ec4899' },
  { name: 'صقيع نيون', overlay: 'rgba(34,211,238,.14)', bullet: '#a5f3fc', enemyBullet: '#22d3ee', accent: '#06b6d4' },
  { name: 'رماد بركاني', overlay: 'rgba(41,37,36,.34)', bullet: '#fdba74', enemyBullet: '#78716c', accent: '#f97316' },
  { name: 'عاصفة أيونية', overlay: 'rgba(99,102,241,.18)', bullet: '#a5b4fc', enemyBullet: '#818cf8', accent: '#6366f1' },
  { name: 'سراب', overlay: 'rgba(253,230,138,.12)', bullet: '#fef08a', enemyBullet: '#fcd34d', accent: '#facc15' },
  { name: 'دخان أسود', overlay: 'rgba(9,9,11,.4)', bullet: '#d4d4d8', enemyBullet: '#52525b', accent: '#a1a1aa' },
  { name: 'شرر', overlay: 'rgba(249,115,22,.16)', bullet: '#fdba74', enemyBullet: '#fb923c', accent: '#f97316' },
  { name: 'بلورة زرقاء', overlay: 'rgba(59,130,246,.16)', bullet: '#93c5fd', enemyBullet: '#60a5fa', accent: '#3b82f6' },
  { name: 'بلورة حمراء', overlay: 'rgba(239,68,68,.16)', bullet: '#fca5a5', enemyBullet: '#ef4444', accent: '#dc2626' },
  { name: 'بلورة خضراء', overlay: 'rgba(34,197,94,.14)', bullet: '#86efac', enemyBullet: '#22c55e', accent: '#16a34a' },
  { name: 'خالد', overlay: 'rgba(250,204,21,.12)', bullet: '#fde68a', enemyBullet: '#facc15', accent: '#eab308' },
  { name: 'فوضى', overlay: 'rgba(244,63,94,.16)', bullet: '#fb7185', enemyBullet: '#c084fc', accent: '#f43f5e' },
  { name: 'صمت مميت', overlay: 'rgba(15,23,42,.4)', bullet: '#cbd5e1', enemyBullet: '#64748b', accent: '#94a3b8' },
  { name: 'آخر نور', overlay: 'rgba(254,243,199,.14)', bullet: '#fef3c7', enemyBullet: '#fde68a', accent: '#f59e0b' },
];

export function stageModeInfo(stage: number): ModeInfo {
  return GAME_MODES[(Math.max(1, stage) - 1) % GAME_MODES.length];
}

export function stageMode(stage: number): string {
  return stageModeInfo(stage).name;
}
