import {
  PlanetaryPhysicsProfile,
  PLANET_ONLY_PHYSICS,
  formatEarthDuration,
  formatRotationHours,
} from '../data/planetaryComparisonData';
import {
  PLANET_ATMOSPHERIC_PROFILES,
  CsaMissionMilestone,
} from '../data/planetaryAtmosphereCsaData';
import { PlanetData } from '../data/solarSystemData';
import { SpaceResearchEntry } from '../data/spaceResearchData';
import { EXOPLANETS_CATALOG } from '../data/exoplanetsData';
import { CosmosInfographicEntry } from '../data/cosmosInfographicsData';
import { GreekMythologyEntry, MYTHOLOGY_FOLDERS } from '../data/greekMythologyData';
import { FamousAstronautInfographic } from '../data/famousAstronautsData';

export interface PdfEmbeddedImage {
  bytes: Uint8Array;
  width: number;
  height: number;
}

/**
 * Loads an image URL (e.g. via /api/nasa/image-proxy or same-origin asset),
 * normalizes it to baseline RGB JPEG via offscreen canvas so PDF 1.4 DCTDecode works universally.
 */
export async function loadImageAsPdfJpeg(
  url: string,
  maxWidth = 720,
  quality = 0.85
): Promise<PdfEmbeddedImage | null> {
  if (!url || typeof document === 'undefined') return null;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load failed'));
      el.src = url;
    });
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) return null;

    const scale = natW > maxWidth ? maxWidth / natW : 1;
    const targetW = Math.max(1, Math.round(natW * scale));
    const targetH = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#04070e';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.split(',')[1];
    if (!base64) return null;
    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return { bytes, width: targetW, height: targetH };
  } catch {
    return null;
  }
}

/**
 * Pure TypeScript PDF 1.4 vector generator with exact WinAnsiEncoding byte offsets.
 * Produces crisp, multi-page, selectable-text PDF documents 100% client-side (works offline).
 */

const WINANSI_MAP: Record<number, number> = {
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x0192: 0x83, // ƒ
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2020: 0x86, // †
  0x2021: 0x87, // ‡
  0x02c6: 0x88, // ˆ
  0x2030: 0x89, // ‰
  0x0160: 0x8a, // Š
  0x2039: 0x8b, // ‹
  0x0152: 0x8c, // Œ
  0x017d: 0x8e, // Ž
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x02dc: 0x98, // ˜
  0x2122: 0x99, // ™
  0x0161: 0x9a, // š
  0x203a: 0x9b, // ›
  0x0153: 0x9c, // œ
  0x017e: 0x9e, // ž
  0x0178: 0x9f, // Ÿ
};

function sanitizeForPdf(input: string): string {
  return String(input || '')
    .replace(/[\u2080-\u2089]/g, (c) => String(c.charCodeAt(0) - 0x2080))
    .replace(/\u207B/g, '-')
    .replace(/\u00B9/g, '^1')
    .replace(/\u2070/g, '^0')
    .replace(/[\u2074-\u2079]/g, (c) => `^${c.charCodeAt(0) - 0x2070}`)
    .replace(/\u2295/g, '(Terre)') // ⊕
    .replace(/\u0394/g, 'Delta ') // Δ
    .replace(/\u2192/g, '->') // →
    .replace(/\u2190/g, '<-') // ←
    .replace(/\u2265/g, '>=') // ≥
    .replace(/\u2264/g, '<=') // ≤
    .replace(/\u2248/g, '~') // ≈
    .replace(/\u221A/g, 'sqrt') // √
    .replace(/\u202F|\u00A0/g, ' ') // narrow/non-breaking spaces
    .replace(/[\r\n]+/g, ' ');
}

function encodeWinAnsiBytes(text: string): Uint8Array {
  const clean = sanitizeForPdf(text);
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    if (code >= 0x20 && code <= 0xff) {
      bytes.push(code);
    } else if (WINANSI_MAP[code] !== undefined) {
      bytes.push(WINANSI_MAP[code]);
    } else if (code === 0x09) {
      bytes.push(0x20);
    } else {
      bytes.push(0x3f); // '?' fallback for unsupported glyphs
    }
  }
  return new Uint8Array(bytes);
}

function pdfStringBytes(text: string): string {
  const bytes = encodeWinAnsiBytes(text);
  let out = '(';
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b === 0x28 || b === 0x29 || b === 0x5c) {
      out += '\\' + String.fromCharCode(b);
    } else {
      out += String.fromCharCode(b);
    }
  }
  out += ')';
  return out;
}

function asciiToBytes(str: string): Uint8Array {
  const arr = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    arr[i] = str.charCodeAt(i) & 0xff;
  }
  return arr;
}

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [0.05, 0.55, 0.85];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [
    Number.isFinite(r) ? r : 0.05,
    Number.isFinite(g) ? g : 0.55,
    Number.isFinite(b) ? b : 0.85,
  ];
}

function estimateTextWidthPt(text: string, fontSize: number, bold = false): number {
  const clean = sanitizeForPdf(text);
  const avgFactor = bold ? 0.54 : 0.49;
  let width = 0;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if ('ilI.,:;\'!| '.includes(ch)) width += fontSize * 0.28;
    else if ('mwMW@#%&'.includes(ch)) width += fontSize * 0.78;
    else if (ch >= 'A' && ch <= 'Z') width += fontSize * 0.62;
    else width += fontSize * avgFactor;
  }
  return width;
}

function wrapText(text: string, maxWidthPt: number, fontSize: number, bold = false): string[] {
  const clean = sanitizeForPdf(text).trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidthPt(candidate, fontSize, bold) <= maxWidthPt) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (estimateTextWidthPt(word, fontSize, bold) > maxWidthPt) {
        // Hard-break ultra-long tokens (like URLs)
        let chunk = '';
        for (const ch of word) {
          if (estimateTextWidthPt(chunk + ch, fontSize, bold) > maxWidthPt && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

type FontKey = 'F1' | 'F2' | 'F3'; // Regular, Bold, Mono

export class ObservatoryPdfBuilder {
  // A4 portrait in PDF points (72 dpi): 595 x 842
  readonly pageWidth = 595;
  readonly pageHeight = 842;
  readonly marginX = 40;
  readonly topMargin = 76;
  readonly bottomMargin = 48;
  readonly contentWidth = 595 - 80;

  private pages: string[][] = [];
  private pageImageKeys: Array<Array<{ key: string; imgIndex: number }>> = [];
  private currentImageKeys: Array<{ key: string; imgIndex: number }> = [];
  private images: PdfEmbeddedImage[] = [];
  private currentCmds: string[] = [];
  private cursorY = 842 - 76;
  private docTitle: string;
  private docCategory: string;
  private generatedLabel: string;
  private authorLabel?: string;
  private accentRgb: [number, number, number];

  constructor(options: {
    title: string;
    category: string;
    generatedLabel: string;
    accentHex?: string;
    authorLabel?: string;
  }) {
    this.docTitle = options.title;
    this.docCategory = options.category;
    this.generatedLabel = options.generatedLabel;
    this.authorLabel = options.authorLabel;
    this.accentRgb = hexToRgb01(options.accentHex || '#06b6d4');
    this.startNewPage(true);
  }

  private toPdfY(topDownY: number): number {
    // Convert top-down coordinates to PDF bottom-up coordinates when needed,
    // though cursorY is maintained directly in PDF coordinates (bottom = 0, top = 842).
    return topDownY;
  }

  private startNewPage(isFirst = false): void {
    if (this.currentCmds.length > 0) {
      this.pages.push(this.currentCmds);
      this.pageImageKeys.push(this.currentImageKeys);
    }
    this.currentCmds = [];
    this.currentImageKeys = [];

    // Header band on every page
    const [ar, ag, ab] = this.accentRgb;
    if (isFirst) {
      // Deep Observatory Banner
      this.drawRect(0, this.pageHeight - 92, this.pageWidth, 92, [0.04, 0.07, 0.14]);
      this.drawRect(0, this.pageHeight - 95, this.pageWidth, 3, [ar, ag, ab]);

      this.drawText('OBSERVATOIRE ASTRO-MA', this.marginX, this.pageHeight - 28, 'F2', 9, [ar, ag, ab]);
      this.drawText(this.docCategory.toUpperCase(), this.marginX, this.pageHeight - 41, 'F3', 8, [0.65, 0.74, 0.85]);

      const titleLines = wrapText(this.docTitle, this.contentWidth - 130, 15, true);
      titleLines.slice(0, 2).forEach((line, idx) => {
        this.drawText(line, this.marginX, this.pageHeight - 62 - idx * 17, 'F2', 15, [1, 1, 1]);
      });

      const dateW = estimateTextWidthPt(this.generatedLabel, 8, false);
      this.drawText(
        this.generatedLabel,
        this.pageWidth - this.marginX - dateW,
        this.pageHeight - 28,
        'F3',
        8,
        [0.75, 0.82, 0.9]
      );
      if (this.authorLabel && this.authorLabel.trim()) {
        const cleanAuthor = this.authorLabel.trim().slice(0, 38);
        const authorW = estimateTextWidthPt(cleanAuthor, 7.6, false);
        this.drawText(
          cleanAuthor,
          this.pageWidth - this.marginX - authorW,
          this.pageHeight - 41,
          'F1',
          7.6,
          [0.62, 0.72, 0.84]
        );
      }

      this.cursorY = this.pageHeight - 116;
    } else {
      // Compact continuation header
      this.drawRect(0, this.pageHeight - 48, this.pageWidth, 48, [0.05, 0.08, 0.16]);
      this.drawRect(0, this.pageHeight - 50, this.pageWidth, 2, [ar, ag, ab]);
      this.drawText(
        `OBSERVATOIRE ASTRO-MA  |  ${this.docCategory}`,
        this.marginX,
        this.pageHeight - 24,
        'F2',
        8.5,
        [ar, ag, ab]
      );
      const shortTitle =
        this.docTitle.length > 68 ? `${this.docTitle.slice(0, 65)}...` : this.docTitle;
      this.drawText(shortTitle, this.marginX, this.pageHeight - 38, 'F1', 8.5, [0.85, 0.9, 0.96]);
      this.cursorY = this.pageHeight - 72;
    }
  }

  startPartDivider(
    partLabel: string,
    title: string,
    subtitle: string,
    accentHex: string
  ): void {
    this.accentRgb = hexToRgb01(accentHex);
    this.docCategory = `${partLabel} · ${title}`;
    this.startNewPage(false);

    const [ar, ag, ab] = this.accentRgb;
    const bandH = 82;
    const yBottom = this.cursorY - bandH;
    this.drawRect(this.marginX, yBottom, this.contentWidth, bandH, [0.05, 0.08, 0.16], [ar, ag, ab], 1.2);
    this.drawRect(this.marginX, yBottom, 5, bandH, [ar, ag, ab]);

    this.drawText(partLabel.toUpperCase(), this.marginX + 16, yBottom + bandH - 22, 'F2', 9, [ar, ag, ab]);
    const titleLines = wrapText(title, this.contentWidth - 32, 16, true);
    titleLines.slice(0, 1).forEach((line) => {
      this.drawText(line, this.marginX + 16, yBottom + bandH - 46, 'F2', 16, [1, 1, 1]);
    });
    const subLines = wrapText(subtitle, this.contentWidth - 32, 9.2, false);
    subLines.slice(0, 2).forEach((line, idx) => {
      this.drawText(line, this.marginX + 16, yBottom + bandH - 64 - idx * 11, 'F1', 9.2, [0.78, 0.85, 0.94]);
    });

    this.cursorY = yBottom - 16;
  }

  newPage(): void {
    this.startNewPage(false);
  }

  getPageCount(): number {
    return this.pages.length + (this.currentCmds.length > 0 ? 1 : 0);
  }

  ensureSpace(neededHeight: number): void {
    if (this.cursorY - neededHeight < this.bottomMargin) {
      this.startNewPage(false);
    }
  }

  addSpace(pts: number): void {
    this.cursorY -= pts;
  }

  drawRect(
    x: number,
    y: number,
    w: number,
    h: number,
    fillRgb?: [number, number, number],
    strokeRgb?: [number, number, number],
    lineWidth = 0.75
  ): void {
    const cmds: string[] = ['q'];
    if (fillRgb) {
      cmds.push(`${fillRgb[0].toFixed(3)} ${fillRgb[1].toFixed(3)} ${fillRgb[2].toFixed(3)} rg`);
    }
    if (strokeRgb) {
      cmds.push(`${lineWidth.toFixed(2)} w`);
      cmds.push(`${strokeRgb[0].toFixed(3)} ${strokeRgb[1].toFixed(3)} ${strokeRgb[2].toFixed(3)} RG`);
    }
    cmds.push(`${x.toFixed(2)} ${this.toPdfY(y).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`);
    if (fillRgb && strokeRgb) cmds.push('B');
    else if (fillRgb) cmds.push('f');
    else if (strokeRgb) cmds.push('S');
    cmds.push('Q');
    this.currentCmds.push(cmds.join('\n'));
  }

  drawLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    rgb: [number, number, number],
    lineWidth = 0.6
  ): void {
    this.currentCmds.push(
      `q ${lineWidth.toFixed(2)} w ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`
    );
  }

  drawText(
    text: string,
    x: number,
    y: number,
    font: FontKey,
    size: number,
    rgb: [number, number, number] = [0.1, 0.14, 0.22]
  ): void {
    const clean = pdfStringBytes(text);
    this.currentCmds.push(
      `q BT /${font} ${size.toFixed(1)} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg ${x.toFixed(2)} ${y.toFixed(2)} Td ${clean} Tj ET Q`
    );
  }

  addSectionTitle(title: string, subtitle?: string): void {
    const needed = subtitle ? 40 : 26;
    this.ensureSpace(needed);
    const [ar, ag, ab] = this.accentRgb;
    this.drawRect(this.marginX, this.cursorY - 12, 4, 14, [ar, ag, ab]);
    this.drawText(title, this.marginX + 10, this.cursorY - 10, 'F2', 11.5, [0.06, 0.1, 0.2]);
    this.cursorY -= 16;
    if (subtitle) {
      this.drawText(subtitle, this.marginX + 10, this.cursorY - 9, 'F1', 8.5, [0.4, 0.47, 0.56]);
      this.cursorY -= 13;
    }
    this.drawLine(this.marginX, this.cursorY - 2, this.marginX + this.contentWidth, this.cursorY - 2, [0.85, 0.89, 0.94], 0.6);
    this.cursorY -= 12;
  }

  addParagraph(text: string, fontSize = 9.5, color: [number, number, number] = [0.16, 0.22, 0.31]): void {
    const lines = wrapText(text, this.contentWidth, fontSize, false);
    const lineH = fontSize * 1.42;
    for (const line of lines) {
      this.ensureSpace(lineH + 4);
      this.drawText(line, this.marginX, this.cursorY - fontSize, 'F1', fontSize, color);
      this.cursorY -= lineH;
    }
    this.cursorY -= 6;
  }

  addMetricGrid(
    items: Array<{ label: string; value: string; unit?: string; accentHex?: string }>,
    columns = 4
  ): void {
    if (items.length === 0) return;
    const gap = 8;
    const cellW = (this.contentWidth - gap * (columns - 1)) / columns;
    const cellH = 44;

    for (let i = 0; i < items.length; i += columns) {
      this.ensureSpace(cellH + 8);
      const row = items.slice(i, i + columns);
      row.forEach((item, colIdx) => {
        const x = this.marginX + colIdx * (cellW + gap);
        const yBottom = this.cursorY - cellH;
        const borderRgb = item.accentHex ? hexToRgb01(item.accentHex) : ([0.82, 0.87, 0.93] as [number, number, number]);
        this.drawRect(x, yBottom, cellW, cellH, [0.96, 0.98, 1.0], borderRgb, 0.7);
        const lbl = item.label.length > 26 ? `${item.label.slice(0, 24)}..` : item.label;
        this.drawText(lbl.toUpperCase(), x + 7, yBottom + cellH - 13, 'F1', 7, [0.42, 0.48, 0.58]);
        const valText = `${item.value}${item.unit ? ` ${item.unit}` : ''}`;
        const valLines = wrapText(valText, cellW - 14, 9.5, true);
        this.drawText(valLines[0] || '', x + 7, yBottom + 11, 'F2', 9.5, [0.06, 0.1, 0.2]);
      });
      this.cursorY -= cellH + 8;
    }
    this.cursorY -= 4;
  }

  addBulletList(
    title: string,
    items: string[],
    bulletAccentHex = '#06b6d4'
  ): void {
    if (items.length === 0) return;
    this.ensureSpace(28);
    const bulletRgb = hexToRgb01(bulletAccentHex);
    this.drawText(title, this.marginX, this.cursorY - 10, 'F2', 10, [0.08, 0.14, 0.24]);
    this.cursorY -= 17;

    items.forEach((item, idx) => {
      const prefix = `0${idx + 1}.`;
      const lines = wrapText(item, this.contentWidth - 28, 9, false);
      const blockH = Math.max(14, lines.length * 13);
      this.ensureSpace(blockH + 4);
      this.drawText(prefix, this.marginX + 2, this.cursorY - 9, 'F3', 8.5, bulletRgb);
      lines.forEach((line, lineIdx) => {
        this.drawText(line, this.marginX + 24, this.cursorY - 9 - lineIdx * 13, 'F1', 9, [0.16, 0.22, 0.31]);
      });
      this.cursorY -= blockH + 4;
    });
    this.cursorY -= 4;
  }

  addTable(options: {
    headers: string[];
    rows: string[][];
    colWidths: number[];
    colColors?: Array<[number, number, number] | undefined>;
  }): void {
    const { headers, rows, colWidths, colColors } = options;
    const headerH = 22;
    this.ensureSpace(headerH + 22);

    // Header row
    this.drawRect(this.marginX, this.cursorY - headerH, this.contentWidth, headerH, [0.07, 0.12, 0.22]);
    let xPos = this.marginX;
    headers.forEach((h, idx) => {
      const w = colWidths[idx];
      const txt = h.length > 32 ? `${h.slice(0, 30)}..` : h;
      this.drawText(txt, xPos + 6, this.cursorY - 14, 'F2', 8.5, [1, 1, 1]);
      xPos += w;
    });
    this.cursorY -= headerH;

    rows.forEach((row, rIdx) => {
      // Compute line count per cell
      const wrappedCells = row.map((cell, cIdx) =>
        wrapText(cell, Math.max(30, colWidths[cIdx] - 12), 8.2, cIdx === 0)
      );
      const maxLines = Math.max(1, ...wrappedCells.map((c) => c.length));
      const rowH = Math.max(19, maxLines * 11 + 8);

      if (this.cursorY - rowH < this.bottomMargin) {
        this.startNewPage(false);
        this.drawRect(this.marginX, this.cursorY - headerH, this.contentWidth, headerH, [0.07, 0.12, 0.22]);
        let hx = this.marginX;
        headers.forEach((h, idx) => {
          this.drawText(h, hx + 6, this.cursorY - 14, 'F2', 8.5, [1, 1, 1]);
          hx += colWidths[idx];
        });
        this.cursorY -= headerH;
      }

      const rowBg: [number, number, number] = rIdx % 2 === 0 ? [0.98, 0.99, 1.0] : [0.94, 0.96, 0.99];
      this.drawRect(this.marginX, this.cursorY - rowH, this.contentWidth, rowH, rowBg, [0.86, 0.9, 0.95], 0.4);

      let cx = this.marginX;
      wrappedCells.forEach((lines, cIdx) => {
        const font: FontKey = cIdx === 0 ? 'F2' : 'F1';
        const color = (colColors && colColors[cIdx]) || ([0.14, 0.2, 0.28] as [number, number, number]);
        lines.forEach((line, lIdx) => {
          this.drawText(line, cx + 6, this.cursorY - 12 - lIdx * 11, font, 8.2, color);
        });
        cx += colWidths[cIdx];
      });
      this.cursorY -= rowH;
    });

    this.cursorY -= 10;
  }

  addComparativeBarChart(options: {
    labelA: string;
    labelB: string;
    colorAHex: string;
    colorBHex: string;
    bars: Array<{
      metricLabel: string;
      pctA: number;
      pctB: number;
      valALabel: string;
      valBLabel: string;
    }>;
  }): void {
    const { labelA, labelB, colorAHex, colorBHex, bars } = options;
    const rgbA = hexToRgb01(colorAHex);
    const rgbB = hexToRgb01(colorBHex);
    const rowH = 30;
    const legendH = 22;
    this.ensureSpace(legendH + bars.length * rowH + 10);

    // Legend
    this.drawRect(this.marginX, this.cursorY - 11, 10, 8, rgbA);
    this.drawText(labelA, this.marginX + 15, this.cursorY - 10, 'F2', 8.5, rgbA);
    const offsetB = this.marginX + 35 + estimateTextWidthPt(labelA, 8.5, true);
    this.drawRect(offsetB, this.cursorY - 11, 10, 8, rgbB);
    this.drawText(labelB, offsetB + 15, this.cursorY - 10, 'F2', 8.5, rgbB);
    this.cursorY -= legendH;

    const labelW = 108;
    const readoutW = 155;
    const trackW = this.contentWidth - labelW - readoutW - 16;
    const trackX = this.marginX + labelW;

    bars.forEach((bar) => {
      this.ensureSpace(rowH);
      const yTop = this.cursorY;

      this.drawText(bar.metricLabel, this.marginX, yTop - 15, 'F2', 8.5, [0.14, 0.2, 0.3]);

      // Track A + Bar A
      this.drawRect(trackX, yTop - 10, trackW, 7, [0.91, 0.94, 0.97]);
      const wA = Math.max(3, (Math.min(100, Math.max(0, bar.pctA)) / 100) * trackW);
      this.drawRect(trackX, yTop - 10, wA, 7, rgbA);

      // Track B + Bar B
      this.drawRect(trackX, yTop - 20, trackW, 7, [0.91, 0.94, 0.97]);
      const wB = Math.max(3, (Math.min(100, Math.max(0, bar.pctB)) / 100) * trackW);
      this.drawRect(trackX, yTop - 20, wB, 7, rgbB);

      // Value labels
      this.drawText(bar.valALabel, trackX + trackW + 10, yTop - 9, 'F3', 7.5, rgbA);
      this.drawText(bar.valBLabel, trackX + trackW + 10, yTop - 19, 'F3', 7.5, rgbB);

      this.cursorY -= rowH;
    });
    this.cursorY -= 8;
  }

  addImage(
    img: PdfEmbeddedImage,
    options?: { caption?: string; maxHeight?: number; maxWidth?: number; align?: 'left' | 'center' }
  ): void {
    const maxW = options?.maxWidth ?? this.contentWidth;
    const maxH = options?.maxHeight ?? 230;
    const ratio = img.width / Math.max(1, img.height);
    let drawW = maxW;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }
    const captionH = options?.caption ? 18 : 0;
    this.ensureSpace(drawH + captionH + 14);

    const align = options?.align ?? 'center';
    const x =
      align === 'center'
        ? this.marginX + (this.contentWidth - drawW) / 2
        : this.marginX;
    const yBottom = this.cursorY - drawH;

    // Subtle dark frame behind image
    this.drawRect(x - 2, yBottom - 2, drawW + 4, drawH + 4, [0.03, 0.05, 0.1], [0.78, 0.84, 0.92], 0.7);

    const imgIndex = this.images.length;
    const key = `Im${imgIndex + 1}`;
    this.images.push(img);
    this.currentImageKeys.push({ key, imgIndex });

    this.currentCmds.push(
      `q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${x.toFixed(2)} ${yBottom.toFixed(2)} cm /${key} Do Q`
    );

    this.cursorY = yBottom - 8;
    if (options?.caption) {
      const capLines = wrapText(options.caption, this.contentWidth, 8, false);
      capLines.slice(0, 2).forEach((line) => {
        const lw = estimateTextWidthPt(line, 8, false);
        const lx =
          align === 'center'
            ? this.marginX + Math.max(0, (this.contentWidth - lw) / 2)
            : this.marginX;
        this.drawText(line, lx, this.cursorY - 8, 'F1', 8, [0.38, 0.45, 0.56]);
        this.cursorY -= 11;
      });
    }
    this.cursorY -= 8;
  }

  buildBytes(): Uint8Array {
    if (this.currentCmds.length > 0) {
      this.pages.push(this.currentCmds);
      this.pageImageKeys.push(this.currentImageKeys);
      this.currentCmds = [];
      this.currentImageKeys = [];
    }

    const totalPages = this.pages.length;
    // Stamp footers on every page
    this.pages.forEach((cmds, pageIdx) => {
      const footerLineY = 34;
      cmds.push(
        `q 0.5 w 0.82 0.86 0.92 RG ${this.marginX} ${footerLineY} m ${this.pageWidth - this.marginX} ${footerLineY} l S Q`
      );
      const leftFooter = pdfStringBytes(
        'Observatoire Astro-Ma  |  Document scientifique genere localement (PDF vectoriel)'
      );
      const rightFooter = pdfStringBytes(`Page ${pageIdx + 1} / ${totalPages}`);
      const rw = estimateTextWidthPt(`Page ${pageIdx + 1} / ${totalPages}`, 8, false);
      cmds.push(
        `q BT /F1 8.0 Tf 0.45 0.50 0.58 rg ${this.marginX} 20 Td ${leftFooter} Tj ET Q`
      );
      cmds.push(
        `q BT /F3 8.0 Tf 0.45 0.50 0.58 rg ${this.pageWidth - this.marginX - rw} 20 Td ${rightFooter} Tj ET Q`
      );
    });

    // Assemble PDF objects:
    // 1: Catalog
    // 2: Pages
    // 3: Font F1 (Helvetica + WinAnsiEncoding)
    // 4: Font F2 (Helvetica-Bold + WinAnsiEncoding)
    // 5: Font F3 (Courier + WinAnsiEncoding)
    // 6 .. 5+images.length: JPEG Image XObjects
    // Then pairs for each page: contentStreamObj, pageObj
    const objects: Uint8Array[] = [];
    const pageObjNums: number[] = [];

    const firstImgObjIdx = 6;
    const firstPageObjIdx = firstImgObjIdx + this.images.length;
    for (let i = 0; i < totalPages; i++) {
      pageObjNums.push(firstPageObjIdx + i * 2 + 1);
    }

    objects.push(asciiToBytes('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n'));
    objects.push(
      asciiToBytes(
        `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`
      )
    );
    objects.push(
      asciiToBytes(
        '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n'
      )
    );
    objects.push(
      asciiToBytes(
        '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'
      )
    );
    objects.push(
      asciiToBytes(
        '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>\nendobj\n'
      )
    );

    this.images.forEach((img, idx) => {
      const objNum = firstImgObjIdx + idx;
      const header = asciiToBytes(
        `${objNum} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`
      );
      const footer = asciiToBytes('\nendstream\nendobj\n');
      const fullImgObj = new Uint8Array(header.length + img.bytes.length + footer.length);
      fullImgObj.set(header, 0);
      fullImgObj.set(img.bytes, header.length);
      fullImgObj.set(footer, header.length + img.bytes.length);
      objects.push(fullImgObj);
    });

    this.pages.forEach((cmds, idx) => {
      const contentNum = firstPageObjIdx + idx * 2;
      const pageNum = contentNum + 1;
      const streamBody = cmds.join('\n') + '\n';
      const streamBytes = asciiToBytes(streamBody);
      const header = asciiToBytes(
        `${contentNum} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`
      );
      const footer = asciiToBytes('\nendstream\nendobj\n');
      const fullContentObj = new Uint8Array(header.length + streamBytes.length + footer.length);
      fullContentObj.set(header, 0);
      fullContentObj.set(streamBytes, header.length);
      fullContentObj.set(footer, header.length + streamBytes.length);
      objects.push(fullContentObj);

      const pageImgs = this.pageImageKeys[idx] || [];
      const xObjectDict =
        pageImgs.length > 0
          ? ` /XObject << ${pageImgs.map((pi) => `/${pi.key} ${firstImgObjIdx + pi.imgIndex} 0 R`).join(' ')} >>`
          : '';

      const pageObj = asciiToBytes(
        `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.pageWidth} ${this.pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >>${xObjectDict} >> /Contents ${contentNum} 0 R >>\nendobj\n`
      );
      objects.push(pageObj);
    });

    const chunks: Uint8Array[] = [];
    const headerBytes = asciiToBytes('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    chunks.push(headerBytes);

    let offset = headerBytes.length;
    const offsets: number[] = [0]; // obj 0 free

    for (const objBytes of objects) {
      offsets.push(offset);
      chunks.push(objBytes);
      offset += objBytes.length;
    }

    const xrefStart = offset;
    let xrefStr = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      xrefStr += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    xrefStr += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    chunks.push(asciiToBytes(xrefStr));

    const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
    const result = new Uint8Array(totalLen);
    let pos = 0;
    for (const c of chunks) {
      result.set(c, pos);
      pos += c.length;
    }
    return result;
  }
}

export interface GeneratedPdfFile {
  filename: string;
  bytes: Uint8Array;
}

let activePdfCollector: GeneratedPdfFile[] | null = null;

/**
 * Intercepts synchronous PDF export calls within `fn` and returns their raw bytes
 * instead of triggering browser downloads. Call right after any async image loading.
 */
export function capturePdfExports<T>(fn: () => T): {
  files: GeneratedPdfFile[];
  result: T;
} {
  const bucket: GeneratedPdfFile[] = [];
  const previous = activePdfCollector;
  activePdfCollector = bucket;
  try {
    const result = fn();
    return { files: bucket, result };
  } finally {
    activePdfCollector = previous;
  }
}

export function triggerPdfDownload(bytes: Uint8Array, filename: string): void {
  const normalized = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  if (activePdfCollector) {
    activePdfCollector.push({ filename: normalized, bytes });
    return;
  }
  const safeBytes = new Uint8Array(bytes.byteLength);
  safeBytes.set(bytes);
  const blob = new Blob([safeBytes.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = normalized;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 15000);
}

export function formatNowLabel(isEn: boolean): string {
  const now = new Date();
  return now.toLocaleDateString(isEn ? 'en-CA' : 'fr-CA', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function slugify(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// ============================================================================
// 1. EXPORT COMPARATIVE PLANETARY SHEET PDF
// ============================================================================
export function exportComparativeSheetPdf(options: {
  physicsA: PlanetaryPhysicsProfile;
  physicsB: PlanetaryPhysicsProfile;
  isEn: boolean;
  includeFullSolarSystemTable?: boolean;
}): string {
  const { physicsA, physicsB, isEn, includeFullSolarSystemTable = true } = options;
  const nameA = isEn ? physicsA.nameEn : physicsA.nameFr;
  const nameB = isEn ? physicsB.nameEn : physicsB.nameFr;

  const pdf = new ObservatoryPdfBuilder({
    title: isEn
      ? `Comparative Planetary Sheet: ${nameA} vs ${nameB}`
      : `Fiche Comparative Planétaire : ${nameA} vs ${nameB}`,
    category: isEn
      ? 'Astrophysics & Gravity Comparator'
      : 'Comparateur Astrophysique & Gravitation',
    generatedLabel: formatNowLabel(isEn),
    accentHex: '#0284c7',
  });

  // 1. Executive Telemetry Summary
  pdf.addSectionTitle(
    isEn ? '1. Executive Telemetry Summary' : '1. Synthèse Télémétrique Comparée',
    isEn
      ? `${nameA} (${physicsA.typeEn}) vs ${nameB} (${physicsB.typeEn})`
      : `${nameA} (${physicsA.typeFr}) face à ${nameB} (${physicsB.typeFr})`
  );

  pdf.addMetricGrid(
    [
      {
        label: `${nameA} · ${isEn ? 'Diameter' : 'Diamètre'}`,
        value: `${physicsA.diameterKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km`,
        accentHex: '#0284c7',
      },
      {
        label: `${nameA} · ${isEn ? 'Gravity' : 'Gravité'}`,
        value: `${physicsA.gravityMs2.toFixed(2)} m/s²`,
        unit: `(${physicsA.gravityEarthRatio.toFixed(2)} g)`,
        accentHex: '#0284c7',
      },
      {
        label: `${nameB} · ${isEn ? 'Diameter' : 'Diamètre'}`,
        value: `${physicsB.diameterKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km`,
        accentHex: '#ea580c',
      },
      {
        label: `${nameB} · ${isEn ? 'Gravity' : 'Gravité'}`,
        value: `${physicsB.gravityMs2.toFixed(2)} m/s²`,
        unit: `(${physicsB.gravityEarthRatio.toFixed(2)} g)`,
        accentHex: '#ea580c',
      },
    ],
    4
  );

  // 2. Normalized Multi-Metric Bar Chart
  pdf.addSectionTitle(
    isEn
      ? '2. Multi-Criterion Normalized Profile (% of Solar System Max)'
      : '2. Profil Comparatif Multi-Critères (% du Maximum Solaire)'
  );

  const chartSpecs = [
    {
      label: isEn ? 'Diameter' : 'Diamètre',
      getVal: (p: PlanetaryPhysicsProfile) => p.diameterKm,
      fmt: (p: PlanetaryPhysicsProfile) => `${p.diameterKm.toLocaleString('fr-FR')} km`,
    },
    {
      label: isEn ? 'Mass (Earth=1)' : 'Masse (Terre=1)',
      getVal: (p: PlanetaryPhysicsProfile) => p.massEarth,
      fmt: (p: PlanetaryPhysicsProfile) => `${p.massEarth} M(Terre)`,
    },
    {
      label: isEn ? 'Sun Distance' : 'Distance Soleil',
      getVal: (p: PlanetaryPhysicsProfile) => p.distanceAu || 0,
      fmt: (p: PlanetaryPhysicsProfile) => `${(p.distanceAu || 0).toFixed(2)} UA`,
    },
    {
      label: isEn ? 'Surface Gravity' : 'Gravité surface',
      getVal: (p: PlanetaryPhysicsProfile) => p.gravityMs2,
      fmt: (p: PlanetaryPhysicsProfile) => `${p.gravityMs2.toFixed(2)} m/s²`,
    },
    {
      label: isEn ? 'Escape Velocity' : 'Vit. libération',
      getVal: (p: PlanetaryPhysicsProfile) => p.escapeVelocityKms,
      fmt: (p: PlanetaryPhysicsProfile) => `${p.escapeVelocityKms.toFixed(2)} km/s`,
    },
    {
      label: isEn ? 'Orbital Year' : 'Année orbitale',
      getVal: (p: PlanetaryPhysicsProfile) => p.orbitalPeriodDays,
      fmt: (p: PlanetaryPhysicsProfile) => formatEarthDuration(p.orbitalPeriodDays, isEn),
    },
    {
      label: isEn ? 'Natural Moons' : 'Lunes connues',
      getVal: (p: PlanetaryPhysicsProfile) => p.moonsCount,
      fmt: (p: PlanetaryPhysicsProfile) => `${p.moonsCount}`,
    },
  ];

  pdf.addComparativeBarChart({
    labelA: nameA,
    labelB: nameB,
    colorAHex: '#0284c7',
    colorBHex: '#ea580c',
    bars: chartSpecs.map((spec) => {
      const sysMax = Math.max(...PLANET_ONLY_PHYSICS.map((p) => spec.getVal(p)), 1);
      return {
        metricLabel: spec.label,
        pctA: (spec.getVal(physicsA) / sysMax) * 100,
        pctB: (spec.getVal(physicsB) / sysMax) * 100,
        valALabel: spec.fmt(physicsA),
        valBLabel: spec.fmt(physicsB),
      };
    }),
  });

  // 3. Detailed Side-by-Side Technical Specifications Table
  pdf.addSectionTitle(
    isEn ? '3. Side-by-Side Physical & Orbital Specifications' : '3. Tableau Technique Côte à Côte'
  );

  const ratioStr = (a: number, b: number) => {
    if (b === 0 && a === 0) return '1,00x';
    if (b === 0) return '--';
    return `A = ${(a / b).toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 2 })}x B`;
  };

  pdf.addTable({
    headers: [
      isEn ? 'Parameter' : 'Paramètre',
      nameA,
      nameB,
      isEn ? 'Ratio / Delta' : 'Écart / Ratio',
    ],
    colWidths: [145, 130, 130, 110],
    colColors: [undefined, [0.02, 0.38, 0.65], [0.76, 0.3, 0.04], [0.05, 0.45, 0.55]],
    rows: [
      [
        isEn ? 'Classification' : 'Classification',
        isEn ? physicsA.typeEn : physicsA.typeFr,
        isEn ? physicsB.typeEn : physicsB.typeFr,
        physicsA.typeFr === physicsB.typeFr ? (isEn ? 'Same class' : 'Même classe') : (isEn ? 'Distinct' : 'Distincte'),
      ],
      [
        isEn ? 'Equatorial Diameter' : 'Diamètre équatorial',
        `${physicsA.diameterKm.toLocaleString('fr-FR')} km`,
        `${physicsB.diameterKm.toLocaleString('fr-FR')} km`,
        ratioStr(physicsA.diameterKm, physicsB.diameterKm),
      ],
      [
        isEn ? 'Mass' : 'Masse totale',
        `${physicsA.massKgLabel} (${physicsA.massEarth}x)`,
        `${physicsB.massKgLabel} (${physicsB.massEarth}x)`,
        ratioStr(physicsA.massEarth, physicsB.massEarth),
      ],
      [
        isEn ? 'Distance from Sun' : 'Distance au Soleil',
        `${(physicsA.distanceMillionKm || 0).toLocaleString('fr-FR')} M km (${(physicsA.distanceAu || 0).toFixed(2)} UA)`,
        `${(physicsB.distanceMillionKm || 0).toLocaleString('fr-FR')} M km (${(physicsB.distanceAu || 0).toFixed(2)} UA)`,
        ratioStr(physicsA.distanceAu || 0, physicsB.distanceAu || 0),
      ],
      [
        isEn ? 'Surface Gravity' : 'Gravité de surface',
        `${physicsA.gravityMs2.toFixed(2)} m/s² (${physicsA.gravityEarthRatio.toFixed(2)} g)`,
        `${physicsB.gravityMs2.toFixed(2)} m/s² (${physicsB.gravityEarthRatio.toFixed(2)} g)`,
        ratioStr(physicsA.gravityMs2, physicsB.gravityMs2),
      ],
      [
        isEn ? 'Weight of 100 kg Mass' : 'Poids pour 100 kg',
        `${Math.round(100 * physicsA.gravityEarthRatio)} kg-f`,
        `${Math.round(100 * physicsB.gravityEarthRatio)} kg-f`,
        `Delta ${Math.abs(Math.round(100 * (physicsA.gravityEarthRatio - physicsB.gravityEarthRatio)))} kg-f`,
      ],
      [
        isEn ? 'Escape Velocity' : 'Vitesse de libération',
        `${physicsA.escapeVelocityKms.toFixed(2)} km/s`,
        `${physicsB.escapeVelocityKms.toFixed(2)} km/s`,
        ratioStr(physicsA.escapeVelocityKms, physicsB.escapeVelocityKms),
      ],
      [
        isEn ? 'Orbital Period (Year)' : 'Période orbitale',
        formatEarthDuration(physicsA.orbitalPeriodDays, isEn),
        formatEarthDuration(physicsB.orbitalPeriodDays, isEn),
        ratioStr(physicsA.orbitalPeriodDays, physicsB.orbitalPeriodDays),
      ],
      [
        isEn ? 'Sidereal Rotation' : 'Rotation sidérale',
        formatRotationHours(physicsA.rotationPeriodHours, isEn),
        formatRotationHours(physicsB.rotationPeriodHours, isEn),
        (physicsA.rotationPeriodHours < 0) !== (physicsB.rotationPeriodHours < 0)
          ? isEn
            ? 'Opposite spin'
            : 'Sens opposé'
          : isEn
          ? 'Same spin'
          : 'Même sens',
      ],
      [
        isEn ? 'Mean Temperature' : 'Température moyenne',
        `${physicsA.avgTempC} °C`,
        `${physicsB.avgTempC} °C`,
        `Delta ${Math.abs(physicsA.avgTempC - physicsB.avgTempC)} °C`,
      ],
      [
        isEn ? 'Density & Tilt' : 'Densité & Inclinaison',
        `${physicsA.densityGcm3.toFixed(2)} g/cm³ · ${physicsA.axialTiltDeg}°`,
        `${physicsB.densityGcm3.toFixed(2)} g/cm³ · ${physicsB.axialTiltDeg}°`,
        `Delta ${(physicsA.densityGcm3 - physicsB.densityGcm3).toFixed(2)} g/cm³`,
      ],
      [
        isEn ? 'Atmosphere' : 'Atmosphère principale',
        isEn ? physicsA.atmosphereEn : physicsA.atmosphereFr,
        isEn ? physicsB.atmosphereEn : physicsB.atmosphereFr,
        `${physicsA.moonsCount} vs ${physicsB.moonsCount} ${isEn ? 'moons' : 'lunes'}`,
      ],
    ],
  });

  // 4. Atmospheric Composition Breakdown (if available)
  const atmoA = PLANET_ATMOSPHERIC_PROFILES[physicsA.id];
  const atmoB = PLANET_ATMOSPHERIC_PROFILES[physicsB.id];
  if (atmoA || atmoB) {
    pdf.addSectionTitle(
      isEn ? '4. Atmospheric Chemistry & Pressure' : '4. Composition Atmosphérique & Pression'
    );
    if (atmoA) {
      pdf.addParagraph(
        `${nameA} — ${isEn ? atmoA.regimeEn : atmoA.regimeFr} (${isEn ? 'Pressure' : 'Pression'}: ${atmoA.surfacePressureBar}). ${atmoA.gases.map((g) => `${g.formula} ${g.percent}%`).join(', ')}. ${isEn ? atmoA.greenhouseNoteEn : atmoA.greenhouseNoteFr}`
      );
    }
    if (atmoB) {
      pdf.addParagraph(
        `${nameB} — ${isEn ? atmoB.regimeEn : atmoB.regimeFr} (${isEn ? 'Pressure' : 'Pression'}: ${atmoB.surfacePressureBar}). ${atmoB.gases.map((g) => `${g.formula} ${g.percent}%`).join(', ')}. ${isEn ? atmoB.greenhouseNoteEn : atmoB.greenhouseNoteFr}`
      );
    }
  }

  // 5. Optional Complete 8-Planet Reference Appendix
  if (includeFullSolarSystemTable) {
    pdf.addSectionTitle(
      isEn ? '5. Solar System Reference Matrix (8 Planets)' : '5. Tableau de Référence Complet (8 Planètes)'
    );
    pdf.addTable({
      headers: [
        isEn ? 'Planet' : 'Planète',
        isEn ? 'Diameter' : 'Diamètre',
        isEn ? 'Gravity' : 'Gravité',
        isEn ? 'Sun (UA)' : 'Dist. (UA)',
        isEn ? 'Temp.' : 'Temp.',
        isEn ? 'Moons' : 'Lunes',
      ],
      colWidths: [95, 95, 85, 75, 80, 85],
      rows: PLANET_ONLY_PHYSICS.map((p) => [
        isEn ? p.nameEn : p.nameFr,
        `${p.diameterKm.toLocaleString('fr-FR')} km`,
        `${p.gravityMs2.toFixed(2)} m/s²`,
        `${(p.distanceAu || 0).toFixed(2)} UA`,
        `${p.avgTempC} °C`,
        `${p.moonsCount}`,
      ]),
    });
  }

  const filename = `astro-ma-comparaison-${slugify(nameA)}-vs-${slugify(nameB)}.pdf`;
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

// ============================================================================
// 2. EXPORT SPACE RESEARCH REPORT PDF (Single Dossier or Consolidated Report)
// ============================================================================
export function exportSingleResearchDossierPdf(options: {
  entry: SpaceResearchEntry;
  isEn: boolean;
  observerNote?: string;
}): string {
  const { entry, isEn, observerNote } = options;
  const pdf = new ObservatoryPdfBuilder({
    title: entry.name,
    category: isEn
      ? `Observatory Research Report · ${entry.agency}`
      : `Rapport de Recherche Spatiale · ${entry.agency}`,
    generatedLabel: formatNowLabel(isEn),
    accentHex: entry.accentColor,
  });

  pdf.addSectionTitle(
    isEn ? '1. Mission Identity & Telemetry Parameters' : '1. Identité de la Mission & Paramètres Télémétriques',
    `${entry.agency} · ${entry.year} · ${entry.targetOrOrbit} · ${entry.status}`
  );

  pdf.addParagraph(entry.summary, 9.8);

  if (observerNote && observerNote.trim()) {
    pdf.addParagraph(
      `${isEn ? 'Observatory Note: ' : 'Note de l’observateur : '}${observerNote.trim()}`,
      9,
      [0.04, 0.38, 0.56]
    );
  }

  pdf.addMetricGrid(
    entry.specs.map((s) => ({
      label: s.label,
      value: s.value,
      unit: s.unit,
      accentHex: entry.accentColor,
    })),
    Math.min(4, Math.max(2, entry.specs.length))
  );

  pdf.addSectionTitle(
    isEn ? '2. Scientific Objectives & Key Discoveries' : '2. Objectifs Scientifiques & Découvertes Clés'
  );

  pdf.addBulletList(
    isEn ? 'Primary Scientific Objectives' : 'Objectifs Scientifiques Principaux',
    entry.scientificObjectives,
    '#0284c7'
  );

  pdf.addBulletList(
    isEn ? 'Key Discoveries & Milestones' : 'Découvertes & Avancées Majeures',
    entry.keyDiscoveries,
    '#10b981'
  );

  pdf.addSectionTitle(isEn ? '3. Official Reference Source' : '3. Source Scientifique Officielle');
  pdf.addParagraph(`${entry.agency} — ${entry.officialUrl}`, 8.8, [0.25, 0.35, 0.48]);

  const filename = `astro-ma-rapport-${slugify(entry.name)}.pdf`;
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

export function exportObservatoryResearchReportPdf(options: {
  entries: SpaceResearchEntry[];
  reportTitle: string;
  scopeLabel: string;
  observerName?: string;
  notes?: string;
  includeExoplanets?: boolean;
  isEn: boolean;
}): string {
  const {
    entries,
    reportTitle,
    scopeLabel,
    observerName,
    notes,
    includeExoplanets = false,
    isEn,
  } = options;

  const pdf = new ObservatoryPdfBuilder({
    title: reportTitle,
    category: isEn
      ? 'Astro-Ma Observatory · Research Synthesis Report'
      : 'Observatoire Astro-Ma · Rapport de Recherche Spatiale',
    generatedLabel: formatNowLabel(isEn),
    accentHex: '#0891b2',
  });

  // Report Overview KPI
  const activeCount = entries.filter((e) => e.status === 'Actif').length;
  const historicalCount = entries.filter((e) => e.status === 'Historique').length;
  const devCount = entries.filter((e) => e.status === 'En développement').length;

  pdf.addSectionTitle(
    isEn ? '1. Observatory Synthesis & Report Scope' : '1. Synthèse de l’Observatoire & Périmètre du Rapport',
    scopeLabel
  );

  pdf.addMetricGrid(
    [
      {
        label: isEn ? 'Included Dossiers' : 'Dossiers inclus',
        value: String(entries.length),
        accentHex: '#0891b2',
      },
      {
        label: isEn ? 'Active Missions' : 'Missions actives',
        value: String(activeCount),
        accentHex: '#10b981',
      },
      {
        label: isEn ? 'Historic Missions' : 'Historiques',
        value: String(historicalCount),
        accentHex: '#64748b',
      },
      {
        label: isEn ? 'In Development' : 'En développement',
        value: String(devCount),
        accentHex: '#f59e0b',
      },
    ],
    4
  );

  if (observerName?.trim() || notes?.trim()) {
    pdf.addParagraph(
      [
        observerName?.trim() ? `${isEn ? 'Prepared by' : 'Rédigé par'} : ${observerName.trim()}.` : '',
        notes?.trim() ? notes.trim() : '',
      ]
        .filter(Boolean)
        .join(' '),
      9.2,
      [0.12, 0.25, 0.38]
    );
  }

  // Master Inventory Table
  if (entries.length > 0) {
    pdf.addTable({
      headers: [
        isEn ? 'Program / Instrument' : 'Programme / Instrument',
        isEn ? 'Agency' : 'Agence',
        isEn ? 'Year' : 'Année',
        isEn ? 'Status' : 'Statut',
        isEn ? 'Target / Orbit' : 'Cible / Orbite',
      ],
      colWidths: [145, 95, 50, 80, 145],
      rows: entries.map((e) => [
        e.name,
        e.agency,
        e.year,
        e.status,
        e.targetOrOrbit,
      ]),
    });
  }

  // Detailed Dossier Sheets
  pdf.addSectionTitle(
    isEn ? '2. Detailed Technical & Scientific Dossiers' : '2. Fiches Détaillées de Recherche Spatiale'
  );

  entries.forEach((entry, index) => {
    pdf.ensureSpace(120);
    pdf.addSectionTitle(
      `2.${index + 1}. ${entry.name}`,
      `${entry.agency} · ${entry.year} · ${entry.status} · ${entry.targetOrOrbit}`
    );
    pdf.addParagraph(entry.summary, 9);
    pdf.addMetricGrid(
      entry.specs.map((s) => ({
        label: s.label,
        value: s.value,
        unit: s.unit,
        accentHex: entry.accentColor,
      })),
      Math.min(4, Math.max(2, entry.specs.length))
    );
    pdf.addBulletList(
      isEn ? 'Scientific Objectives' : 'Objectifs Scientifiques',
      entry.scientificObjectives,
      '#0284c7'
    );
    pdf.addBulletList(
      isEn ? 'Key Discoveries' : 'Découvertes Clés',
      entry.keyDiscoveries,
      '#10b981'
    );
  });

  // Optional Exoplanet Discovery Hub Appendix
  if (includeExoplanets && EXOPLANETS_CATALOG.length > 0) {
    pdf.addSectionTitle(
      isEn
        ? '3. Exoplanet Discovery Hub Appendix'
        : '3. Annexe — Catalogue des Exoplanètes Confirmées',
      isEn
        ? 'Habitability Index (ESI), Orbital Period & Host Star Telemetry'
        : 'Indice de Similarité Terrestre (ESI), période orbitale et étoile hôte'
    );
    pdf.addTable({
      headers: [
        isEn ? 'Exoplanet' : 'Exoplanète',
        isEn ? 'Dist. (ly)' : 'Dist. (al)',
        'ESI',
        isEn ? 'Period (d)' : 'Période (j)',
        isEn ? 'Eq. Temp.' : 'Temp. Éq.',
      ],
      colWidths: [145, 85, 70, 95, 120],
      rows: EXOPLANETS_CATALOG.map((exo) => [
        `${exo.name} (${exo.constellationFr || exo.hostStarName})`,
        `${exo.distanceLy} ${isEn ? 'ly' : 'al'}`,
        `${Math.round(exo.esiIndex * 100)}%`,
        `${exo.orbitalPeriodDays} ${isEn ? 'd' : 'j'}`,
        `${exo.equilibriumTempC} °C`,
      ]),
    });
  }

  const filename = `astro-ma-rapport-recherche-${slugify(reportTitle || 'observatoire')}.pdf`;
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

// ============================================================================
// 3. EXPORT CSA PLANETARY SHEET PDF (Also works offline from IndexedDB!)
// ============================================================================
export function exportCsaPlanetSheetPdf(options: {
  planet: PlanetData;
  milestones: CsaMissionMilestone[];
  isEn: boolean;
  fromOfflineCache?: boolean;
  nasaImage?: PdfEmbeddedImage | null;
  nasaCaption?: string;
}): string {
  const {
    planet,
    milestones,
    isEn,
    fromOfflineCache = false,
    nasaImage = null,
    nasaCaption,
  } = options;
  const name = isEn ? planet.name : planet.frenchName;
  const atmo = PLANET_ATMOSPHERIC_PROFILES[planet.id];

  const pdf = new ObservatoryPdfBuilder({
    title: isEn ? `CSA Planetary Dossier: ${name}` : `Fiche Planétaire ASC : ${name}`,
    category: fromOfflineCache
      ? isEn
        ? 'Canadian Space Agency · Offline IndexedDB Sheet'
        : 'Agence spatiale canadienne · Fiche Hors-Ligne (IndexedDB)'
      : isEn
      ? 'Canadian Space Agency · Planetary Dossier'
      : 'Agence spatiale canadienne · Fiche Planétaire',
    generatedLabel: formatNowLabel(isEn),
    accentHex: '#dc2626',
  });

  if (nasaImage) {
    pdf.addImage(nasaImage, {
      maxHeight: 220,
      maxWidth: 420,
      align: 'center',
      caption: nasaCaption || `Image officielle NASA — ${name}`,
    });
  }

  pdf.addSectionTitle(
    isEn ? '1. Planetary Identity & CSA Overview' : '1. Identité Planétaire & Synthèse ASC',
    `${planet.type.toUpperCase()} · ${isEn ? planet.distanceFromEarthStrEn || planet.distanceFromEarthStr : planet.distanceFromEarthStr}`
  );

  pdf.addParagraph(
    isEn ? planet.surfaceFeaturesEn || planet.surfaceFeatures : planet.surfaceFeatures,
    9.5
  );

  pdf.addMetricGrid(
    [
      {
        label: isEn ? 'Orbital Year' : 'Révolution',
        value: isEn ? planet.yearDurationEn || planet.yearDuration : planet.yearDuration,
        accentHex: '#dc2626',
      },
      {
        label: isEn ? 'Rotation Day' : 'Rotation',
        value: isEn ? planet.dayDurationEn || planet.dayDuration : planet.dayDuration,
        accentHex: '#dc2626',
      },
      {
        label: isEn ? 'Mean Temp.' : 'Temp. moyenne',
        value: planet.avgTemp,
        accentHex: '#dc2626',
      },
      {
        label: isEn ? 'Natural Moons' : 'Lunes',
        value: String(planet.moonsCount),
        accentHex: '#dc2626',
      },
    ],
    4
  );

  if (atmo) {
    pdf.addSectionTitle(
      isEn ? '2. Atmospheric Composition' : '2. Composition Atmosphérique'
    );
    pdf.addParagraph(
      `${isEn ? atmo.regimeEn : atmo.regimeFr} — ${isEn ? 'Surface pressure' : 'Pression'} : ${atmo.surfacePressureBar}. ${atmo.gases.map((g) => `${g.formula} (${g.percent}%)`).join(', ')}. ${isEn ? atmo.greenhouseNoteEn : atmo.greenhouseNoteFr}`
    );
  }

  pdf.addSectionTitle(isEn ? '3. Key Scientific Highlights' : '3. Faits Scientifiques Marquants');
  pdf.addBulletList(
    isEn ? 'Observed Properties' : 'Points Clés Observés',
    isEn && planet.highlightsEn ? planet.highlightsEn : planet.highlights,
    '#dc2626'
  );

  if (milestones.length > 0) {
    pdf.addSectionTitle(
      isEn ? '4. Canadian Space Agency Milestones' : '4. Jalons des Missions de l’ASC'
    );
    pdf.addTable({
      headers: [
        isEn ? 'Year' : 'Année',
        isEn ? 'Mission / Program' : 'Mission / Programme',
        isEn ? 'Instrument' : 'Instrument canadien',
      ],
      colWidths: [65, 215, 235],
      rows: milestones.map((m) => [
        m.year,
        isEn ? m.titleEn : m.titleFr,
        isEn ? m.instrumentEn : m.instrumentFr,
      ]),
    });
  }

  const filename = `astro-ma-asc-fiche-${slugify(name)}.pdf`;
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

// ============================================================================
// 4. EXPORT ANY COSMOS BODY SHEET PDF (Dwarf Planets, Moons, Stars, Comets, Galaxies)
// ============================================================================
export function exportCosmosBodySheetPdf(options: {
  entry: CosmosInfographicEntry;
  isEn: boolean;
  milestones?: CsaMissionMilestone[];
  fromOfflineCache?: boolean;
  nasaImage?: PdfEmbeddedImage | null;
  nasaCaption?: string;
}): string {
  const {
    entry,
    isEn,
    milestones = [],
    fromOfflineCache = false,
    nasaImage = null,
    nasaCaption,
  } = options;
  const name = isEn ? entry.nameEn : entry.name;
  const classification = isEn ? entry.classificationEn : entry.classification;

  const pdf = new ObservatoryPdfBuilder({
    title: isEn ? `Celestial Body Dossier: ${name}` : `Fiche Astre Observatoire : ${name}`,
    category: fromOfflineCache
      ? isEn
        ? `${classification} · Offline Cache`
        : `${classification} · Cache Hors-Ligne`
      : classification,
    generatedLabel: formatNowLabel(isEn),
    accentHex: entry.accentColor || '#dc2626',
  });

  if (nasaImage) {
    pdf.addImage(nasaImage, {
      maxHeight: 225,
      maxWidth: 430,
      align: 'center',
      caption: nasaCaption || `Image officielle NASA — ${name}`,
    });
  }

  pdf.addSectionTitle(
    isEn ? '1. Celestial Identity & Overview' : '1. Identité Céleste & Présentation',
    `${classification} · ${isEn ? entry.distanceLabelEn : entry.distanceLabel}`
  );
  pdf.addParagraph(isEn ? entry.descriptionEn : entry.description, 9.5);

  pdf.addMetricGrid(
    entry.metrics.map((m) => ({
      label: isEn ? m.labelEn : m.label,
      value: isEn && m.valueEn ? m.valueEn : m.value,
      accentHex: entry.accentColor || '#dc2626',
    })),
    Math.min(3, Math.max(2, entry.metrics.length))
  );

  pdf.addSectionTitle(
    isEn ? '2. Key Scientific Highlights' : '2. Points Scientifiques Marquants'
  );
  pdf.addBulletList(
    isEn ? 'Observed Properties' : 'Faits & Caractéristiques Clés',
    isEn ? entry.highlightsEn : entry.highlights,
    entry.accentColor || '#dc2626'
  );

  if (milestones.length > 0) {
    pdf.addSectionTitle(
      isEn ? '3. Related CSA Space Milestones' : '3. Jalons de l’Agence spatiale canadienne'
    );
    pdf.addTable({
      headers: [
        isEn ? 'Year' : 'Année',
        isEn ? 'Mission / Program' : 'Mission / Programme',
        isEn ? 'Instrument' : 'Instrument',
      ],
      colWidths: [65, 215, 235],
      rows: milestones.map((m) => [
        m.year,
        isEn ? m.titleEn : m.titleFr,
        isEn ? m.instrumentEn : m.instrumentFr,
      ]),
    });
  }

  pdf.addSectionTitle(isEn ? '4. Official Reference Source' : '4. Source Officielle');
  pdf.addParagraph(`${entry.officialSourceName} — ${entry.officialUrl}`, 8.8, [0.25, 0.35, 0.48]);

  const filename = `astro-ma-fiche-${slugify(name)}.pdf`;
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

// ============================================================================
// 5. EXPORT GREEK MYTHOLOGY & ASTRONOMY PDF
// ============================================================================
export function exportGreekMythologyPdf(options: {
  entries: GreekMythologyEntry[];
  title: string;
  isEn: boolean;
  subtitle?: string;
}): string {
  const { entries, title, isEn, subtitle } = options;
  const pdf = new ObservatoryPdfBuilder({
    title,
    category:
      subtitle ||
      (isEn
        ? 'Observatory Heritage · Greek Mythology & Astronomy'
        : 'Patrimoine Astronomique · Mythologie Grecque'),
    generatedLabel: formatNowLabel(isEn),
    accentHex: '#d97706',
  });

  pdf.addSectionTitle(
    isEn ? 'Introduction — The Greek Sky Heritage' : 'Introduction — L’Héritage Grec du Ciel'
  );
  pdf.addParagraph(
    isEn
      ? 'Ancient Greek astronomers called the planets "planētēs" (wanderers) and projected heroes, gods, beasts, and sacred legends across the constellations, moons, and phenomena of the night sky.'
      : 'Les astronomes de la Grèce antique nommaient les planètes « planētēs » (astres errants) et ont peuplé les constellations, les lunes, le zodiaque et même le vocabulaire scientifique moderne de leurs dieux, héros et légendes.',
    9.5
  );

  if (entries.length > 1) {
    pdf.addTable({
      headers: [
        isEn ? 'Element' : 'Élément',
        isEn ? 'Greek Origin' : 'Origine grecque',
        isEn ? 'Folder' : 'Dossier',
        isEn ? 'Role / Legend' : 'Rôle mythologique',
      ],
      colWidths: [105, 115, 105, 190],
      rows: entries.map((e) => {
        const folderMeta = MYTHOLOGY_FOLDERS.find((f) => f.id === e.folder);
        return [
          isEn ? e.celestialNameEn : e.celestialNameFr,
          isEn ? e.greekNameEn : e.greekNameFr,
          folderMeta ? (isEn ? folderMeta.titleEn : folderMeta.titleFr) : e.folder,
          isEn ? e.titleRoleEn : e.titleRoleFr,
        ];
      }),
    });
  }

  entries.forEach((e, idx) => {
    const folderMeta = MYTHOLOGY_FOLDERS.find((f) => f.id === e.folder);
    const entourageTitle = folderMeta
      ? isEn
        ? folderMeta.entourageLabelEn
        : folderMeta.entourageLabelFr
      : isEn
      ? 'Associated Stars & Entourage'
      : 'Éléments & Entourage Associés';
    pdf.ensureSpace(140);
    pdf.addSectionTitle(
      `${idx + 1}. ${isEn ? e.celestialNameEn : e.celestialNameFr} — ${isEn ? e.greekNameEn : e.greekNameFr} (${isEn ? e.romanNameEn : e.romanNameFr})`,
      `${folderMeta ? (isEn ? folderMeta.titleEn : folderMeta.titleFr) : ''} · ${e.orderLabel} · ${isEn ? e.titleRoleEn : e.titleRoleFr}`
    );
    pdf.addParagraph(isEn ? e.mythStoryEn : e.mythStoryFr, 9.2);
    pdf.addParagraph(
      `${isEn ? 'Why this name: ' : 'Pourquoi ce nom : '}${isEn ? e.whyThisNameEn : e.whyThisNameFr}`,
      9,
      [0.35, 0.25, 0.06]
    );
    pdf.addParagraph(
      `${isEn ? 'Astronomical reality: ' : 'Réalité astronomique : '}${isEn ? e.astronomyFactEn : e.astronomyFactFr}`,
      9,
      [0.04, 0.35, 0.5]
    );
    pdf.addBulletList(
      entourageTitle,
      isEn ? e.associatedMoonsEn : e.associatedMoonsFr,
      folderMeta?.accentHex || '#d97706'
    );
    pdf.addParagraph(
      `${isEn ? 'Did you know? ' : 'Le saviez-vous ? '}${isEn ? e.funFactEn : e.funFactFr}`,
      8.8,
      [0.05, 0.42, 0.3]
    );
  });

  const filename = `astro-ma-mythologie-grecque-${slugify(title)}.pdf`;
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

// ============================================================================
// 6. EXPORT ASTRONAUT CAREER SECTION PDF (Single Pioneer or Everything Narrated)
// ============================================================================
export interface AstronautStageSummary {
  step: string;
  title: string;
  badge: string;
  desc: string;
  details: string[];
}

export function exportSingleAstronautPdf(options: {
  astro: FamousAstronautInfographic;
  isEn: boolean;
  portraitImage?: PdfEmbeddedImage | null;
}): string {
  const { astro, isEn, portraitImage = null } = options;
  const pdf = new ObservatoryPdfBuilder({
    title: `${astro.name} — ${isEn ? astro.titleEn : astro.titleFr}`,
    category: isEn
      ? `Astronaut Career · ${astro.agencyBadge}`
      : `Métier d’Astronaute · ${astro.agencyBadge}`,
    generatedLabel: formatNowLabel(isEn),
    accentHex: astro.accentColor || '#eab308',
  });

  if (portraitImage) {
    pdf.addImage(portraitImage, {
      maxHeight: 220,
      maxWidth: 220,
      align: 'center',
      caption: `${astro.name} (${astro.agencyBadge} · ${astro.era})`,
    });
  }

  pdf.addSectionTitle(
    isEn ? '1. Mission Biography & Record' : '1. Parcours & Record Historique',
    `${isEn ? astro.roleLabelEn : astro.roleLabelFr} · ${isEn ? astro.nationalityEn : astro.nationalityFr} · ${astro.missionPrimary}`
  );
  pdf.addParagraph(isEn ? astro.summaryEn : astro.summaryFr, 9.5);
  pdf.addParagraph(
    `${isEn ? 'Historic Record: ' : 'Record historique : '}${isEn ? astro.recordEn : astro.recordFr}`,
    9.2,
    [0.55, 0.34, 0.02]
  );

  pdf.addMetricGrid(
    astro.infographicStats.map((st) => ({
      label: isEn ? st.labelEn : st.labelFr,
      value: isEn ? st.valueEn : st.valueFr,
      accentHex: astro.accentColor || '#eab308',
    })),
    Math.min(4, Math.max(2, astro.infographicStats.length))
  );

  pdf.addSectionTitle(
    isEn ? '2. Spacecraft & Equipment' : '2. Vaisseau & Équipement de Vol'
  );
  pdf.addParagraph(isEn ? astro.equipmentEn : astro.equipmentFr, 9.2);

  pdf.addSectionTitle(
    isEn ? '3. Chronology & Career Milestones' : '3. Chronologie & Faits Marquants'
  );
  pdf.addBulletList(
    isEn ? 'Key Dates' : 'Dates Clés',
    (isEn ? astro.milestonesEn : astro.milestonesFr).map((m) => `${m.date} — ${m.event}`),
    astro.accentColor || '#eab308'
  );

  pdf.addSectionTitle(isEn ? '4. Famous Quote' : '4. Citation Célèbre');
  pdf.addParagraph(`« ${isEn ? astro.quoteEn : astro.quoteFr} »`, 9.5, [0.22, 0.25, 0.35]);

  const filename = `astro-ma-astronaute-${slugify(astro.name)}.pdf`;
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

export function exportAstronautCompletePdf(options: {
  heroTitle: string;
  heroIntro: string;
  stages: AstronautStageSummary[];
  personalities: FamousAstronautInfographic[];
  isEn: boolean;
}): string {
  const { heroTitle, heroIntro, stages, personalities, isEn } = options;
  const pdf = new ObservatoryPdfBuilder({
    title: isEn
      ? `Complete Guide: ${heroTitle}`
      : `Dossier Complet : ${heroTitle}`,
    category: isEn
      ? 'Observatory · Human Spaceflight & Astronaut Career'
      : 'Observatoire Astro-Ma · Métier d’Astronaute',
    generatedLabel: formatNowLabel(isEn),
    accentHex: '#d97706',
  });

  pdf.addSectionTitle(
    isEn ? '1. Overview — Becoming an Astronaut' : '1. Introduction — Devenir Astronaute'
  );
  pdf.addParagraph(heroIntro, 9.5);

  pdf.addSectionTitle(
    isEn
      ? '2. The 4 Stages: Selection, Training, ISS & Future Missions'
      : '2. Les 4 Grandes Étapes : Sélection, Entraînement, ISS & Futur'
  );
  stages.forEach((stage) => {
    pdf.ensureSpace(90);
    pdf.addBulletList(
      `Étape ${stage.step} — ${stage.title} (${stage.badge})`,
      [stage.desc, ...stage.details],
      '#d97706'
    );
  });

  pdf.addSectionTitle(
    isEn
      ? '3. Radiation Protection & Space Medicine'
      : '3. Protection contre les Radiations & Santé Spatiale'
  );
  pdf.addParagraph(
    isEn
      ? 'Outside Earth’s magnetosphere and ozone layer, astronauts face solar ultraviolet (UV) radiation, solar particle events (SPE), and galactic cosmic rays (GCR). Protection relies on spacecraft shielding (hydrogen-rich polyethylene and water walls), storm shelters during solar flares, UV-filtered gold visors during EVAs, real-time dosimetry, and continuous NOAA/NASA DONKI space-weather monitoring.'
      : 'Hors du bouclier magnétique et de la couche d’ozone terrestres, les astronautes sont exposés aux rayons ultraviolets (UV), aux éruptions de particules solaires (SPE) et aux rayons cosmiques galactiques (GCR). La protection repose sur les blindages (polyéthylène riche en hydrogène, réservoirs d’eau), des abris anti-tempêtes solaires, les visières dorées anti-UV en sortie extravéhiculaire, des dosimètres personnels et le suivi temps réel NOAA/NASA DONKI.',
    9.2
  );

  pdf.addSectionTitle(
    isEn
      ? '4. Iconic Astronauts & Ground Control Pioneers'
      : '4. Pionniers de l’Espace & Équipes au Sol'
  );
  personalities.forEach((p, idx) => {
    pdf.ensureSpace(125);
    pdf.addSectionTitle(
      `4.${idx + 1}. ${p.name} (${p.agencyBadge} · ${p.era})`,
      `${isEn ? p.roleLabelEn : p.roleLabelFr} · ${p.missionPrimary} · ${isEn ? p.titleEn : p.titleFr}`
    );
    pdf.addParagraph(isEn ? p.summaryEn : p.summaryFr, 9);
    pdf.addMetricGrid(
      p.infographicStats.map((st) => ({
        label: isEn ? st.labelEn : st.labelFr,
        value: isEn ? st.valueEn : st.valueFr,
        accentHex: p.accentColor || '#d97706',
      })),
      Math.min(4, Math.max(2, p.infographicStats.length))
    );
    pdf.addBulletList(
      isEn ? 'Chronology & Milestones' : 'Chronologie & Faits Marquants',
      (isEn ? p.milestonesEn : p.milestonesFr).map((m) => `${m.date} — ${m.event}`),
      p.accentColor || '#d97706'
    );
    pdf.addParagraph(
      `${isEn ? 'Equipment: ' : 'Équipement : '}${isEn ? p.equipmentEn : p.equipmentFr} | ${isEn ? 'Record: ' : 'Record : '}${isEn ? p.recordEn : p.recordFr}`,
      8.6,
      [0.3, 0.35, 0.45]
    );
    pdf.addParagraph(`« ${isEn ? p.quoteEn : p.quoteFr} »`, 8.8, [0.42, 0.28, 0.04]);
  });

  const filename = isEn
    ? 'astro-ma-astronaut-career-complete.pdf'
    : 'astro-ma-metier-astronaute-complet.pdf';
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

// ============================================================================
// 7. EXPORT PLANETARY INTERNAL STRUCTURE PDF (Single Body or All 10 Bodies)
// ============================================================================
export interface StructureLayerPdfInput {
  name: string;
  depthKm: string;
  thicknessKm: number;
  temperature: string;
  composition: string;
  description: string;
}

export interface StructureBodyPdfInput {
  id: string;
  name: string;
  category: string;
  radiusKm: number;
  massEarth: string;
  centerTemp: string;
  centerPressure: string;
  magneticField: string;
  keyFeature: string;
  layers: StructureLayerPdfInput[];
}

export function appendGeophysicsIntro(pdf: ObservatoryPdfBuilder, isEn: boolean): void {
  pdf.addSectionTitle(
    isEn
      ? 'Introduction — Geophysics & Planetary Differentiation'
      : 'Introduction — Géophysique & Différenciation Planétaire'
  );
  pdf.addParagraph(
    isEn
      ? '4.5 billion years ago, accretion and proto-planetary collisions melted the young worlds of the Solar System. Under gravity, dense metals (iron, nickel, cobalt) sank to form hot cores while lighter silicates rose to crystallize into mantles and crusts — a process called planetary differentiation.'
      : 'Il y a 4,5 milliards d’années, l’accrétion de poussières et de protoplanètes a engendré une fusion thermique quasi-totale. Sous l’effet de la gravité, les métaux denses (fer, nickel, cobalt) ont sombré au centre pour former des noyaux incandescents, tandis que les silicates plus légers ont flotté pour cristalliser en manteaux et croûtes superficielles : c’est la différenciation planétaire.',
    9.2
  );
  pdf.addBulletList(
    isEn ? 'Three Major Structural Families' : 'Trois Grandes Familles Structurales',
    isEn
      ? [
          'Terrestrial Worlds: Iron-nickel metallic core (often generating a magnetic dynamo), silicate mantle with slow convection, and thin rocky crust.',
          'Gas Giants: Compressed rock-metal core surrounded by liquid metallic hydrogen (superconducting dynamo) and a thick H2/He atmosphere.',
          'Ice Giants & Dwarf Planets: Supercritical fluid mantles of water, ammonia, and methane (potential diamond rain), plus subsurface oceans under icy crusts.',
        ]
      : [
          'Mondes Telluriques : noyau métallique fer-nickel (souvent générateur d’un champ magnétique), manteau silicaté convectif et fine croûte rocheuse.',
          'Géantes Gazeuses : cœur roches/métaux comprimé, immense manteau d’hydrogène métallique liquide supraconducteur et épaisse atmosphère H2/He.',
          'Géantes de Glaces & Naines : manteaux fluides supercritiques d’eau, ammoniac et méthane (pluies de diamants possibles) et océans subglaciaires.',
        ],
    '#9333ea'
  );
  pdf.addParagraph(
    isEn
      ? 'Key geophysical probes: InSight (SEIS seismometer on Mars), Apollo 11–16 (lunar seismic network), Juno (Jupiter gravimetry), Cassini (Saturn magnetometry), New Horizons (Pluto geology).'
      : 'Missions & sondages clés : InSight (sismomètre SEIS sur Mars), Apollo 11-16 (réseau sismique lunaire), Juno (gravimétrie jovienne), Cassini (magnétométrie saturnienne), New Horizons (survol géologique de Pluton).',
    8.6,
    [0.32, 0.24, 0.48]
  );
}

export function exportBodyStructurePdf(options: {
  body: StructureBodyPdfInput;
  isEn: boolean;
}): string {
  const { body, isEn } = options;
  const pdf = new ObservatoryPdfBuilder({
    title: isEn
      ? `Internal Structure: ${body.name}`
      : `Structure Interne : ${body.name}`,
    category: isEn
      ? `3D Cutaway & Geophysics · ${body.category}`
      : `Écorché 3D & Géophysique · ${body.category}`,
    generatedLabel: formatNowLabel(isEn),
    accentHex: '#9333ea',
  });

  appendGeophysicsIntro(pdf, isEn);

  pdf.addSectionTitle(
    isEn ? `Geophysical Profile — ${body.name}` : `Profil Géophysique — ${body.name}`,
    body.category
  );
  pdf.addMetricGrid(
    [
      {
        label: isEn ? 'Mean Radius' : 'Rayon moyen',
        value: `${body.radiusKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km`,
        accentHex: '#9333ea',
      },
      {
        label: isEn ? 'Mass' : 'Masse',
        value: body.massEarth,
        accentHex: '#9333ea',
      },
      {
        label: isEn ? 'Core Temperature' : 'Temp. centrale',
        value: body.centerTemp,
        accentHex: '#9333ea',
      },
      {
        label: isEn ? 'Core Pressure' : 'Pression centrale',
        value: body.centerPressure,
        accentHex: '#9333ea',
      },
    ],
    4
  );
  pdf.addParagraph(
    `${isEn ? 'Magnetic Field: ' : 'Champ magnétique : '}${body.magneticField}. ${isEn ? 'Key Feature: ' : 'Particularité clé : '}${body.keyFeature}`,
    9.2
  );

  pdf.addSectionTitle(
    isEn
      ? `Internal Layers Breakdown (${body.layers.length} layers)`
      : `Détail des Couches Internes (${body.layers.length} couches)`
  );
  pdf.addTable({
    headers: [
      isEn ? 'Layer' : 'Couche',
      isEn ? 'Depth & Thick.' : 'Profondeur',
      isEn ? 'Temp.' : 'Temp.',
      isEn ? 'Composition & Role' : 'Composition & Rôle',
    ],
    colWidths: [105, 95, 75, 240],
    rows: body.layers.map((l) => [
      l.name,
      `${l.depthKm} (~${l.thicknessKm.toLocaleString('fr-FR')} km)`,
      l.temperature,
      `${l.composition}. ${l.description}`,
    ]),
  });

  const filename = `astro-ma-structure-${slugify(body.name)}.pdf`;
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}

export function exportAllStructuresPdf(options: {
  bodies: StructureBodyPdfInput[];
  isEn: boolean;
}): string {
  const { bodies, isEn } = options;
  const pdf = new ObservatoryPdfBuilder({
    title: isEn
      ? 'Complete Internal Structures Dossier (10 Worlds)'
      : 'Dossier Complet des Structures Planétaires (10 Astres)',
    category: isEn
      ? 'Observatory Astro-Ma · Planetary Geophysics'
      : 'Observatoire Astro-Ma · Géophysique Planétaire',
    generatedLabel: formatNowLabel(isEn),
    accentHex: '#9333ea',
  });

  appendGeophysicsIntro(pdf, isEn);

  pdf.addSectionTitle(
    isEn ? 'Summary Matrix (10 Celestial Bodies)' : 'Tableau Comparatif Global (10 Astres)'
  );
  pdf.addTable({
    headers: [
      isEn ? 'World' : 'Astre',
      isEn ? 'Category' : 'Catégorie',
      isEn ? 'Radius' : 'Rayon',
      isEn ? 'Core Temp.' : 'Temp. cœur',
      isEn ? 'Layers' : 'Couches',
    ],
    colWidths: [95, 115, 85, 130, 90],
    rows: bodies.map((b) => [
      b.name,
      b.category,
      `${b.radiusKm.toLocaleString('fr-FR')} km`,
      b.centerTemp,
      String(b.layers.length),
    ]),
  });

  bodies.forEach((body, idx) => {
    pdf.ensureSpace(150);
    pdf.addSectionTitle(
      `${idx + 1}. ${body.name} (${body.category})`,
      `${isEn ? 'Radius' : 'Rayon'} ${body.radiusKm.toLocaleString('fr-FR')} km · ${body.massEarth} · ${body.centerPressure}`
    );
    pdf.addParagraph(
      `${body.keyFeature} ${isEn ? 'Magnetic field: ' : 'Champ magnétique : '}${body.magneticField}.`,
      9
    );
    pdf.addTable({
      headers: [
        isEn ? 'Layer' : 'Couche',
        isEn ? 'Depth' : 'Profondeur',
        isEn ? 'Temp.' : 'Temp.',
        isEn ? 'Composition & Role' : 'Composition & Rôle',
      ],
      colWidths: [105, 95, 75, 240],
      rows: body.layers.map((l) => [
        l.name,
        l.depthKm,
        l.temperature,
        `${l.composition}. ${l.description}`,
      ]),
    });
  });

  const filename = isEn
    ? 'astro-ma-structures-complete-10-worlds.pdf'
    : 'astro-ma-structures-complet-10-astres.pdf';
  triggerPdfDownload(pdf.buildBytes(), filename);
  return filename;
}
