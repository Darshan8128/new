import * as pdfjsLib from 'pdfjs-dist';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// Text normalization for matching
export function normalizeText(str) {
  return (str || '')
    .toLowerCase()
    .replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ') // Unicode spaces
    .replace(/[\-–—]/g, ' ') // Dashes to spaces
    .replace(/[^\w\s]/g, ' ') // Remove special chars except word chars and spaces
    .replace(/\s+/g, ' ') // Collapse whitespace
    .trim();
}

// Build text index for a page - now stores individual word segments
export async function buildTextIndex(pdf, pageNum, zoom) {
  const page = await pdf.getPage(pageNum);
  const scale = 1.5 * zoom;
  const viewport = page.getViewport({ scale });
  const textContent = await page.getTextContent();
  
  let normalized = '';
  const segments = [];
  
  textContent.items.forEach(item => {
    const token = normalizeText(item.str);
    if (!token) return;
    
    const t = item.transform || [1, 0, 0, 1, 0, 0];
    const x = t[4] * scale;
    const yBottom = t[5] * scale;
    const h = Math.sqrt((t[0] || 0) * (t[0] || 0) + (t[1] || 0) * (t[1] || 0)) * scale;
    let w = (item.width || (item.str ? item.str.length * h * 0.5 : 8)) * scale;
    if (!isFinite(w) || w <= 0) w = Math.max(h * (item.str ? item.str.length * 0.5 : 2), 6);
    
    const start = normalized.length ? normalized.length + 1 : 0;
    if (normalized.length) normalized += ' ';
    normalized += token;
    const end = normalized.length;
    
    // Convert PDF coordinates to canvas coordinates
    const yTop = viewport.height - yBottom - h + (h * 0.65);
    // Store individual word/segment box instead of merging
    segments.push({ start, end, box: { x, y: yTop, w, h }, text: item.str });
  });
  
  return { normalized, segments, pageNum, scale, height: viewport.height, width: viewport.width };
}

// Find matches in text index
export function findMatchesInIndex(index, query) {
  const q = normalizeText(query);
  if (!q) return [];
  
  const text = index.normalized;
  const matches = [];
  
  // Try exact match first
  let startPos = text.indexOf(q);
  if (startPos !== -1) {
    matches.push({ start: startPos, end: startPos + q.length });
    return matches;
  }
  
  // Try phrase matching with key words
  const words = q.split(' ').filter(w => w.length > 2);
  if (words.length === 0) return [];
  
  // Try progressive word windows
  for (let win = Math.min(8, words.length); win >= 2; win--) {
    for (let i = 0; i + win <= words.length; i++) {
      const sub = words.slice(i, i + win).join(' ');
      startPos = text.indexOf(sub);
      if (startPos !== -1) {
        matches.push({ start: startPos, end: startPos + sub.length });
        return matches;
      }
    }
  }
  
  // Last resort: try single significant word
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (word.length > 4) {
      startPos = text.indexOf(word);
      if (startPos !== -1) {
        matches.push({ start: startPos, end: startPos + word.length });
        return matches;
      }
    }
  }
  
  return matches;
}

// Get boxes for a match - returns merged boxes for continuous highlighting
export function boxesForMatch(index, match) {
  const { start, end } = match;
  const boxes = [];
  
  for (const seg of index.segments) {
    // Check if this segment overlaps with the match
    if (seg.end < start || seg.start > end) continue;
    boxes.push(seg.box);
  }
  
  // Merge boxes on the same line for continuous highlighting
  return mergeLineBoxes(boxes);
}

// Merge boxes on same line
export function mergeLineBoxes(boxes) {
  if (!boxes.length) return [];
  
  boxes.sort((a, b) => (a.y - b.y) || (a.x - b.x));
  const merged = [];
  
  // Adaptive tolerance based on typical text height
  const avgHeight = boxes.reduce((sum, b) => sum + b.h, 0) / boxes.length;
  const tolerance = Math.max(2, avgHeight * 0.25);
  
  let cur = { ...boxes[0] };
  for (let i = 1; i < boxes.length; i++) {
    const b = boxes[i];
    if (Math.abs(b.y - cur.y) <= tolerance && Math.abs(b.h - cur.h) <= tolerance * 1.5) {
      const right = Math.max(cur.x + cur.w, b.x + b.w);
      cur.x = Math.min(cur.x, b.x);
      cur.w = right - cur.x;
      cur.y = Math.min(cur.y, b.y);
      cur.h = Math.max(cur.h, b.h);
    } else {
      merged.push(cur);
      cur = { ...b };
    }
  }
  merged.push(cur);
  
  return merged;
}

// Render PDF page to canvas
export async function renderPDFPage(pdf, pageNum, zoom) {
  const page = await pdf.getPage(pageNum);
  const pixelRatio = window.devicePixelRatio || 1;
  const scale = 1.5 * zoom;
  const viewport = page.getViewport({ scale });
  
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  canvas.style.width = Math.round(viewport.width / scale) + 'px';
  canvas.style.height = Math.round(viewport.height / scale) + 'px';
  
  const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport }).promise;
  
  return canvas;
}

// Helper function to convert hex to RGB
export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 255, g: 255, b: 0 };
}

// Load PDF from file
export async function loadPDFFromFile(file) {
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  return await pdfjsLib.getDocument({ data: uint8Array }).promise;
}

