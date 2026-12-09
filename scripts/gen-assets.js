// Generates the app icons / splash as PNG files without any dependencies.
// Runs automatically on `npm install` (postinstall), including on EAS Build.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const out = path.join(__dirname, '..', 'assets');
fs.mkdirSync(out, { recursive: true });

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
function png(size, pixel) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  let p = 0;
  for (let y = 0; y < size; y++) {
    raw[p++] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x / size, y / size, size);
      raw[p++] = r;
      raw[p++] = g;
      raw[p++] = b;
      raw[p++] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const over = (dst, src, a) => dst.map((v, i) => Math.round(v * (1 - a) + src[i] * a));
const smooth = (edge, d, w) => Math.min(1, Math.max(0, (edge - d) / w + 0.5));

// signed distance to a rounded square centred at 0.5
function sdRound(u, v, half, rad) {
  const qx = Math.abs(u - 0.5) - (half - rad);
  const qy = Math.abs(v - 0.5) - (half - rad);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
}

// the glass card + glowing orb mark; returns [r,g,b,a] to composite or null
function mark(u, v, n, scale, mono) {
  const half = scale / 2;
  const d = sdRound(u, v, half, half * 0.42);
  const aa = 1.5 / n;
  const inside = smooth(0, d, aa);
  const ring = smooth(0, Math.abs(d) - 0.004, aa);
  const cx = u - 0.5;
  const cy = v - 0.5;
  const r = Math.hypot(cx, cy);
  const orbR = scale * 0.2;
  const orb = smooth(orbR, r, aa);
  const orbRing = smooth(0.0035, Math.abs(r - orbR * 1.55), aa);
  const dot = smooth(scale * 0.045, Math.hypot(cx - orbR * 1.55 * 0.7071, cy + orbR * 1.55 * 0.7071), aa);
  if (mono) {
    const m = Math.max(orb, orbRing, dot, ring);
    return m > 0 ? [0, 0, 0, Math.round(255 * m)] : null;
  }
  let col = [255, 255, 255];
  let a = inside * 0.16 + ring * 0.55;
  if (orb > 0) {
    const g = mix([124, 156, 255], [179, 136, 255], Math.min(1, (cx + cy) / (orbR * 2) + 0.5));
    col = over(col, g, orb);
    a = Math.max(a, orb);
  }
  const l = Math.max(orbRing * 0.7, dot);
  if (l > 0) {
    col = over(col, [255, 255, 255], l);
    a = Math.max(a, l);
  }
  return a > 0 ? [col[0], col[1], col[2], Math.round(255 * Math.min(1, a))] : null;
}

const GRAD_A = [92, 124, 255];
const GRAD_B = [140, 80, 255];
const DARK_A = [14, 20, 51];
const DARK_B = [26, 16, 72];

const write = (name, buf) => fs.writeFileSync(path.join(out, name), buf);

write(
  'icon.png',
  png(1024, (u, v, n) => {
    let c = mix(GRAD_A, GRAD_B, (u + v) / 2);
    const m = mark(u, v, n, 0.7, false);
    if (m) c = over(c, [m[0], m[1], m[2]], m[3] / 255);
    return [c[0], c[1], c[2], 255];
  }),
);
write(
  'android-icon-background.png',
  png(1024, (u, v) => {
    const c = mix(DARK_A, DARK_B, (u + v) / 2);
    return [c[0], c[1], c[2], 255];
  }),
);
write('android-icon-foreground.png', png(1024, (u, v, n) => mark(u, v, n, 0.5, false) ?? [0, 0, 0, 0]));
write('android-icon-monochrome.png', png(1024, (u, v, n) => mark(u, v, n, 0.5, true) ?? [0, 0, 0, 0]));
write('splash-icon.png', png(1024, (u, v, n) => mark(u, v, n, 0.6, false) ?? [0, 0, 0, 0]));
write(
  'favicon.png',
  png(48, (u, v, n) => {
    let c = mix(GRAD_A, GRAD_B, (u + v) / 2);
    const m = mark(u, v, n, 0.8, false);
    if (m) c = over(c, [m[0], m[1], m[2]], m[3] / 255);
    return [c[0], c[1], c[2], 255];
  }),
);
console.log('assets generated in', out);
