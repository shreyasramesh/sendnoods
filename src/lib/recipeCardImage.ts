import type { Recipe } from '../types/recipe';
import { getCumulativeSpans } from './flowchart';
import { fmtDuration } from './scaling';

export interface LoadedCardImage {
  source: 'generated';
  svgText: string;
  /** Object URL for PNG (preferred for mobile preview/open/save) or SVG fallback */
  previewUrl: string;
  pngBlob: Blob | null;
  width: number;
  height: number;
  cleanup: () => void;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

function splitLeadAndCue(step: string): { lead: string; body: string; cue: string | null } {
  const trimmed = step.trim();
  const arrowIdx = trimmed.indexOf('→');
  const mainPart = arrowIdx >= 0 ? trimmed.slice(0, arrowIdx).trim() : trimmed;
  const cue = arrowIdx >= 0 ? trimmed.slice(arrowIdx).trim() : null;
  const m = mainPart.match(/^([A-Za-zÀ-ÿ'-]+:?\s*)(.*)$/);
  if (!m) return { lead: '', body: mainPart, cue };
  return { lead: m[1], body: m[2], cue };
}

/**
 * Generates a crisp, standalone Cooking-for-Engineers + ADHD Quick-Scan SVG recipe card
 * directly from the live recipe data so every single recipe's downloadable PNG reflects
 * the clear 2–4 word flowchart actions and concise scannable steps.
 */
export function buildFallbackCardSvg(recipe: Recipe): string {
  const ncols = Math.max(1, recipe.cells.reduce((m, c) => Math.max(m, c.col + 1), 0));
  const spans = getCumulativeSpans(recipe);

  const margin = 22;
  const ingColW = 430;
  const stepColW = Math.max(145, Math.min(230, Math.round(520 / ncols)));
  const cardW = Math.max(880, ingColW + ncols * stepColW);
  const actualStepColW = (cardW - ingColW) / ncols;
  const totalW = cardW + margin * 2;
  const font = 'Plus Jakarta Sans, -apple-system, Helvetica Neue, Arial, sans-serif';
  const monoFont = 'JetBrains Mono, ui-monospace, Menlo, monospace';

  const titleWrapped = wrapText(recipe.title, Math.floor((cardW - 36) / 16));
  const titleH = Math.max(58, titleWrapped.length * 34 + 24);
  const servesH = 44;
  const headerBottom = margin + titleH + servesH;

  // Measure each ingredient row, ensuring single-row flowchart cells never clip labels or timer pills
  const minSingleRowH = new Map<number, number>();
  const labelMaxChars = Math.max(10, Math.floor((actualStepColW - 20) / 8.8));
  recipe.cells.forEach((cell, idx) => {
    const sp = spans[idx];
    if (!sp || cell.full || sp[0] !== sp[1]) return;
    const labelLines = wrapText(cell.label, labelMaxChars).length;
    const needed = labelLines * 22 + (cell.timer ? 34 : 0) + 22;
    const cur = minSingleRowH.get(sp[0]) || 0;
    if (needed > cur) minSingleRowH.set(sp[0], needed);
  });

  const rowTops: number[] = [];
  const rowHeights: number[] = [];
  const rowWrapped: string[][] = [];
  let y = headerBottom;

  recipe.lines.forEach((line, idx) => {
    rowTops.push(y);
    const wrapped = wrapText(line.t, line.h ? 32 : 35);
    rowWrapped.push(wrapped);
    const baseH = line.h ? 40 : Math.max(46, wrapped.length * 28 + 18);
    const h = Math.max(baseH, minSingleRowH.get(idx) || 0);
    rowHeights.push(h);
    y += h;
  });

  const gridBottom = y;

  // Measure ADHD Quick Steps section below the flowchart grid
  const steps = recipe.steps && recipe.steps.length > 0 ? recipe.steps : [];
  const stepsHeaderH = steps.length > 0 ? 48 : 0;
  const stepMaxChars = Math.max(58, Math.floor((cardW - 96) / 10.2));
  const stepLayouts = steps.map(s => {
    const wrapped = wrapText(s.trim(), stepMaxChars);
    const h = Math.max(36, wrapped.length * 26 + 16);
    return { raw: s.trim(), wrapped, h };
  });
  const stepsBlockH = steps.length > 0 ? stepsHeaderH + stepLayouts.reduce((sum, s) => sum + s.h, 0) + 18 : 0;

  const cardBottom = gridBottom + stepsBlockH;
  const totalH = cardBottom + margin;

  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">`);
  out.push(`<rect x="0" y="0" width="${totalW}" height="${totalH}" fill="#ffffff"/>`);

  // Outer frame
  out.push(`<rect x="${margin}" y="${margin}" width="${cardW}" height="${cardBottom - margin}" rx="12" fill="#ffffff" stroke="#18181b" stroke-width="3"/>`);

  // Title bar (dark charcoal accent header for crisp contrast)
  const titleBottom = margin + titleH;
  out.push(`<path d="M ${margin + 12} ${margin} H ${margin + cardW - 12} Q ${margin + cardW} ${margin} ${margin + cardW} ${margin + 12} V ${titleBottom} H ${margin} V ${margin + 12} Q ${margin} ${margin} ${margin + 12} ${margin} Z" fill="#18181b"/>`);
  titleWrapped.forEach((ln, idx) => {
    out.push(`<text x="${margin + 20}" y="${margin + 38 + idx * 34}" font-family="${font}" font-size="26" font-weight="800" fill="#ffffff">${escapeXml(ln)}</text>`);
  });

  // Serves / meta bar
  out.push(`<rect x="${margin + 1.5}" y="${titleBottom}" width="${cardW - 3}" height="${servesH}" fill="#f7f7f7"/>`);
  out.push(`<line x1="${margin}" y1="${headerBottom}" x2="${margin + cardW}" y2="${headerBottom}" stroke="#18181b" stroke-width="2.5"/>`);
  const servesText = recipe.serves || `${recipe.cells.length} steps`;
  out.push(`<text x="${margin + 20}" y="${titleBottom + 29}" font-family="${font}" font-size="18" font-weight="700" fill="#27272a">${escapeXml(servesText)}</text>`);
  out.push(`<text x="${margin + cardW - 20}" y="${titleBottom + 28}" text-anchor="end" font-family="${monoFont}" font-size="13" font-weight="700" fill="#52525b">${recipe.cells.length} ACTIONS · ${steps.length} STEPS</text>`);

  // Ingredient / steps vertical divider
  const ingRight = margin + ingColW;
  out.push(`<line x1="${ingRight}" y1="${headerBottom}" x2="${ingRight}" y2="${gridBottom}" stroke="#18181b" stroke-width="2.5"/>`);

  // Ingredient rows
  recipe.lines.forEach((line, i) => {
    const top = rowTops[i];
    const h = rowHeights[i];
    const wrapped = rowWrapped[i];
    if (line.h) {
      out.push(`<rect x="${margin + 1.5}" y="${top}" width="${ingColW - 2.5}" height="${h}" fill="#f0fdf4"/>`);
      out.push(`<text x="${margin + 16}" y="${top + 26}" font-family="${font}" font-size="16" font-weight="800" letter-spacing="0.8" fill="#166534">${escapeXml(line.t.toUpperCase())}</text>`);
    } else {
      wrapped.forEach((txt, li) => {
        out.push(`<text x="${margin + 16}" y="${top + 30 + li * 28}" font-family="${font}" font-size="19.5" font-weight="500" fill="#18181b">${escapeXml(txt)}</text>`);
      });
    }
    if (i < recipe.lines.length - 1) {
      out.push(`<line x1="${margin}" y1="${top + h}" x2="${ingRight}" y2="${top + h}" stroke="#d4d4d8" stroke-width="1.3"/>`);
    }
  });

  // Action cells
  recipe.cells.forEach((c, ci) => {
    const [spanStart, spanEnd] = spans[ci];
    const x1 = ingRight + c.col * actualStepColW;
    const x2 = x1 + actualStepColW;
    const y1 = rowTops[spanStart] ?? headerBottom;
    const y2 = (rowTops[spanEnd] ?? headerBottom) + (rowHeights[spanEnd] ?? 46);
    const cellH = Math.max(46, y2 - y1);

    const fillColor = c.merge ? '#f0fdf4' : '#ffffff';
    out.push(`<rect x="${x1}" y="${y1}" width="${actualStepColW}" height="${cellH}" fill="${fillColor}" stroke="#52525b" stroke-width="1.5"/>`);

    const maxChars = Math.max(10, Math.floor((actualStepColW - 22) / 10.5));
    const lines = wrapText(c.label, maxChars);
    const hasTimer = typeof c.timer === 'number' && c.timer > 0;
    const lineH = 24;
    const blockH = lines.length * lineH + (hasTimer ? 28 : 0);
    const startY = y1 + (cellH - blockH) / 2 + 18;
    const cx = (x1 + x2) / 2;

    lines.forEach((ln, li) => {
      out.push(`<text x="${cx}" y="${startY + li * lineH}" text-anchor="middle" font-family="${font}" font-size="18" font-weight="700" fill="#18181b">${escapeXml(ln)}</text>`);
    });

    if (hasTimer) {
      const pillY = startY + (lines.length - 1) * lineH + 10;
      const pillW = 68;
      out.push(`<rect x="${cx - pillW / 2}" y="${pillY}" width="${pillW}" height="22" rx="11" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.2"/>`);
      out.push(`<text x="${cx}" y="${pillY + 15}" text-anchor="middle" font-family="${monoFont}" font-size="12.5" font-weight="700" fill="#92400e">${escapeXml(fmtDuration(c.timer!))}</text>`);
    }
  });

  // ADHD Quick-Scan Steps section below the grid
  if (steps.length > 0) {
    out.push(`<line x1="${margin}" y1="${gridBottom}" x2="${margin + cardW}" y2="${gridBottom}" stroke="#18181b" stroke-width="2.5"/>`);
    out.push(`<rect x="${margin + 1.5}" y="${gridBottom + 1.5}" width="${cardW - 3}" height="${stepsHeaderH - 2}" fill="#f7f7f7"/>`);
    out.push(`<text x="${margin + 20}" y="${gridBottom + 31}" font-family="${font}" font-size="16" font-weight="800" letter-spacing="1.2" fill="#18181b">QUICK-SCAN DIRECTIONS</text>`);

    let sy = gridBottom + stepsHeaderH + 8;
    stepLayouts.forEach((st, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      out.push(`<text x="${margin + 20}" y="${sy + 21}" font-family="${monoFont}" font-size="15" font-weight="800" fill="#ff385c">${num}</text>`);

      const { lead, cue } = splitLeadAndCue(st.raw);
      st.wrapped.forEach((lineTxt, li) => {
        const ly = sy + 21 + li * 26;
        const tx = margin + 56;
        const arrowPos = lineTxt.indexOf('→');
        if (li === 0 && lead && lineTxt.startsWith(lead.trim())) {
          const leadWord = lead.trim();
          const restOfLine = lineTxt.slice(leadWord.length);
          if (arrowPos >= 0 && restOfLine.includes('→')) {
            const idxA = restOfLine.indexOf('→');
            const beforeA = restOfLine.slice(0, idxA);
            const afterA = restOfLine.slice(idxA);
            out.push(`<text x="${tx}" y="${ly}" font-family="${font}" font-size="17.5" fill="#18181b"><tspan font-weight="800">${escapeXml(leadWord)}</tspan>${escapeXml(beforeA)}<tspan font-weight="700" fill="#15803d">${escapeXml(afterA)}</tspan></text>`);
          } else {
            out.push(`<text x="${tx}" y="${ly}" font-family="${font}" font-size="17.5" fill="#18181b"><tspan font-weight="800">${escapeXml(leadWord)}</tspan>${escapeXml(restOfLine)}</text>`);
          }
        } else if (arrowPos >= 0) {
          const beforeA = lineTxt.slice(0, arrowPos);
          const afterA = lineTxt.slice(arrowPos);
          out.push(`<text x="${tx}" y="${ly}" font-family="${font}" font-size="17.5" fill="#18181b">${escapeXml(beforeA)}<tspan font-weight="700" fill="#15803d">${escapeXml(afterA)}</tspan></text>`);
        } else if (cue && li > 0 && st.wrapped.slice(0, li).some(prev => prev.includes('→'))) {
          out.push(`<text x="${tx}" y="${ly}" font-family="${font}" font-size="17.5" font-weight="700" fill="#15803d">${escapeXml(lineTxt)}</text>`);
        } else {
          out.push(`<text x="${tx}" y="${ly}" font-family="${font}" font-size="17.5" fill="#18181b">${escapeXml(lineTxt)}</text>`);
        }
      });

      sy += st.h;
      if (idx < stepLayouts.length - 1) {
        out.push(`<line x1="${margin + 20}" y1="${sy - 6}" x2="${margin + cardW - 20}" y2="${sy - 6}" stroke="#e4e4e7" stroke-width="1"/>`);
      }
    });
  }

  out.push('</svg>');
  return out.join('\n');
}

function parseSvgDimensions(svgText: string): { width: number; height: number } {
  const vb = svgText.match(/viewBox\s*=\s*["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
  if (vb) {
    return { width: Math.round(Number(vb[1])) || 920, height: Math.round(Number(vb[2])) || 785 };
  }
  const w = svgText.match(/\bwidth\s*=\s*["']([\d.]+)/i);
  const h = svgText.match(/\bheight\s*=\s*["']([\d.]+)/i);
  return { width: Math.round(Number(w?.[1])) || 920, height: Math.round(Number(h?.[1])) || 785 };
}

/**
 * Renders an SVG string to a crisp 2x PNG Blob on an offscreen canvas with a white background.
 */
export async function svgToPngBlob(svgText: string): Promise<{ blob: Blob; width: number; height: number }> {
  const { width, height } = parseSvgDimensions(svgText);
  const maxDim = 2600;
  const scale = Math.min(2, maxDim / Math.max(width, height, 1));
  const outW = Math.max(1, Math.round(width * scale));
  const outH = Math.max(1, Math.round(height * scale));

  const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load SVG into image'));
      el.src = svgUrl;
    });

    const footerH = Math.round(44 * scale);
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH + footerH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outW, outH + footerH);
    ctx.drawImage(img, 0, 0, outW, outH);

    // Subtle Crossroads-inspired crossed chef's knives stamp + Send Noods footer
    const cy = outH + footerH / 2;
    const cx = outW / 2;
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.moveTo(Math.round(28 * scale), outH + Math.round(4 * scale));
    ctx.lineTo(outW - Math.round(28 * scale), outH + Math.round(4 * scale));
    ctx.stroke();

    const ks = 13 * scale;
    const kx = cx - 72 * scale;
    ctx.save();
    ctx.translate(kx, cy);
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 2.2 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-ks * 0.55, -ks * 0.55);
    ctx.lineTo(ks * 0.55, ks * 0.55);
    ctx.moveTo(ks * 0.55, -ks * 0.55);
    ctx.lineTo(-ks * 0.55, ks * 0.55);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#18181B';
    ctx.font = `700 ${Math.round(13 * scale)}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEND NOODS', cx + 12 * scale, cy + 1 * scale);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Canvas PNG export failed'))), 'image/png', 1);
    });
    return { blob, width, height: height + 44 };
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export async function loadRecipeCardImage(recipe: Recipe): Promise<LoadedCardImage> {
  const svgText = buildFallbackCardSvg(recipe);
  const dims = parseSvgDimensions(svgText);
  try {
    const { blob } = await svgToPngBlob(svgText);
    const previewUrl = URL.createObjectURL(blob);
    return {
      source: 'generated',
      svgText,
      previewUrl,
      pngBlob: blob,
      width: dims.width,
      height: dims.height,
      cleanup: () => URL.revokeObjectURL(previewUrl),
    };
  } catch {
    const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const previewUrl = URL.createObjectURL(svgBlob);
    return {
      source: 'generated',
      svgText,
      previewUrl,
      pngBlob: null,
      width: dims.width,
      height: dims.height,
      cleanup: () => URL.revokeObjectURL(previewUrl),
    };
  }
}

export function downloadCardImage(card: LoadedCardImage, slug: string): void {
  const ext = card.pngBlob ? 'png' : 'svg';
  const a = document.createElement('a');
  a.href = card.previewUrl;
  a.download = `${slug}-recipe-card.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function canShareCardImage(card: LoadedCardImage | null): boolean {
  if (!card?.pngBlob || typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    const file = new File([card.pngBlob], 'recipe-card.png', { type: 'image/png' });
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export async function shareCardImage(card: LoadedCardImage, recipe: Recipe): Promise<boolean> {
  if (!card.pngBlob || typeof navigator.share !== 'function') return false;
  const file = new File([card.pngBlob], `${recipe.slug}-recipe-card.png`, { type: 'image/png' });
  try {
    await navigator.share({
      title: `${recipe.title} — Recipe Card`,
      files: [file],
    });
    return true;
  } catch {
    return false;
  }
}
