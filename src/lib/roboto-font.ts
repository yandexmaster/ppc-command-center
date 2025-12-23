import { ReportLanguage } from '@/hooks/useAgencySettings';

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
    '₽': 'RUB',
  };
  
  return text.split('').map(char => map[char] || char).join('');
};

// Russian text with transliteration fallback
const russianTextNative = {
  agencyReport: 'ОТЧЁТ ПО ПРОЕКТУ',
  projectInfo: 'ИНФОРМАЦИЯ О ПРОЕКТЕ',
  client: 'Клиент',
  projectManager: 'Менеджер проекта',
  trafficSource: 'Источник трафика',
  status: 'Статус',
  kpiSummary: 'КЛЮЧЕВЫЕ ПОКАЗАТЕЛИ',
  metric: 'Показатель',
  actual: 'Факт',
  plan: 'План',
  completion: 'Выполнение',
  budget: 'Бюджет',
  leads: 'Лиды',
  revenue: 'Выручка',
  cpl: 'Стоимость лида (CPL)',
  romi: 'Рентабельность (ROMI)',
  budgetVsRevenue: 'БЮДЖЕТ vs ВЫРУЧКА',
  budgetActual: 'Бюджет (факт)',
  budgetPlan: 'Бюджет (план)',
  revenueActual: 'Выручка (факт)',
  executionProgress: 'ПРОГРЕСС ВЫПОЛНЕНИЯ',
  dailyStats: 'СТАТИСТИКА ПО ДНЯМ',
  date: 'Дата',
  spend: 'Расход',
  impressions: 'Показы',
  clicks: 'Клики',
  spendDynamics: 'ДИНАМИКА РАСХОДОВ',
  generated: 'Сгенерировано',
  page: 'Страница',
  of: 'из',
  period: 'Период',
  allDates: 'Все даты',
  currency: '₽',
};

// Transliterated Russian for when Cyrillic font is not available
const russianTextTranslit = {
  agencyReport: 'OTCHET PO PROEKTU',
  projectInfo: 'INFORMATSIYA O PROEKTE',
  client: 'Klient',
  projectManager: 'Menedzher proekta',
  trafficSource: 'Istochnik trafika',
  status: 'Status',
  kpiSummary: 'KLYUCHEVYE POKAZATELI',
  metric: 'Pokazatel',
  actual: 'Fakt',
  plan: 'Plan',
  completion: 'Vypolnenie',
  budget: 'Byudzhet',
  leads: 'Lidy',
  revenue: 'Vyruchka',
  cpl: 'Stoimost lida (CPL)',
  romi: 'Rentabelnost (ROMI)',
  budgetVsRevenue: 'BYUDZHET vs VYRUCHKA',
  budgetActual: 'Byudzhet (fakt)',
  budgetPlan: 'Byudzhet (plan)',
  revenueActual: 'Vyruchka (fakt)',
  executionProgress: 'PROGRESS VYPOLNENIYA',
  dailyStats: 'STATISTIKA PO DNYAM',
  date: 'Data',
  spend: 'Raskhod',
  impressions: 'Pokazy',
  clicks: 'Kliki',
  spendDynamics: 'DINAMIKA RASKHODOV',
  generated: 'Sgenerirovano',
  page: 'Stranitsa',
  of: 'iz',
  period: 'Period',
  allDates: 'Vse daty',
  currency: 'RUB',
};

const englishText = {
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
  currency: 'RUB',
};

// Get PDF text based on language and font availability
export const getPdfText = (lang: ReportLanguage, fontLoaded: boolean = false) => {
  if (lang === 'ru') {
    // If Cyrillic font is loaded, use native Russian
    // Otherwise use transliterated version
    return fontLoaded ? russianTextNative : russianTextTranslit;
  }
  
  return englishText;
};
