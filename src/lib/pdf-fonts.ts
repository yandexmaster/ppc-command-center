// Helper to load and add Roboto font with Cyrillic support to jsPDF
// Font is loaded from Google Fonts CDN

export const loadRobotoFont = async (doc: any): Promise<boolean> => {
  try {
    // Fetch Roboto font with Cyrillic subset
    const response = await fetch(
      'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Me5WZLCzYlKw.ttf'
    );
    
    if (!response.ok) return false;
    
    const arrayBuffer = await response.arrayBuffer();
    const base64 = arrayBufferToBase64(arrayBuffer);
    
    // Add font to jsPDF
    doc.addFileToVFS('Roboto-Regular.ttf', base64);
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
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
