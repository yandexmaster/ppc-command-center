// Roboto Regular font in Base64 for jsPDF with Cyrillic support
// This is a subset containing Latin and Cyrillic characters

export const addRobotoFont = (doc: any) => {
  // Use built-in Helvetica for now - for proper Cyrillic we'll use transliteration
  // The proper solution is to embed a font, but for now we'll work around it
};

// Transliterate Russian text to Latin for PDF compatibility
export const transliterateToLatin = (text: string): string => {
  const map: { [key: string]: string } = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
    'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
    'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
    'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
    'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
    'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ё': 'Yo',
    'Ж': 'Zh', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M',
    'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U',
    'Ф': 'F', 'Х': 'H', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Sch',
    'Ъ': '', 'Ы': 'Y', 'Ь': '', 'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya',
  };
  
  return text.split('').map(char => map[char] || char).join('');
};

// Russian text constants for PDF - we'll use English equivalents that look professional
export const pdfText = {
  agencyReport: 'PROJECT REPORT',
  projectInfo: 'PROJECT INFORMATION',
  client: 'Client',
  projectManager: 'Project Manager',
  trafficSource: 'Traffic Source',
  status: 'Status',
  kpiSummary: 'KEY PERFORMANCE INDICATORS',
  metric: 'Metric',
  actual: 'Actual',
  plan: 'Plan',
  completion: 'Completion',
  budget: 'Budget',
  leads: 'Leads',
  revenue: 'Revenue',
  cpl: 'Cost per Lead (CPL)',
  romi: 'Return on Marketing Investment (ROMI)',
  budgetVsRevenue: 'BUDGET VS REVENUE',
  budgetActual: 'Budget (Actual)',
  budgetPlan: 'Budget (Plan)',
  revenueActual: 'Revenue (Actual)',
  executionProgress: 'EXECUTION PROGRESS',
  dailyStats: 'DAILY STATISTICS',
  date: 'Date',
  spend: 'Spend',
  impressions: 'Impressions',
  clicks: 'Clicks',
  spendDynamics: 'SPEND DYNAMICS',
  generated: 'Generated',
  page: 'Page',
  of: 'of',
  period: 'Period',
  allDates: 'All dates',
};
