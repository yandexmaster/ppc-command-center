// Helper to load and add font with Cyrillic support to jsPDF
// Using a more reliable approach with proper font loading

let cachedFont: string | null = null;

export const loadRobotoFont = async (doc: any): Promise<boolean> => {
  try {
    // Use cached font if available
    if (cachedFont) {
      doc.addFileToVFS('Roboto-Regular.ttf', cachedFont);
      doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
      doc.setFont('Roboto');
      return true;
    }

    // Try multiple font sources for reliability
    const fontUrls = [
      'https://cdn.jsdelivr.net/fontsource/fonts/roboto@latest/cyrillic-400-normal.ttf',
      'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.woff2',
    ];
    
    for (const url of fontUrls) {
      try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) continue;
        
        const arrayBuffer = await response.arrayBuffer();
        const base64 = arrayBufferToBase64(arrayBuffer);
        
        // Cache the font
        cachedFont = base64;
        
        // Add font to jsPDF
        doc.addFileToVFS('Roboto-Regular.ttf', base64);
        doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
        doc.setFont('Roboto');
        
        return true;
      } catch (e) {
        console.warn('Failed to load font from:', url);
        continue;
      }
    }
    
    // If all URLs fail, return false
    console.error('Failed to load Cyrillic font from all sources');
    return false;
  } catch (error) {
    console.error('Failed to load Roboto font:', error);
    return false;
  }
};

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
