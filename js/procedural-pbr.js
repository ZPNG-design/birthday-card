/**
 * Photorealistic Procedural PBR Material & Studio Lighting Engine
 * - Dual Natural Studio PMREM Environments (Daylight Gallery Light Mode & Candlelit Evening Dark Mode)
 * - 400gsm Cold-Pressed Cotton-Rag Paper Micro-Fiber Bump Map
 * - Artisanal Patisserie Spatula-Swirl Buttercream Bump Map
 * - Natural Glazed Strawberry Achene/Seed Dimple Bump Map
 * - Soft Grounded Contact Shadow / Ambient Occlusion Decal
 * - Synchronized 4-Channel Embossed Letterpress & Metallic Foil Textures
 * - Real Photographic 3D Friend Photo Print Texture (Polaroid / Archival Linen / Full-Bleed Film)
 * - Multi-Octave Organic Convection GLSL Candle Flame Shader
 */

import * as THREE from '../lib/three.module.js';

/**
 * Natural Architectural Studio Environment Map (PMREM)
 * Adapts authentically to Light Mode (sunlit limestone gallery) and Dark Mode (intimate evening gallery).
 */
export function createStudioEnvironment(renderer, theme, isLightMode = false) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isLightMode ? 0xeae5dc : 0x0b0c10);

  const addSoftbox = (color, intensity, pos, scale, lookAt = [0, 0, 0]) => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  if (isLightMode) {
    // Natural gallery skylight & soft architectural north-facing window reflections
    addSoftbox(0xfffdf8, 2.2, [0, 13, 2], [18, 12, 1]);
    addSoftbox(0xfff6e8, 3.0, [-11, 6, 7], [8, 12, 1]);
    addSoftbox(0xf0f4fa, 2.2, [11, 5, -6], [7, 11, 1]);
    addSoftbox(0xfff9f0, 1.8, [7, 8, 9], [5, 5, 1]);
    addSoftbox(0xdcd6cb, 1.0, [0, -8, 2], [20, 20, 1]);
  } else {
    // Intimate luxury gallery lighting — crisp softbox catchlights without neon harshness
    addSoftbox(0xfaf6ef, 2.1, [0, 12, 1], [14, 9, 1]);
    addSoftbox(theme.studioKey, 3.6, [-11, 5.5, 8], [6, 11, 1]);
    addSoftbox(theme.studioRim, 2.6, [11, 4.5, -7], [5, 10, 1]);
    addSoftbox(theme.foil3D, 2.8, [8, 7.5, 9], [4.5, 4.5, 1]);
    addSoftbox(0x282420, 0.55, [0, -8, 2], [16, 16, 1]);
  }

  const rt = pmrem.fromScene(envScene, isLightMode ? 0.045 : 0.036);
  pmrem.dispose();
  return rt.texture;
}

/**
 * 400gsm Cold-Pressed Cotton-Rag Cardstock Micro-Fiber Bump Texture
 */
export function createCottonPaperBump() {
  const sz = 512;
  const canvas = document.createElement('canvas');
  canvas.width = sz;
  canvas.height = sz;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, sz, sz);

  const imgData = ctx.getImageData(0, 0, sz, sz);
  const d = imgData.data;
  let seed = 482711;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < d.length; i += 4) {
    const v = 128 + Math.round((rand() - 0.5) * 36);
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle organic cotton rag fibers
  ctx.lineWidth = 0.85;
  for (let i = 0; i < 820; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.05)';
    const x = rand() * sz;
    const y = rand() * sz;
    const len = 7 + rand() * 20;
    const ang = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 3.2);
  return tex;
}

/**
 * Artisanal Patisserie Buttercream Spatula-Swirl Micro-Bump Texture
 */
export function createFrostingSwirlBump() {
  const sz = 512;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, sz, sz);

  // Horizontal delicate palette-knife ridges
  for (let y = 0; y < sz; y += 2) {
    const wave = Math.sin(y * 0.14) * 14 + Math.sin(y * 0.37) * 6 + Math.cos(y * 0.06) * 10;
    const val = Math.max(88, Math.min(168, Math.round(128 + wave)));
    ctx.fillStyle = `rgb(${val},${val},${val})`;
    ctx.fillRect(0, y, sz, 2);
  }

  // Fine velvety air-whip micro-grain
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  let seed = 10923;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 1800; i++) {
    ctx.fillRect(rand() * sz, rand() * sz, 2, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.2);
  return tex;
}

/**
 * Natural Glazed Strawberry Albedo (crimson gradient + tiny recessed golden achenes) & Bump Textures
 */
export function createStrawberryTextures() {
  const sz = 256;
  const cBump = document.createElement('canvas');
  const cMap = document.createElement('canvas');
  cBump.width = cMap.width = sz;
  cBump.height = cMap.height = sz;
  const bCtx = cBump.getContext('2d');
  const mCtx = cMap.getContext('2d');

  // Rich ripe crimson-to-ruby natural strawberry skin gradient
  const grad = mCtx.createLinearGradient(0, 0, 0, sz);
  grad.addColorStop(0, '#c8202c');
  grad.addColorStop(0.55, '#9d121d');
  grad.addColorStop(1, '#6f0b14');
  mCtx.fillStyle = grad;
  mCtx.fillRect(0, 0, sz, sz);

  bCtx.fillStyle = '#9c9c9c';
  bCtx.fillRect(0, 0, sz, sz);

  for (let row = 1; row < 15; row++) {
    for (let col = 0; col < 16; col++) {
      const x = ((col + (row % 2) * 0.5) / 16) * sz;
      const y = (row / 16) * sz;

      // Subtle darker recessed pit + tiny warm golden achene seed
      mCtx.fillStyle = 'rgba(55, 6, 10, 0.45)';
      mCtx.beginPath();
      mCtx.ellipse(x, y, 2.4, 3.2, 0, 0, Math.PI * 2);
      mCtx.fill();

      mCtx.fillStyle = '#ddb668';
      mCtx.beginPath();
      mCtx.ellipse(x, y + 0.4, 1.05, 1.65, 0, 0, Math.PI * 2);
      mCtx.fill();

      const g = bCtx.createRadialGradient(x, y, 0.5, x, y, 4.4);
      g.addColorStop(0, '#ededed');
      g.addColorStop(0.45, '#424242');
      g.addColorStop(1, '#9c9c9c');
      bCtx.fillStyle = g;
      bCtx.beginPath();
      bCtx.arc(x, y, 4.4, 0, Math.PI * 2);
      bCtx.fill();
    }
  }
  const bump = new THREE.CanvasTexture(cBump);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  const map = new THREE.CanvasTexture(cMap);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump };
}

export function createStrawberryBump() {
  return createStrawberryTextures().bump;
}

/**
 * Soft Radial Contact Shadow / Ambient Occlusion Texture
 */
export function createContactShadowTexture() {
  const sz = 256;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(sz / 2, sz / 2, sz * 0.08, sz / 2, sz / 2, sz * 0.5);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  g.addColorStop(0.45, 'rgba(0, 0, 0, 0.18)');
  g.addColorStop(0.8, 'rgba(0, 0, 0, 0.04)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, sz, sz);
  return new THREE.CanvasTexture(c);
}

/**
 * Soft Volumetric Smoke Puff Sprite for Extinguished Candles
 */
export function createSmokeSprite() {
  const sz = 128;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(sz / 2, sz / 2, 2, sz / 2, sz / 2, sz / 2);
  g.addColorStop(0, 'rgba(246, 248, 252, 0.56)');
  g.addColorStop(0.38, 'rgba(220, 226, 236, 0.24)');
  g.addColorStop(0.75, 'rgba(204, 212, 226, 0.06)');
  g.addColorStop(1, 'rgba(200, 208, 222, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, sz, sz);
  return new THREE.CanvasTexture(c);
}

/**
 * Helper: Build Synchronized Albedo + Metalness + Roughness + Bump Maps for Letterpress Foil Cardstock
 */
function buildFoilTripleMaps(width, height, paperHex, foilHex, isLightPaper, drawArtworkFn) {
  const cAlbedo = document.createElement('canvas');
  const cMetal = document.createElement('canvas');
  const cRough = document.createElement('canvas');
  const cBump = document.createElement('canvas');
  [cAlbedo, cMetal, cRough, cBump].forEach((c) => {
    c.width = width;
    c.height = height;
  });

  const aCtx = cAlbedo.getContext('2d');
  const mCtx = cMetal.getContext('2d');
  const rCtx = cRough.getContext('2d');
  const bCtx = cBump.getContext('2d');

  // Base 400gsm tactile cotton paper
  aCtx.fillStyle = paperHex;
  aCtx.fillRect(0, 0, width, height);

  // Subtle natural paper grain & soft edge lighting falloff
  const vig = aCtx.createRadialGradient(
    width * 0.5,
    height * 0.44,
    width * 0.14,
    width * 0.5,
    height * 0.5,
    height * 0.74
  );
  vig.addColorStop(0, isLightPaper ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.035)');
  vig.addColorStop(1, isLightPaper ? 'rgba(130,112,92,0.08)' : 'rgba(0,0,0,0.16)');
  aCtx.fillStyle = vig;
  aCtx.fillRect(0, 0, width, height);

  // Micro speckle cotton grain baked gently into albedo & bump
  let seed = 77312;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  aCtx.fillStyle = isLightPaper ? 'rgba(110,95,78,0.032)' : 'rgba(255,255,255,0.024)';
  for (let i = 0; i < 2600; i++) {
    aCtx.fillRect(rand() * width, rand() * height, 2, 2);
  }

  // Paper is matte non-metal (metalness=0, roughness=0.90), foil is specular metal (metalness=0.96, roughness=0.18)
  mCtx.fillStyle = '#040404';
  mCtx.fillRect(0, 0, width, height);
  rCtx.fillStyle = '#e6e6e6';
  rCtx.fillRect(0, 0, width, height);
  bCtx.fillStyle = '#767676';
  bCtx.fillRect(0, 0, width, height);

  drawArtworkFn(aCtx, foilHex, 'albedo');
  drawArtworkFn(mCtx, '#f5f5f5', 'metal');
  drawArtworkFn(rCtx, '#2d2d2d', 'rough');
  drawArtworkFn(bCtx, '#ececec', 'bump');

  const toTex = (canvas, isSRGB = false) => {
    const t = new THREE.CanvasTexture(canvas);
    t.anisotropy = 8;
    if (isSRGB) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  return {
    map: toTex(cAlbedo, true),
    metalnessMap: toTex(cMetal, false),
    roughnessMap: toTex(cRough, false),
    bumpMap: toTex(cBump, false),
  };
}

const SERIF_FONT = '"New York", "Songti SC", "STSong", Georgia, serif';
const SANS_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif';

/**
 * Front Cover — Minimalist French Letterpress Stationery Design
 */
export function createFrontCoverTextures(config, theme) {
  const w = 1024;
  const h = 1365;
  const ageText = (config.age || '').trim();
  const toText = (config.to || '亲爱的你').trim();
  const dateText = (config.date || '2026.12.25').trim();
  const headline = (config.headline || 'JOYEUX ANNIVERSAIRE').trim().toUpperCase();

  return buildFoilTripleMaps(w, h, theme.paperColor, theme.foilHex, theme.isLightPaper, (ctx, color) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    const cx = w * 0.5;

    // Quiet single fine blind-deboss hairline border with generous breathing margin
    ctx.lineWidth = 1.6;
    ctx.strokeRect(72, 72, w - 144, h - 144);

    // Subtle date & edition header
    ctx.textAlign = 'center';
    ctx.font = `500 20px ${SANS_FONT}`;
    ctx.fillText(dateText.split('').join(' '), cx, 148);

    // Delicate classical laurel/compass medallion with generous negative space
    const cy = h * 0.365;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 134, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle 4 cardinal hairline ticks
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 144, Math.sin(a) * 144);
      ctx.lineTo(Math.cos(a) * 168, Math.sin(a) * 168);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (ageText) {
      ctx.font = `500 104px ${SERIF_FONT}`;
      ctx.fillText(ageText, 0, 4);
    } else {
      ctx.font = `400 76px ${SERIF_FONT}`;
      ctx.fillText('✦', 0, 4);
    }
    ctx.restore();

    // Refined editorial serif main headline (generous whitespace above ribbon)
    const headlineFontSize = headline.length > 15 ? 46 : 56;
    ctx.font = `600 ${headlineFontSize}px ${SERIF_FONT}`;
    ctx.fillText(headline.slice(0, 22), cx, h * 0.575);

    // Delicate hairline divider
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 110, h * 0.625);
    ctx.lineTo(cx + 110, h * 0.625);
    ctx.stroke();

    // Recipient engraved lettering cleanly positioned above silk ribbon (89%)
    ctx.font = `400 24px ${SERIF_FONT}`;
    ctx.fillText('À  T O I', cx, h * 0.672);
    ctx.font = `600 50px ${SERIF_FONT}`;
    ctx.fillText(toText.slice(0, 12), cx, h * 0.735);

    // Subtle understated colophon below ribbon
    ctx.font = `400 17px ${SANS_FONT}`;
    ctx.fillText('ÉDITION  LIMITÉE  ·  FINE  PAPER  CRAFT', cx, h - 76);
    ctx.restore();
  });
}

/**
 * Inner Back Panel — Architectural Cathedral Backdrop behind the 3D Cake
 */
export function createInnerTopTextures(config, theme) {
  const w = 1024;
  const h = 1365;
  const toText = (config.to || '亲爱的你').trim();
  const ageText = (config.age || '').trim();
  const headline = (config.headline || 'JOYEUX ANNIVERSAIRE').trim().toUpperCase();

  return buildFoilTripleMaps(w, h, theme.paperInner, theme.foilHex, theme.isLightPaper, (ctx, color) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    const cx = w * 0.5;

    ctx.lineWidth = 1.6;
    ctx.strokeRect(56, 56, w - 112, h - 112);

    // Refined architectural single arch frame behind the 3D pop-up cake
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, h * 0.54, 336, Math.PI, 0, false);
    ctx.lineTo(cx + 336, h - 56);
    ctx.moveTo(cx - 336, h * 0.54);
    ctx.lineTo(cx - 336, h - 56);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = `500 20px ${SANS_FONT}`;
    ctx.fillText(
      ageText ? `CHAPTER  ${ageText}  ·  WITH  WARMTH` : 'WITH  WARMEST  WISHES',
      cx,
      138
    );

    const headlineFontSize = headline.length > 15 ? 48 : 58;
    ctx.font = `600 ${headlineFontSize}px ${SERIF_FONT}`;
    ctx.fillText(headline.slice(0, 22), cx, 218);

    ctx.font = `600 44px ${SERIF_FONT}`;
    ctx.fillText(`致 · ${toText.slice(0, 12)}`, cx, 294);
    ctx.restore();
  });
}

/**
 * Inner Base Floor Panel — Calm Letterpress Inscription beneath Cake & Photo Stand
 */
export function createInnerBottomTextures(config, theme) {
  const w = 1024;
  const h = 1365;
  const fromText = (config.from || '你的朋友').trim();
  const dateText = (config.date || '2026.12.25').trim();
  const subline = (config.subline || '在自己的时区里，不紧不慢，永远热烈').trim();

  return buildFoilTripleMaps(w, h, theme.paperInner, theme.foilHex, theme.isLightPaper, (ctx, color) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    const cx = w * 0.5;

    ctx.lineWidth = 1.6;
    ctx.strokeRect(56, 56, w - 112, h - 112);

    // Minimalist engraved circle beneath the cake pedestal
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, h * 0.34, 286, 0, Math.PI * 2);
    ctx.stroke();

    // Engraved blessing line cleanly visible in front
    ctx.textAlign = 'center';
    ctx.font = `500 30px ${SERIF_FONT}`;
    ctx.fillText(subline.slice(0, 26), cx, h - 208);

    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 140, h - 162);
    ctx.lineTo(cx + 140, h - 162);
    ctx.stroke();

    ctx.font = `500 24px ${SERIF_FONT}`;
    ctx.fillText(`${fromText.slice(0, 14)}   ·   ${dateText}`, cx, h - 112);
    ctx.restore();
  });
}

/**
 * Brushed-Gold Sculpted Age Medallion Topper Texture
 */
export function createAgeCrownTexture(age, foilHex) {
  const sz = 512;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, sz, sz);

  const label = (age || '✦').trim().slice(0, 4);

  const grad = ctx.createLinearGradient(72, 72, sz - 72, sz - 72);
  grad.addColorStop(0, '#fffaf0');
  grad.addColorStop(0.5, foilHex || '#d4b57d');
  grad.addColorStop(1, '#9d7738');

  ctx.strokeStyle = grad;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(sz / 2, sz / 2, 188, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(sz / 2, sz / 2, 166, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = grad;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = label.length >= 3 ? 124 : 178;
  ctx.font = `500 ${fontSize}px ${SERIF_FONT}`;
  ctx.fillText(label, sz / 2, sz / 2 + 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Real 3D Photographic Print Texture for the Friend Photo Stand inside the Pop-Up Card!
 * Supports 3 archival frame styles: 'polaroid', 'linen', 'fullbleed' + zoom/offset framing.
 */
export function createFriendPhotoTexture(photoObj, frameStyle = 'polaroid', zoom = 1.0, offsetY = 0, theme = null) {
  const w = 768;
  const h = 960;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const paintFrame = (img) => {
    const isLinen = frameStyle === 'linen';
    const isFull = frameStyle === 'fullbleed';

    // Paper backing
    ctx.fillStyle = isLinen ? '#efe9df' : '#fcfbf8';
    ctx.fillRect(0, 0, w, h);

    // Subtle paper warmth gradient
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,255,255,0.22)');
    g.addColorStop(1, 'rgba(140,124,104,0.08)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Image viewport coordinates by frame style
    let px = 48;
    let py = 52;
    let pw = w - 96;
    let ph = h - 216;
    if (isLinen) {
      px = 76;
      py = 82;
      pw = w - 152;
      ph = h - 240;
    } else if (isFull) {
      px = 18;
      py = 18;
      pw = w - 36;
      ph = h - 36;
    }

    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();

      const ir = img.width / Math.max(1, img.height);
      const br = pw / Math.max(1, ph);
      let dw;
      let dh;
      if (ir > br) {
        dh = ph * zoom;
        dw = dh * ir;
      } else {
        dw = pw * zoom;
        dh = dw / ir;
      }
      const dx = px + (pw - dw) * 0.5;
      const dy = py + (ph - dh) * 0.5 + offsetY * (ph * 0.25);
      ctx.drawImage(img, dx, dy, dw, dh);

      // Subtle photographic satin finish & gentle vignette
      const pVig = ctx.createRadialGradient(
        px + pw * 0.5,
        py + ph * 0.48,
        pw * 0.25,
        px + pw * 0.5,
        py + ph * 0.5,
        ph * 0.72
      );
      pVig.addColorStop(0, 'rgba(255,255,255,0)');
      pVig.addColorStop(1, 'rgba(0,0,0,0.12)');
      ctx.fillStyle = pVig;
      ctx.fillRect(px, py, pw, ph);
      ctx.restore();

      // Recessed archival mat bevel shadow for linen mat style
      if (isLinen) {
        ctx.strokeStyle = 'rgba(70, 56, 40, 0.22)';
        ctx.lineWidth = 3;
        ctx.strokeRect(px - 1, py - 1, pw + 2, ph + 2);
      }
    } else {
      // Understated archival placeholder inviting user to place a friend's photo
      ctx.fillStyle = isLinen ? '#e6dfd4' : '#f1ede6';
      ctx.fillRect(px, py, pw, ph);

      ctx.strokeStyle = 'rgba(130, 114, 92, 0.34)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 20, py + 20, pw - 40, ph - 40);

      // Minimalist geometric aperture emblem
      const mcx = px + pw * 0.5;
      const mcy = py + ph * 0.44;
      ctx.strokeStyle = 'rgba(116, 98, 76, 0.62)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(mcx, mcy, 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mcx - 22, mcy);
      ctx.lineTo(mcx + 22, mcy);
      ctx.moveTo(mcx, mcy - 22);
      ctx.lineTo(mcx, mcy + 22);
      ctx.stroke();

      ctx.fillStyle = '#5c4e3e';
      ctx.textAlign = 'center';
      ctx.font = `500 32px ${SERIF_FONT}`;
      ctx.fillText('放置朋友照片', mcx, mcy + 114);
      ctx.fillStyle = 'rgba(92, 78, 62, 0.68)';
      ctx.font = `400 20px ${SANS_FONT}`;
      ctx.fillText('TAP TO PLACE A MEMORY', mcx, mcy + 156);
    }

    // Subtle handwritten-feel editorial caption along bottom margin
    if (!isFull) {
      const caption = (photoObj?.caption || (img ? 'WITH YOU · 2026' : 'ARCHIVAL PRINT · 4×5')).slice(0, 24);
      ctx.fillStyle = '#5b4f42';
      ctx.textAlign = 'center';
      ctx.font = `500 27px ${SERIF_FONT}`;
      ctx.fillText(caption, w * 0.5, h - 76);
    }

    tex.needsUpdate = true;
  };

  if (photoObj && photoObj.dataUrl) {
    paintFrame(null);
    const img = new Image();
    img.onload = () => paintFrame(img);
    img.src = photoObj.dataUrl;
  } else {
    paintFrame(null);
  }

  return tex;
}

/**
 * Multi-Octave Organic Natural Convection GLSL Candle Flame Material
 * Uses NormalBlending with rich luminous honey-amber saturation so flame reads crisply
 * on BOTH sunlit Light Mode ivory cardstock and evening Dark Mode stone!
 */
export function createCandleFlameMaterial(phaseOffset = 0) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: phaseOffset },
      uWind: { value: 0 },
      uLit: { value: 1 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uPhase;
      uniform float uWind;
      uniform float uLit;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float h = clamp(uv.y, 0.0, 1.0);
        float h2 = h * h;

        float t = uTime;
        float swayX = sin(t * 5.2 + uPhase + h * 2.8) * 0.015
                    + sin(t * 11.7 + uPhase * 1.9 + h * 5.1) * 0.008
                    + cos(t * 19.3 + uPhase * 0.7) * 0.004;
        float swayZ = cos(t * 4.7 + uPhase * 1.3 + h * 2.5) * 0.014
                    + sin(t * 13.1 + uPhase * 2.4) * 0.006;

        float windTurb = sin(t * 32.0 + uPhase * 3.0 + h * 7.0) * 0.055 * uWind;
        pos.x += (swayX * h2) + (uWind * 0.38 * h2) + windTurb * h;
        pos.z += (swayZ * h2) + (uWind * 0.09 * cos(t * 25.0 + uPhase) * h2);

        float breath = 1.0 + sin(t * 7.4 + uPhase) * 0.032 + cos(t * 15.2 + uPhase) * 0.014;
        pos.y *= mix(0.01, breath - uWind * 0.30, uLit);
        pos.xz *= mix(0.01, 1.0 - uWind * 0.12, uLit);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uPhase;
      uniform float uLit;
      varying vec2 vUv;
      void main() {
        if (uLit <= 0.01) discard;
        vec2 p = vUv - vec2(0.5, 0.0);

        float width = mix(0.27, 0.02, pow(vUv.y, 1.18)) * sin(pow(vUv.y, 0.52) * 3.14159);
        float dist = abs(p.x) / max(0.001, width);
        float outerMask = smoothstep(1.22, 0.08, dist)
                        * smoothstep(0.0, 0.11, vUv.y)
                        * smoothstep(1.0, 0.66, vUv.y);

        // Rich physical beeswax flame spectrum visible on both light & dark backdrops
        vec3 blueCollar = vec3(0.18, 0.44, 0.92);
        vec3 warmCore   = vec3(1.0, 0.95, 0.72);
        vec3 honeyBody  = vec3(0.98, 0.62, 0.14);
        vec3 amberEdge  = vec3(0.92, 0.36, 0.06);

        vec3 col = mix(blueCollar, warmCore, smoothstep(0.04, 0.28, vUv.y));
        col = mix(col, honeyBody, smoothstep(0.28, 0.68, vUv.y));
        col = mix(col, amberEdge, smoothstep(0.66, 0.96, vUv.y));
        // Warm outer edge tint for daylight contrast
        col = mix(col, amberEdge, smoothstep(0.42, 1.05, dist) * 0.65);

        float core = smoothstep(0.52, 0.0, dist) * smoothstep(0.14, 0.50, vUv.y) * smoothstep(0.80, 0.36, vUv.y);
        col = mix(col, vec3(1.0, 0.99, 0.90), core * 0.85);

        float shimmer = 0.95 + 0.05 * sin(uTime * 14.5 + uPhase);
        gl_FragColor = vec4(col * shimmer, outerMask * uLit * 0.96);
      }
    `,
  });
}
