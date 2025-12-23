import { Project, User, DiaryEntry, DailyReport } from '@/types';

export const currentUser: User = {
  id: '1',
  email: 'admin@agency.ru',
  name: 'Александр Петров',
  role: 'admin',
  avatar: undefined,
  organizationId: 'org1',
};

export const mockProjects: Project[] = [
  {
    id: '1',
    name: 'Автосалон Premium',
    clientName: 'ООО Автомир',
    specialistId: '2',
    specialistName: 'Мария Иванова',
    trafficSource: 'yandex',
    status: 'ok',
    metrics: {
      budget: 450000,
      leads: 127,
      revenue: 2340000,
      checkins: 45,
      cpl: 3543,
      romi: 420,
      cpc: 85,
      impressions: 234000,
      clicks: 5294,
    },
    planMetrics: {
      budget: 500000,
      leads: 150,
      revenue: 2500000,
      checkins: 50,
      cpl: 3333,
      romi: 400,
      cpc: 90,
      impressions: 250000,
      clicks: 5500,
    },
    lastReportDate: '2024-01-15',
    createdAt: '2023-06-01',
  },
  {
    id: '2',
    name: 'Стоматология Smile',
    clientName: 'Клиника Smile',
    specialistId: '3',
    specialistName: 'Дмитрий Козлов',
    trafficSource: 'google',
    status: 'control',
    metrics: {
      budget: 180000,
      leads: 34,
      revenue: 890000,
      checkins: 28,
      cpl: 5294,
      romi: 394,
      cpc: 120,
      impressions: 89000,
      clicks: 1500,
    },
    planMetrics: {
      budget: 200000,
      leads: 50,
      revenue: 1000000,
      cpl: 4000,
      romi: 400,
      cpc: 100,
      impressions: 100000,
      clicks: 2000,
      checkins: 40,
    },
    lastReportDate: '2024-01-14',
    createdAt: '2023-08-15',
  },
  {
    id: '3',
    name: 'Фитнес MaxGym',
    clientName: 'MaxGym',
    specialistId: '2',
    specialistName: 'Мария Иванова',
    trafficSource: 'vk',
    status: 'urgent',
    metrics: {
      budget: 95000,
      leads: 12,
      revenue: 156000,
      checkins: 8,
      cpl: 7917,
      romi: 64,
      cpc: 45,
      impressions: 156000,
      clicks: 2111,
    },
    planMetrics: {
      budget: 100000,
      leads: 40,
      revenue: 400000,
      cpl: 2500,
      romi: 300,
      cpc: 40,
      impressions: 200000,
      clicks: 2500,
      checkins: 30,
    },
    lastReportDate: '2024-01-13',
    createdAt: '2023-11-01',
  },
  {
    id: '4',
    name: 'Юридические услуги',
    clientName: 'Право и Закон',
    specialistId: '4',
    specialistName: 'Анна Соколова',
    trafficSource: 'yandex',
    status: 'ok',
    metrics: {
      budget: 320000,
      leads: 89,
      revenue: 1890000,
      checkins: 67,
      cpl: 3596,
      romi: 491,
      cpc: 156,
      impressions: 78000,
      clicks: 2051,
    },
    planMetrics: {
      budget: 350000,
      leads: 100,
      revenue: 2000000,
      cpl: 3500,
      romi: 471,
      cpc: 150,
      impressions: 85000,
      clicks: 2333,
      checkins: 75,
    },
    lastReportDate: '2024-01-15',
    createdAt: '2023-04-20',
  },
  {
    id: '5',
    name: 'Доставка еды FastFood',
    clientName: 'FastFood Inc',
    specialistId: '3',
    specialistName: 'Дмитрий Козлов',
    trafficSource: 'telegram',
    status: 'control',
    metrics: {
      budget: 78000,
      leads: 234,
      revenue: 456000,
      checkins: 189,
      cpl: 333,
      romi: 485,
      cpc: 12,
      impressions: 890000,
      clicks: 6500,
    },
    planMetrics: {
      budget: 80000,
      leads: 300,
      revenue: 500000,
      cpl: 267,
      romi: 525,
      cpc: 10,
      impressions: 1000000,
      clicks: 8000,
      checkins: 250,
    },
    lastReportDate: '2024-01-15',
    createdAt: '2023-09-10',
  },
];

export const mockDiaryEntries: DiaryEntry[] = [
  {
    id: '1',
    projectId: '1',
    hypothesis: 'Увеличение ставок на брендовые запросы на 20%',
    reason: 'Конкуренты активизировались, теряем позиции',
    expectedResult: 'Рост CTR на 15%, снижение CPC на 10%',
    checkDate: '2024-01-20',
    status: 'pending',
    createdAt: '2024-01-10',
  },
  {
    id: '2',
    projectId: '2',
    hypothesis: 'Добавление расширений с ценами',
    reason: 'Низкий CTR объявлений',
    expectedResult: 'CTR +25%',
    checkDate: '2024-01-18',
    actualResult: 'CTR вырос на 32%',
    status: 'success',
    createdAt: '2024-01-05',
  },
  {
    id: '3',
    projectId: '3',
    hypothesis: 'Смена креативов в ВК на UGC-формат',
    reason: 'Выгорание аудитории, рост CPL',
    expectedResult: 'Снижение CPL на 30%',
    checkDate: '2024-01-17',
    actualResult: 'CPL снизился только на 5%',
    status: 'failure',
    createdAt: '2024-01-03',
  },
];

export const mockDailyReports: DailyReport[] = [
  { id: '1', projectId: '1', date: '2024-01-15', impressions: 12000, clicks: 340, spend: 28900, leads: 8, revenue: 156000 },
  { id: '2', projectId: '1', date: '2024-01-14', impressions: 11500, clicks: 312, spend: 26500, leads: 6, revenue: 120000 },
  { id: '3', projectId: '1', date: '2024-01-13', impressions: 13200, clicks: 378, spend: 32100, leads: 9, revenue: 189000 },
  { id: '4', projectId: '2', date: '2024-01-15', impressions: 4500, clicks: 89, spend: 10680, leads: 2, revenue: 45000 },
  { id: '5', projectId: '2', date: '2024-01-14', impressions: 5200, clicks: 102, spend: 12240, leads: 3, revenue: 67500 },
];

export const getTrafficSourceLabel = (source: string): string => {
  const labels: Record<string, string> = {
    yandex: 'Яндекс',
    google: 'Google',
    vk: 'ВКонтакте',
    telegram: 'Telegram',
  };
  return labels[source] || source;
};

export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    ok: 'Ок',
    control: 'Контроль',
    urgent: 'Срочно',
  };
  return labels[status] || status;
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('ru-RU').format(value);
};

export const formatPercent = (value: number): string => {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
};
