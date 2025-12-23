// Helper to load and add a Cyrillic-capable font to jsPDF.
// We ship the font files in /public/fonts to avoid CORS issues and format mismatches.

let cachedRegular: string | null = null;
let cachedBold: string | null = null;

export const loadRobotoFont = async (doc: any): Promise<boolean> => {
  try {
    // Load + cache base64 once
    if (!cachedRegular) cachedRegular = await fetchAsBase64('/fonts/Roboto-Regular.ttf');
    if (!cachedBold) {
      try {
        cachedBold = await fetchAsBase64('/fonts/Roboto-Bold.ttf');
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

async function fetchAsBase64(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch font: ${url}`);
  const buf = await res.arrayBuffer();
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
