import { X, Download, Edit2, Archive, Trash2, Flame, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Project } from '@/types';
import { formatCurrency, formatNumber, getTrafficSourceLabel, getStatusLabel } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  Legend 
} from 'recharts';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
}

// Mock chart data for dynamics
const dynamicsData = [
  { date: '25.11', cpl: 1847, romi: 4.1, spend: 7612 },
  { date: '27.11', cpl: 1920, romi: 2.5, spend: 8100 },
  { date: '29.11', cpl: 1780, romi: 1.2, spend: 7800 },
  { date: '01.12', cpl: 1650, romi: -2.1, spend: 7200 },
  { date: '03.12', cpl: 1580, romi: -4.5, spend: 6900 },
  { date: '05.12', cpl: 1420, romi: -6.8, spend: 6500 },
  { date: '07.12', cpl: 1350, romi: -8.2, spend: 6100 },
  { date: '09.12', cpl: 1280, romi: -10.5, spend: 5800 },
  { date: '11.12', cpl: 1150, romi: -12.3, spend: 5400 },
  { date: '13.12', cpl: 1050, romi: -15.1, spend: 5100 },
  { date: '15.12', cpl: 980, romi: -17.8, spend: 4800 },
  { date: '17.12', cpl: 850, romi: -19.5, spend: 4500 },
  { date: '19.12', cpl: 720, romi: -22.1, spend: 4200 },
  { date: '21.12', cpl: 650, romi: -24.5, spend: 3900 },
  { date: '23.12', cpl: 580, romi: -27.0, spend: 3600 },
];

// Mock change history
const changeHistory = [
  { date: '21.12, 22:26', user: 'Администратор', parameter: 'Плановый бюджет', from: '160000', to: '180000' },
  { date: '19.12, 14:15', user: 'Мария (PM)', parameter: 'CPL план', from: '1200', to: '1400' },
  { date: '15.12, 10:30', user: 'Администратор', parameter: 'Статус', from: 'Контроль', to: 'Scale' },
];

const ProjectDetailModal = ({ project, onClose }: ProjectDetailModalProps) => {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'ok': return 'ok';
      case 'control': return 'control';
      case 'urgent': return 'urgent';
      default: return 'default';
    }
  };

  // Calculate derived metrics
  const leadsExecutionPercent = (project.metrics.leads / project.planMetrics.leads) * 100;
  const budgetExecutionPercent = (project.metrics.budget / project.planMetrics.budget) * 100;
  const conversionToCheckin = project.metrics.conversionToCheckin || 
    (project.metrics.checkins / project.metrics.leads * 100) || 0;

  // Bar chart data for budget vs revenue
  const budgetRevenueData = [
    { name: 'Метрики', budget: project.metrics.budget, revenue: project.metrics.revenue },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto glass rounded-2xl animate-scale-in">
        {/* Header */}
        <div className="sticky top-0 z-10 glass border-b border-border px-6 py-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Flame className="w-5 h-5 text-orange-500" />
              <h2 className="text-xl font-bold text-foreground">{project.name}</h2>
              <Badge variant={getStatusVariant(project.status)}>
                {getStatusLabel(project.status)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="text-foreground">{project.clientName}</span>
              <span className="mx-2">•</span>
              <span className="text-muted-foreground">PM:</span> {project.specialistName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="text-warning border-warning/50 hover:bg-warning/10">
              <Archive className="w-4 h-4 mr-2" />
              В архив
            </Button>
            <Button variant="outline" size="sm" className="text-destructive border-destructive/50 hover:bg-destructive/10">
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Row 1: Main metrics (5 columns) - like reference */}
          <div className="bg-muted/20 rounded-xl border border-border/50 overflow-hidden">
            <div className="grid grid-cols-5 divide-x divide-border/50">
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Показы</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.impressions)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Клики</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.clicks)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">CPC</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.metrics.cpc)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Выручка</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.metrics.revenue)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Бюджет (расход)</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.metrics.budget)}</p>
              </div>
            </div>
          </div>

          {/* Row 2: Planning metrics (5 columns) */}
          <div className="bg-muted/20 rounded-xl border border-border/50 overflow-hidden">
            <div className="grid grid-cols-5 divide-x divide-border/50">
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Плановый бюджет</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.planMetrics.budget)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">ROMI</p>
                <p className="text-lg font-bold text-success">{project.metrics.romi}%</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Источник</p>
                <p className="text-lg font-bold text-foreground">{getTrafficSourceLabel(project.trafficSource)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">CPL</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.metrics.cpl)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Плановый CPL</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.planMetrics.cpl)}</p>
              </div>
            </div>
          </div>

          {/* Row 3: Conversion funnel (4 columns) */}
          <div className="bg-muted/20 rounded-xl border border-border/50 overflow-hidden">
            <div className="grid grid-cols-4 divide-x divide-border/50">
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Кол-во лидов</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.leads)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Заказы</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.orders || Math.round(project.metrics.leads * 0.9))}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Оплаты</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.payments || Math.round(project.metrics.leads * 0.88))}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Конверсия в чекин</p>
                <p className="text-lg font-bold text-foreground">{conversionToCheckin.toFixed(1)}%</p>
              </div>
            </div>
          </div>

          {/* Text blocks: Daily plan & Problems */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-muted/30 rounded-xl p-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">План специалиста на день</h4>
              <p className="text-sm text-foreground">
                Масштабировать успешные кампании на новый регион (ЦФО). 
                Подготовить отчет по итогам месяца.
              </p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Озвученные проблемы</h4>
              <p className="text-sm text-foreground">
                Сложностей нет, показатели идеальные, увеличиваем бюджет на 20% каждые 3 дня.
              </p>
            </div>
          </div>

          {/* Progress bars */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Leads execution */}
            <div className="bg-muted/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-muted-foreground">Выполнение плана (лиды)</h4>
                <span className="text-xs text-muted-foreground">
                  {leadsExecutionPercent > 100 ? '' : 'Нет данных'}
                </span>
              </div>
              <p className={cn(
                "text-3xl font-bold mb-2",
                leadsExecutionPercent >= 100 ? "text-success" : "text-foreground"
              )}>
                {leadsExecutionPercent.toFixed(0)}%
              </p>
              <Progress 
                value={Math.min(leadsExecutionPercent, 100)} 
                className="h-2"
              />
            </div>

            {/* Budget execution */}
            <div className="bg-muted/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-muted-foreground">Освоение бюджета</h4>
                {budgetExecutionPercent > 100 && (
                  <span className="text-xs text-warning">
                    Перегоняем на {(budgetExecutionPercent - 100).toFixed(0)}%
                  </span>
                )}
              </div>
              <p className={cn(
                "text-3xl font-bold mb-2",
                budgetExecutionPercent >= 100 ? "text-success" : "text-foreground"
              )}>
                {budgetExecutionPercent.toFixed(1)}%
              </p>
              <Progress 
                value={Math.min(budgetExecutionPercent, 100)} 
                className="h-2"
              />
              {budgetExecutionPercent >= 100 && (
                <p className="text-xs text-success mt-2">Бюджет полностью освоен.</p>
              )}
            </div>
          </div>

          {/* Visualization: Budget vs Revenue bar chart */}
          <div className="bg-muted/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-foreground mb-4">Визуализация Бюджет/Выручка</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetRevenueData} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickFormatter={(value) => `₽${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend />
                  <Bar dataKey="budget" name="Бюджет" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="revenue" name="Выручка" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Dynamics chart: CPL, ROMI, Spend */}
          <div className="bg-muted/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-foreground mb-4">Динамика показателей</h4>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dynamicsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11}
                  />
                  <YAxis 
                    yAxisId="left"
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <YAxis 
                    yAxisId="right"
                    orientation="right"
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11}
                    tickFormatter={(value) => `₽${value}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === 'ROMI (%)') return `${value}%`;
                      return `₽${value}`;
                    }}
                  />
                  <Legend />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="cpl" 
                    name="CPL (₽)" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="romi" 
                    name="ROMI (%)" 
                    stroke="hsl(var(--warning))" 
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="spend" 
                    name="Расход (₽)" 
                    stroke="hsl(var(--chart-3))" 
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Change history table */}
          <div className="bg-muted/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h4 className="text-sm font-medium text-foreground">История изменений</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-muted-foreground font-medium">Дата</th>
                    <th className="text-left py-2 px-3 text-muted-foreground font-medium">Пользователь</th>
                    <th className="text-left py-2 px-3 text-muted-foreground font-medium">Параметр</th>
                    <th className="text-right py-2 px-3 text-muted-foreground font-medium">Было</th>
                    <th className="text-right py-2 px-3 text-muted-foreground font-medium">Стало</th>
                  </tr>
                </thead>
                <tbody>
                  {changeHistory.map((change, index) => (
                    <tr key={index} className="border-b border-border/50 last:border-0">
                      <td className="py-2 px-3 text-foreground">{change.date}</td>
                      <td className="py-2 px-3 text-foreground">{change.user}</td>
                      <td className="py-2 px-3 text-foreground">{change.parameter}</td>
                      <td className="py-2 px-3 text-right text-muted-foreground">{change.from}</td>
                      <td className="py-2 px-3 text-right text-foreground">{change.to}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="outline" size="sm">
              <Edit2 className="w-4 h-4 mr-2" />
              Редактировать KPI
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Скачать отчет
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailModal;