import * as THREE from 'three';

/**
 * 全部纹理都在浏览器里用 Canvas 程序化生成（自制，无外部图片版权问题），
 * 并使用固定种子的伪随机数：每次打开画面一致，截图可复现。
 */

const cache = new Map<string, THREE.Texture>();

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** mulberry32：小而稳定的伪随机数 */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finish(c: HTMLCanvasElement, key: string, srgb = true, anisotropy = 4) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  cache.set(key, t);
  return t;
}

/**
 * 暖橡木地板：长条板错缝拼接，每块板色差、直纹与少量“山纹”，板缝细而深。
 * 纹理覆盖 1.8 m × 1.2 m（每行 0.15 m 宽板 × 8 行）。
 */
export function woodTexture(): THREE.Texture {
  const key = 'wood';
  const hit = cache.get(key);
  if (hit) return hit;
  const W = 1024;
  const H = 1024;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  const rand = rng(20261204);
  const rows = 8;
  const plankH = H / rows;
  for (let row = 0; row < rows; row++) {
    const y0 = row * plankH;
    let x = -rand() * 400;
    while (x < W) {
      const len = 420 + rand() * 260;
      // 暖橡木：色相 30–36，明度 58–68
      const hue = 30 + rand() * 6;
      const light = 58 + rand() * 10;
      const sat = 34 + rand() * 10;
      const grad = g.createLinearGradient(0, y0, 0, y0 + plankH);
      grad.addColorStop(0, `hsl(${hue}, ${sat}%, ${light + 2}%)`);
      grad.addColorStop(1, `hsl(${hue}, ${sat}%, ${light - 3}%)`);
      g.fillStyle = grad;
      g.fillRect(x, y0, len, plankH);
      // 直纹
      for (let i = 0; i < 26; i++) {
        const yy = y0 + rand() * plankH;
        g.strokeStyle = `hsla(${hue - 4}, ${sat + 6}%, ${light - 14 - rand() * 10}%, ${0.08 + rand() * 0.14})`;
        g.lineWidth = 0.6 + rand() * 1.4;
        g.beginPath();
        g.moveTo(x, yy);
        const wob = 2 + rand() * 3;
        g.bezierCurveTo(x + len * 0.3, yy + wob, x + len * 0.7, yy - wob, x + len, yy + (rand() - 0.5) * 3);
        g.stroke();
      }
      // 山纹（部分板材）
      if (rand() < 0.55) {
        const cx = x + len * (0.3 + rand() * 0.4);
        const cy = y0 + plankH * (0.35 + rand() * 0.3);
        for (let k = 0; k < 6; k++) {
          g.strokeStyle = `hsla(${hue - 6}, ${sat + 8}%, ${light - 18}%, ${0.1 + rand() * 0.08})`;
          g.lineWidth = 1;
          g.beginPath();
          g.ellipse(cx, cy, 40 + k * 22 + rand() * 6, 6 + k * 4, 0, 0, Math.PI * 2);
          g.stroke();
        }
      }
      // 端缝
      g.fillStyle = 'rgba(70,45,25,0.45)';
      g.fillRect(x + len - 1.5, y0, 2, plankH);
      x += len;
    }
    // 长边缝
    g.fillStyle = 'rgba(70,45,25,0.38)';
    g.fillRect(0, y0, W, 2);
  }
  return finish(c, key, true, 8);
}

/** 浅色瓷砖 + 勾缝 */
export function tileTexture(): THREE.Texture {
  const key = 'tile';
  const hit = cache.get(key);
  if (hit) return hit;
  const c = canvas(256, 256);
  const g = c.getContext('2d')!;
  const rand = rng(7);
  g.fillStyle = '#b9b5ae';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const l = 88 + rand() * 4;
      g.fillStyle = `hsl(40, 8%, ${l}%)`;
      g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124);
    }
  }
  return finish(c, key);
}

/**
 * 布艺纹理：灰白底上的细密经纬与随机绒点，作为 map 与家具底色相乘。
 * 覆盖 0.25 m × 0.25 m。
 */
export function fabricTexture(): THREE.Texture {
  const key = 'fabric';
  const hit = cache.get(key);
  if (hit) return hit;
  const S = 256;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const rand = rng(99);
  g.fillStyle = '#ececec';
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 2) {
    g.fillStyle = `rgba(255,255,255,${0.15 + rand() * 0.15})`;
    g.fillRect(0, y, S, 1);
  }
  for (let x = 0; x < S; x += 2) {
    g.fillStyle = `rgba(0,0,0,${0.03 + rand() * 0.05})`;
    g.fillRect(x, 0, 1, S);
  }
  for (let i = 0; i < 2400; i++) {
    const v = rand() < 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${0.05 + rand() * 0.08})`;
    g.fillRect(rand() * S, rand() * S, 1 + rand() * 2, 1);
  }
  return finish(c, key, true, 4);
}

/** 家具脚下的柔和接触阴影：中心深、边缘透明的圆角矩形渐变（一张贴图所有家具共用） */
export function contactShadowTexture(): THREE.Texture {
  const key = 'contact';
  const hit = cache.get(key);
  if (hit) return hit;
  const S = 128;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // 到边缘的归一化距离（矩形“超椭圆”衰减）
      const nx = Math.abs((x + 0.5) / S - 0.5) * 2;
      const ny = Math.abs((y + 0.5) / S - 0.5) * 2;
      const dist = Math.pow(Math.pow(nx, 4) + Math.pow(ny, 4), 1 / 4);
      const a = Math.max(0, Math.min(1, (1 - dist) / 0.45));
      const i = (y * S + x) * 4;
      img.data[i] = 40;
      img.data[i + 1] = 28;
      img.data[i + 2] = 18;
      img.data[i + 3] = Math.round(255 * a * a);
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, t);
  return t;
}

/** 带指定重复次数的纹理副本 */
export function repeated(base: THREE.Texture, rx: number, ry: number): THREE.Texture {
  const t = base.clone();
  t.needsUpdate = true;
  t.repeat.set(rx, ry);
  return t;
}
