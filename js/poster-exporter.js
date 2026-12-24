/**
 * 1080x1440 Minimalist Editorial Keepsake Card Exporter
 * Clean Apple-HIG-aligned gallery print layout adapting to Light & Dark appearance.
 */

import { CARD_THEMES } from './card-config.js';

const SYS_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif';
const SERIF_FONT = '"New York", "Songti SC", "STSong", Georgia, serif';

export async function generateBirthdayPoster(card3D, config, isLightMode = false) {
  const theme = CARD_THEMES[config.theme] || CARD_THEMES['oatmeal-linen'];
  const w = 1080;
  const h = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // 1. Calm Studio Paper Backdrop adapting cleanly to Light & Dark Mode
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (isLightMode) {
    bgGrad.addColorStop(0, '#f5f2ec');
    bgGrad.addColorStop(1, '#eae4da');
  } else {
    bgGrad.addColorStop(0, '#14151a');
    bgGrad.addColorStop(1, '#0b0c10');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const labelPrimary = isLightMode ? '#1c1b18' : '#f5f2eb';
  const labelSecondary = isLightMode ? 'rgba(28, 27, 24, 0.58)' : 'rgba(245, 242, 235, 0.62)';
  const accentColor = isLightMode ? '#8c6936' : theme.foilHex;
  const surfaceColor = isLightMode ? 'rgba(255, 255, 255, 0.78)' : 'rgba(28, 30, 38, 0.78)';
  const hairline = isLightMode ? 'rgba(28, 27, 24, 0.10)' : 'rgba(255, 255, 255, 0.12)';

  // 2. Live High-Res WebGL2 3D Card Studio Render
  const snapUrl = card3D.captureSnapshotDataUrl();
  const snapImg = await loadImage(snapUrl);

  const pad = 64;
  const stageW = w - pad * 2;
  const stageH = 856;
  const stageY = 166;

  ctx.save();
  roundRect(ctx, pad, stageY, stageW, stageH, 32);
  ctx.clip();
  drawCover(ctx, snapImg, pad, stageY, stageW, stageH);
  ctx.restore();

  // Subtle hairline frame (never thick border)
  ctx.save();
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 1.5;
  roundRect(ctx, pad, stageY, stageW, stageH, 32);
  ctx.stroke();
  ctx.restore();

  // 3. Understated Editorial Header
  ctx.save();
  ctx.fillStyle = labelSecondary;
  ctx.font = `500 21px ${SYS_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(config.date || '2026', pad + 4, 80);
  ctx.textAlign = 'right';
  ctx.fillText(config.age ? `CHAPTER ${config.age}` : 'KEEPSAKE EDITION', w - pad - 4, 80);

  ctx.fillStyle = labelPrimary;
  ctx.textAlign = 'center';
  ctx.font = `600 44px ${SERIF_FONT}`;
  ctx.fillText((config.headline || 'JOYEUX ANNIVERSAIRE').toUpperCase().slice(0, 22), w * 0.5, 134);
  ctx.restore();

  // 4. Clean Bottom Letter & Signature Surface
  const boxY = stageY + stageH + 34;
  const boxH = h - boxY - 60;

  ctx.save();
  ctx.fillStyle = surfaceColor;
  roundRect(ctx, pad, boxY, stageW, boxH, 28);
  ctx.fill();
  ctx.strokeStyle = hairline;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.textAlign = 'left';
  ctx.font = `600 32px ${SERIF_FONT}`;
  ctx.fillText(`致 ${config.to || '亲爱的你'}`, pad + 44, boxY + 66);

  ctx.fillStyle = labelPrimary;
  ctx.font = `400 27px ${SYS_FONT}`;
  const rawLetter = (config.letter || config.subline || '').replace(/\n+/g, ' ');
  const lines = wrapCjk(ctx, rawLetter, stageW - 88, 3);
  lines.forEach((line, idx) => {
    ctx.fillText(line, pad + 44, boxY + 124 + idx * 46);
  });

  ctx.fillStyle = labelSecondary;
  ctx.textAlign = 'right';
  ctx.font = `500 23px ${SERIF_FONT}`;
  ctx.fillText(`— ${config.from || '你的朋友'} · ${config.date || ''}`, w - pad - 44, boxY + boxH - 42);
  ctx.restore();

  return canvas.toDataURL('image/png', 1.0);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawCover(ctx, img, x, y, w, h) {
  const ir = img.width / Math.max(1, img.height);
  const br = w / Math.max(1, h);
  let dw;
  let dh;
  if (ir > br) {
    dh = h;
    dw = dh * ir;
  } else {
    dw = w;
    dh = dw / ir;
  }
  ctx.drawImage(img, x + (w - dw) * 0.5, y + (h - dh) * 0.5, dw, dh);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapCjk(ctx, text, maxW, maxLines) {
  const chars = Array.from(text.trim());
  const lines = [];
  let cur = '';
  for (const ch of chars) {
    const test = cur + ch;
    if (ctx.measureText(test).width > maxW && cur.length > 0) {
      lines.push(cur);
      cur = ch;
      if (lines.length >= maxLines - 1) break;
    } else {
      cur = test;
    }
  }
  if (cur) {
    const consumed = lines.join('').length + cur.length;
    if (consumed < chars.length) {
      let last = cur;
      for (let i = consumed; i < chars.length; i++) {
        if (ctx.measureText(last + chars[i] + '…').width > maxW) {
          last += '…';
          break;
        }
        last += chars[i];
      }
      lines.push(last);
    } else {
      lines.push(cur);
    }
  }
  return lines;
}
