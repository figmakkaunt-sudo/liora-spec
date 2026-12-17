import 'server-only';

import sharp from 'sharp';

export type GeneratedImage = {
  full: Buffer;
  thumb: Buffer;
  width: number;
  height: number;
};

/** Плейсхолдеры вместо фото товаров и категорий (TECH.md §2.3). */
export interface IPlaceholderGenerator {
  productImage(label: string, variant: number): Promise<GeneratedImage>;
  categoryImage(label: string): Promise<Buffer>;
}

const FULL_SIZE = 1600;
const THUMB_SIZE = 600;
const CATEGORY_SIZE = 1200;
const WEBP_QUALITY = 82;

// Значения токенов surface-warm / surface-muted / accent-soft / accent / link из globals.css
const PALETTES = [
  { from: '#FAF4F0', to: '#F1E6DF', x2: 1, y2: 1 },
  { from: '#F4F2F1', to: '#F3E2D9', x2: 0, y2: 1 },
  { from: '#F3E2D9', to: '#FAF4F0', x2: 1, y2: 0 },
] as const;
const MONOGRAM_COLOR = '#D8B29F';
const LABEL_COLOR = '#8A6250';
const FONT_FAMILY = "Georgia, 'Times New Roman', serif";

function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (char) => `&#${String(char.charCodeAt(0))};`);
}

/** Декор варианта: 0 — без, 1 — тонкая арка, 2 — круг; отличает основное фото от второго. */
function decoration(variant: number, size: number): string {
  const stroke = `fill="none" stroke="${MONOGRAM_COLOR}" stroke-width="${String(size / 400)}"`;
  const third = size / 3;
  if (variant % 3 === 1) {
    const r = third * 0.75;
    return `<path d="M${String(size / 2 - r)} ${String(size * 0.78)} V${String(size * 0.42)} A${String(r)} ${String(r)} 0 0 1 ${String(size / 2 + r)} ${String(size * 0.42)} V${String(size * 0.78)}" ${stroke}/>`;
  }
  if (variant % 3 === 2) {
    return `<circle cx="${String(size / 2)}" cy="${String(size * 0.46)}" r="${String(third * 0.85)}" ${stroke}/>`;
  }
  return '';
}

export function buildPlaceholderSvg(label: string, variant: number, size: number): string {
  const palette = PALETTES[variant % PALETTES.length] ?? PALETTES[0];
  const unit = size / 1600;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${String(size)}" height="${String(size)}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="${String(palette.x2)}" y2="${String(palette.y2)}">
    <stop offset="0" stop-color="${palette.from}"/><stop offset="1" stop-color="${palette.to}"/>
  </linearGradient></defs>
  <rect width="${String(size)}" height="${String(size)}" fill="url(#g)"/>
  ${decoration(variant, size)}
  <text x="50%" y="${String(860 * unit)}" text-anchor="middle" font-family="${FONT_FAMILY}" font-style="italic" font-size="${String(520 * unit)}" fill="${MONOGRAM_COLOR}">L</text>
  <text x="50%" y="${String(1120 * unit)}" text-anchor="middle" font-family="${FONT_FAMILY}" font-size="${String(72 * unit)}" letter-spacing="${String(14 * unit)}" fill="${LABEL_COLOR}">${escapeXml(label.toUpperCase())}</text>
</svg>`;
}

export class SharpPlaceholderGenerator implements IPlaceholderGenerator {
  async productImage(label: string, variant: number): Promise<GeneratedImage> {
    const full = await this.render(label, variant, FULL_SIZE);
    const thumb = await sharp(full)
      .resize(THUMB_SIZE, THUMB_SIZE)
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
    return { full, thumb, width: FULL_SIZE, height: FULL_SIZE };
  }

  categoryImage(label: string): Promise<Buffer> {
    return this.render(label, 0, CATEGORY_SIZE);
  }

  private render(label: string, variant: number, size: number): Promise<Buffer> {
    return sharp(Buffer.from(buildPlaceholderSvg(label, variant, size)))
      .flatten({ background: PALETTES[0].from })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
  }
}
