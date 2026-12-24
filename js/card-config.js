/**
 * Quiet-Luxury Photorealistic Birthday Card Configuration
 * - 4 Archival Stationery Paper Stocks (Oatmeal Linen, Matte Obsidian, Blush Silk, Burgundy Velvet)
 * - Editorial French-Minimalist Titles & Refined Copywriting
 * - Streamlined 2 Keepsake Gift Cards (reduced by 2 for calm composition)
 * - Friend Photo Framing Configuration (mounted directly in 3D pop-up card!)
 * - Clean Delivery URL Codec (?view=1#card=...)
 */

export const CARD_THEMES = {
  'oatmeal-linen': {
    id: 'oatmeal-linen',
    name: '燕麦棉纸烫金',
    tag: '法式留白 · 温润自然',
    swatch: 'linear-gradient(145deg, #f3ede2, #d4b684, #e5dac9)',
    paperColor: '#efe9de',
    paperInner: '#f6f2ea',
    inkColor: '#3a3128',
    foilHex: '#b68c4c',
    foil3D: 0xc9a264,
    cakeTier1: 0xf4eee5, // warm vanilla bean buttercream
    cakeTier2: 0xeae0d2, // toasted almond chiffon
    cakeTier3: 0xf9f6f0, // mascarpone chantilly
    dripColor: 0xc9a063, // satin champagne caramel glaze
    ribbonColor: 0xb7966b, // raw silk taupe-champagne ribbon
    waxColor: 0x8e3b34, // antique terracotta sealing wax
    balloonColors: [0xf3ece2, 0xd8c3a5, 0xceb38e],
    candleColor: 0xfaf4e6, // pure ivory beeswax
    studioKey: 0xfff5e6,
    studioRim: 0xdfeaf7,
    isLightPaper: true,
  },
  'obsidian-brass': {
    id: 'obsidian-brass',
    name: '曜石哑黑鎏金',
    tag: '沉稳克制 · 典藏质感',
    swatch: 'linear-gradient(145deg, #25262b, #cbb07a, #111216)',
    paperColor: '#1a1b20',
    paperInner: '#212228',
    inkColor: '#ece7dd',
    foilHex: '#d8bc86',
    foil3D: 0xdcc08a,
    cakeTier1: 0x261e1c, // Belgian dark cocoa mirror glaze
    cakeTier2: 0xf2ece3, // Madagascar vanilla bean satin cream
    cakeTier3: 0x332824, // dark velvet ganache
    dripColor: 0xc8a463, // brushed champagne gold glaze
    ribbonColor: 0xb89558,
    waxColor: 0x7d2028,
    balloonColors: [0xdcc292, 0xebe6de, 0x32343d],
    candleColor: 0xf8f0df,
    studioKey: 0xffeed6,
    studioRim: 0xc4d8f2,
    isLightPaper: false,
  },
  'blush-silk': {
    id: 'blush-silk',
    name: '淡粉丝绒玫瑰',
    tag: '细腻雅致 · 柔光氛围',
    swatch: 'linear-gradient(145deg, #f8eff0, #d8a7a7, #ebd4cc)',
    paperColor: '#f3e8e9',
    paperInner: '#faf4f4',
    inkColor: '#4a3538',
    foilHex: '#b98377',
    foil3D: 0xcf9b8e,
    cakeTier1: 0xf5e5e7, // pale rosewater buttercream
    cakeTier2: 0xfcf8f6, // pearl chantilly cream
    cakeTier3: 0xeed8dc, // soft peony glaze
    dripColor: 0xcfa092, // satin rose-gold glaze
    ribbonColor: 0xc48b8d,
    waxColor: 0x9f4b57,
    balloonColors: [0xf6e6e8, 0xe8c7c4, 0xfaf5f2],
    candleColor: 0xfdf2f0,
    studioKey: 0xfff0ea,
    studioRim: 0xf2d9e0,
    isLightPaper: true,
  },
  'burgundy-velvet': {
    id: 'burgundy-velvet',
    name: '勃艮第酒红',
    tag: '复古晚宴 · 隽永深情',
    swatch: 'linear-gradient(145deg, #681c29, #d5b47a, #360d15)',
    paperColor: '#4c1620',
    paperInner: '#f5efe6',
    inkColor: '#3f282a',
    foilHex: '#d9ba80',
    foil3D: 0xdfc188,
    cakeTier1: 0x5c1a26, // deep burgundy cocoa velvet
    cakeTier2: 0xf9f2e8, // warm ivory mascarpone
    cakeTier3: 0x712130, // ruby ganache crown
    dripColor: 0xd1ad6c, // satin warm gold glaze
    ribbonColor: 0xc9a567,
    waxColor: 0x7a1a27,
    balloonColors: [0x7c2031, 0xdfc18b, 0xf6efe6],
    candleColor: 0xfbf2e0,
    studioKey: 0xffe8cc,
    studioRim: 0xe8c0c8,
    isLightPaper: false,
  },
};

export const HEADLINE_PRESETS = [
  { label: 'Joyeux Anniversaire', value: 'JOYEUX ANNIVERSAIRE' },
  { label: 'Happy Birthday', value: 'HAPPY BIRTHDAY' },
  { label: 'Chapter 22', value: 'CHAPTER 22' },
  { label: 'À Toi · 致你', value: 'À TOI' },
];

export const PHOTO_FRAME_STYLES = [
  { id: 'polaroid', name: '留白相纸' },
  { id: 'linen', name: '亚麻卡框' },
  { id: 'fullbleed', name: '无边胶片' },
];

export const DEFAULT_CARD_DATA = {
  to: '亲爱的你',
  from: '你的朋友',
  age: '22',
  date: '2026.12.25',
  headline: 'JOYEUX ANNIVERSAIRE',
  subline: '在自己的时区里，不紧不慢，永远热烈',
  letter:
    '避开人海，特意借一缕清风，祝你生日快乐。\n\n与你相识的每一年，都是人间好时节。新的一岁，愿你不必追赶任何人的时钟，只管按照自己的节奏从容生长——吃好，睡好，顺心，有迎风奔跑的自由，也有随时停下来看风景的底气。\n\n吹灭蜡烛，许一个只属于你的愿望吧。祝你快乐，不止生日。',
  theme: 'oatmeal-linen',
  passcode: '',
  passcodeHint: '输入专属 4 位生日数字解锁',
  // Streamlined to 2 refined keepsake gift vouchers (reduced by 2 boxes!)
  vouchers: [
    {
      icon: 'gift',
      title: '一顿由我买单的晚餐',
      desc: '任选一家你想去的餐厅，这一餐由我来为你庆祝。',
      code: 'GIFT · 01',
    },
    {
      icon: 'sparkles',
      title: '一个随时兑现的心愿',
      desc: '不必客气，把此刻最想做的一件事交给我来安排。',
      code: 'GIFT · 02',
    },
  ],
  photoFrameStyle: 'polaroid',
  photoZoom: 1.0,
  photoOffsetY: 0,
  photos: [], // [{ dataUrl, caption }] — photos[0] renders live on the physical 3D photo easel!
};

export const LETTER_TEMPLATES = [
  {
    name: '克制深情',
    subline: '在自己的时区里，不紧不慢，永远热烈',
    letter:
      '避开人海，特意借一缕清风，祝你生日快乐。\n\n与你相识的每一年，都是人间好时节。新的一岁，愿你不必追赶任何人的时钟，只管按照自己的节奏从容生长——吃好，睡好，顺心，有迎风奔跑的自由，也有随时停下来看风景的底气。\n\n吹灭蜡烛，许一个只属于你的愿望吧。祝你快乐，不止生日。',
  },
  {
    name: '日常陪伴',
    subline: '见证你又长了一岁，今年继续并肩走',
    letter:
      '见证你又长了一岁，真好。\n\n那些没在平时说出口的感谢，今天就借这张卡片慢慢写给你。生活偶尔忙碌，幸好身旁一直有你。不用说太多，愿你一直是你，清醒、自由，把日子过得有滋有味。\n\n生日快乐，我的挚友。今年也请多多关照。',
  },
  {
    name: '松弛浪漫',
    subline: '岁序更新，愿所求皆如愿，所行皆坦途',
    letter:
      '岁如夏花初绽，时光的褶皱里藏满星辉。\n\n今天是一个很好的日子，因为世界多了一个可爱的你。保持松弛，不必完美，愿你永远做自己海域里的掌舵者，顺风或逆风，都自在发光。\n\n愿所有温柔与好消息，都在新的一岁如约而至。',
  },
];

/**
 * Compact UTF-8 safe URL hash codec for clean recipient delivery (?view=1#card=...)
 */
export function encodeCardToHash(data) {
  const payload = {
    to: data.to,
    from: data.from,
    age: data.age,
    date: data.date,
    headline: data.headline,
    subline: data.subline,
    letter: data.letter,
    theme: data.theme,
    passcode: data.passcode || '',
    passcodeHint: data.passcodeHint || '',
    photoFrameStyle: data.photoFrameStyle || 'polaroid',
    vouchers: (data.vouchers || []).slice(0, 2),
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCardFromHash(hashStr) {
  try {
    const clean = hashStr.replace(/^#/, '');
    const m = clean.match(/card=([A-Za-z0-9\-_]+)/);
    if (!m) return null;
    let b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    const vouchers =
      Array.isArray(parsed.vouchers) && parsed.vouchers.length
        ? parsed.vouchers.slice(0, 2)
        : structuredClone(DEFAULT_CARD_DATA.vouchers);
    return {
      ...structuredClone(DEFAULT_CARD_DATA),
      ...parsed,
      theme: CARD_THEMES[parsed.theme] ? parsed.theme : DEFAULT_CARD_DATA.theme,
      vouchers,
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
    };
  } catch {
    return null;
  }
}

export function loadInitialCardConfig() {
  if (window.__EMBEDDED_BIRTHDAY_CARD__) {
    const emb = window.__EMBEDDED_BIRTHDAY_CARD__;
    return {
      data: {
        ...structuredClone(DEFAULT_CARD_DATA),
        ...emb,
        theme: CARD_THEMES[emb.theme] ? emb.theme : DEFAULT_CARD_DATA.theme,
        vouchers: Array.isArray(emb.vouchers) && emb.vouchers.length
          ? emb.vouchers.slice(0, 2)
          : structuredClone(DEFAULT_CARD_DATA.vouchers),
      },
      isDeliveryView: true,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const isDeliveryView = params.get('view') === '1';
  const fromHash = decodeCardFromHash(window.location.hash);
  if (fromHash) {
    return { data: fromHash, isDeliveryView };
  }
  try {
    const saved = localStorage.getItem('atelier_bday_draft_v2');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        data: {
          ...structuredClone(DEFAULT_CARD_DATA),
          ...parsed,
          theme: CARD_THEMES[parsed.theme] ? parsed.theme : DEFAULT_CARD_DATA.theme,
          vouchers: Array.isArray(parsed.vouchers) && parsed.vouchers.length
            ? parsed.vouchers.slice(0, 2)
            : structuredClone(DEFAULT_CARD_DATA.vouchers),
        },
        isDeliveryView,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { data: structuredClone(DEFAULT_CARD_DATA), isDeliveryView };
}

export function saveCardDraft(data) {
  try {
    localStorage.setItem('atelier_bday_draft_v2', JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}
