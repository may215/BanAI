// Create a minimal PNG icon for BanAI
import { writeFileSync } from 'fs';
import { deflateRawSync } from 'zlib';

const SIZE = 64;

// Build raw RGBA pixel data — yellow banana gradient
const raw = Buffer.alloc(SIZE * SIZE * 4);
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const i = (y * SIZE + x) * 4;
    const dx = x / SIZE - 0.5;
    const dy = y / SIZE - 0.5;
    const dist = Math.sqrt(dx * dx + dy * dy);
    // Banana-like shape (oval)
    const inEllipse = (dx * dx) / 0.15 + (dy * dy) / 0.2 <= 1;
    if (inEllipse) {
      raw[i] = 255;
      raw[i + 1] = 230 - Math.floor(dist * 80);
      raw[i + 2] = 60 - Math.floor(dist * 40);
    } else {
      raw[i] = 19;
      raw[i + 1] = 19;
      raw[i + 2] = 19;
    }
    raw[i + 3] = inEllipse ? 255 : 0;
  }
}

const compressed = deflateRawSync(raw);

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ buf[i]) & 0xFF];
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Build CRC table
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[n] = c;
}

function chunk(type, data) {
  const len = data ? data.length : 0;
  const buf = Buffer.alloc(4 + 4 + len + 4);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4, 'ascii');
  if (data) data.copy(buf, 8);
  const crc = crc32(buf.slice(4, 8 + len));
  buf.writeUInt32BE(crc, 8 + len);
  return buf;
}

// IHDR
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8;  // bit depth
ihdr[9] = 6;  // RGBA
ihdr[10] = 0; // deflate
ihdr[11] = 0; // default filter
ihdr[12] = 0; // no interlace

const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const png = Buffer.concat([
  sig,
  chunk('IHDR', ihdr),
  chunk('IDAT', compressed),
  chunk('IEND', null),
]);

writeFileSync('public/icon.png', png);
console.log('✓ Created public/icon.png');
