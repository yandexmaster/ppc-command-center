// Helper to load and add font with Cyrillic support to jsPDF
// Using a more reliable approach with proper font loading

let cachedFont: string | null = null;
let cachedBoldFont: string | null = null;

export const loadRobotoFont = async (doc: any): Promise<boolean> => {
  try {
    // Use cached fonts if available
    if (cachedFont && cachedBoldFont) {
      doc.addFileToVFS('Roboto-Regular.ttf', cachedFont);
      doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
      doc.addFileToVFS('Roboto-Bold.ttf', cachedBoldFont);
      doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
      doc.setFont('Roboto');
      return true;
    }

    // Font sources - regular and bold
    const regularFontUrls = [
      'https://cdn.jsdelivr.net/fontsource/fonts/roboto@latest/cyrillic-400-normal.ttf',
      'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.woff2',
    ];
    
    const boldFontUrls = [
      'https://cdn.jsdelivr.net/fontsource/fonts/roboto@latest/cyrillic-700-normal.ttf',
      'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc4.woff2',
    ];
    
    // Load regular font
    let regularLoaded = false;
    for (const url of regularFontUrls) {
      try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) continue;
        
        const arrayBuffer = await response.arrayBuffer();
        const base64 = arrayBufferToBase64(arrayBuffer);
        
        cachedFont = base64;
        doc.addFileToVFS('Roboto-Regular.ttf', base64);
        doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
        regularLoaded = true;
        break;
      } catch (e) {
        console.warn('Failed to load regular font from:', url);
        continue;
      }
    }
    
    if (!regularLoaded) {
      console.error('Failed to load Cyrillic regular font from all sources');
      return false;
    }
    
    // Load bold font
    let boldLoaded = false;
    for (const url of boldFontUrls) {
      try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) continue;
        
        const arrayBuffer = await response.arrayBuffer();
        const base64 = arrayBufferToBase64(arrayBuffer);
        
        cachedBoldFont = base64;
        doc.addFileToVFS('Roboto-Bold.ttf', base64);
        doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
        boldLoaded = true;
        break;
      } catch (e) {
        console.warn('Failed to load bold font from:', url);
        continue;
      }
    }
    
    // If bold didn't load, use regular as fallback for bold
    if (!boldLoaded && cachedFont) {
      doc.addFileToVFS('Roboto-Bold.ttf', cachedFont);
      doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
    }
    
    doc.setFont('Roboto');
    return true;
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
