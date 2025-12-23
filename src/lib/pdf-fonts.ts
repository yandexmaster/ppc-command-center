// Helper to load and add a Cyrillic-capable font to jsPDF.
// Fonts are served from /public/fonts to avoid CORS issues.

// Bump this to force-refresh browser cache when updating font files.
const FONT_VERSION = 'roboto-full-hinted-v2';

let cachedRegular: string | null = null;
let cachedBold: string | null = null;
let cachedVersion: string | null = null;

export const loadRobotoFont = async (doc: any): Promise<boolean> => {
  try {
    // Invalidate cache if we change font assets/version
    if (cachedVersion !== FONT_VERSION) {
      cachedVersion = FONT_VERSION;
      cachedRegular = null;
      cachedBold = null;
    }

    const regularUrl = `/fonts/Roboto-Regular.ttf?v=${FONT_VERSION}`;
    const boldUrl = `/fonts/Roboto-Bold.ttf?v=${FONT_VERSION}`;

    // Load + cache base64
    if (!cachedRegular) cachedRegular = await fetchAsBase64Ttf(regularUrl);
    if (!cachedBold) {
      try {
        cachedBold = await fetchAsBase64Ttf(boldUrl);
      } catch {
        // Fallback: reuse regular font for bold if bold file can't be loaded
        cachedBold = cachedRegular;
      }
    }

    // Register fonts in jsPDF
    doc.addFileToVFS('Roboto-Regular.ttf', cachedRegular);
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');

    doc.addFileToVFS('Roboto-Bold.ttf', cachedBold);
    doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');

    doc.setFont('Roboto', 'normal');
    return true;
  } catch (error) {
    console.warn('Roboto font load failed, using default font:', error);
    return false;
  }
};

async function fetchAsBase64Ttf(url: string): Promise<string> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch font: ${url}`);

  const ct = res.headers.get('content-type') || '';
  // If routing fallback returns index.html, content-type will be text/html.
  if (ct.includes('text/html')) throw new Error(`Font URL returned HTML instead of TTF: ${url}`);

  const buf = await res.arrayBuffer();

  // Validate TTF/OTF signatures
  const sig = new DataView(buf).getUint32(0, false);
  const isTtf = sig === 0x00010000; // TrueType
  const isOtf = sig === 0x4f54544f; // 'OTTO'
  const isTrue = sig === 0x74727565; // 'true'
  if (!isTtf && !isOtf && !isTrue) {
    throw new Error(`Invalid font signature for ${url}: 0x${sig.toString(16)}`);
  }

  return arrayBufferToBase64(buf);
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
