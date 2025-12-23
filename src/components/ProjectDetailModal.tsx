import { useState } from 'react';
import { X, Download, Edit2, Archive, Trash2, Flame, Clock, ChevronRight, CheckCircle2, XCircle, Clock4, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Project, DiaryEntry, ProjectMetrics } from '@/types';
import { formatCurrency, formatNumber, getTrafficSourceLabel, getStatusLabel, mockDiaryEntries } from '@/data/mockData';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
  onUpdateProject?: (updatedProject: Project) => void;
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

const getStatusIcon = (status: DiaryEntry['status']) => {
  switch (status) {
    case 'success':
      return <CheckCircle2 className="w-4 h-4 text-success" />;
    case 'failure':
      return <XCircle className="w-4 h-4 text-destructive" />;
    default:
      return <Clock4 className="w-4 h-4 text-warning" />;
  }
};

const getStatusText = (status: DiaryEntry['status']) => {
  switch (status) {
    case 'success':
      return 'Успешно';
    case 'failure':
      return 'Неуспешно';
    default:
      return 'Ожидание';
  }
};

const ProjectDetailModal = ({ project, onClose, onUpdateProject }: ProjectDetailModalProps) => {
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);
  const [isEditingKPI, setIsEditingKPI] = useState(false);
  const [editedPlanMetrics, setEditedPlanMetrics] = useState<ProjectMetrics>(project.planMetrics);
  
  // Get diary entries for this project
  const projectDiaryEntries = mockDiaryEntries.filter(entry => entry.projectId === project.id);

  const handleSaveKPI = () => {
    // Calculate derived metrics
    const calculatedLeads = editedPlanMetrics.cpl > 0 
      ? Math.round(editedPlanMetrics.budget / editedPlanMetrics.cpl) 
      : 0;
    const calculatedCheckins = Math.round(calculatedLeads * ((editedPlanMetrics.conversionToCheckin || 0) / 100));
    const calculatedRevenue = editedPlanMetrics.budget * (1 + editedPlanMetrics.romi / 100);

    const fullPlanMetrics: ProjectMetrics = {
      ...editedPlanMetrics,
      leads: calculatedLeads,
      checkins: calculatedCheckins,
      revenue: calculatedRevenue,
    };

    if (onUpdateProject) {
      onUpdateProject({
        ...project,
        planMetrics: fullPlanMetrics,
      });
    }
    setIsEditingKPI(false);
    toast.success('KPI успешно обновлены');
  };

  const handleDownloadReport = () => {
    const reportData = [
      ['Отчёт по проекту', project.name],
      ['Клиент', project.clientName],
      ['PM', project.specialistName],
      ['Источник трафика', getTrafficSourceLabel(project.trafficSource)],
      ['Статус', getStatusLabel(project.status)],
      [''],
      ['Показатель', 'Факт', 'План'],
      ['Бюджет', project.metrics.budget, project.planMetrics.budget],
      ['Лиды', project.metrics.leads, project.planMetrics.leads],
      ['Выручка', project.metrics.revenue, project.planMetrics.revenue],
      ['CPL', project.metrics.cpl, project.planMetrics.cpl],
      ['ROMI', `${project.metrics.romi}%`, `${project.planMetrics.romi}%`],
      ['Чекины', project.metrics.checkins, project.planMetrics.checkins],
      ['Показы', project.metrics.impressions, project.planMetrics.impressions],
      ['Клики', project.metrics.clicks, project.planMetrics.clicks],
      ['CPC', project.metrics.cpc, project.planMetrics.cpc],
    ];

    const csvContent = reportData.map(row => row.join(';')).join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report_${project.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Отчёт скачан');
  };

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

          {/* Diary entries (История изменений) */}
          <div className="bg-muted/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h4 className="text-sm font-medium text-foreground">Дневник гипотез</h4>
              <span className="text-xs text-muted-foreground">({projectDiaryEntries.length})</span>
            </div>
            {projectDiaryEntries.length > 0 ? (
              <div className="space-y-2">
                {projectDiaryEntries.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => setSelectedEntry(entry)}
                    className="w-full flex items-center justify-between p-3 bg-background/50 rounded-lg border border-border/50 hover:bg-background/80 hover:border-border transition-colors text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {getStatusIcon(entry.status)}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{entry.hypothesis}</p>
                        <p className="text-xs text-muted-foreground">
                          Проверка: {new Date(entry.checkDate).toLocaleDateString('ru-RU')} • {getStatusText(entry.status)}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Нет записей в дневнике</p>
            )}
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditingKPI(true)}>
              <Edit2 className="w-4 h-4 mr-2" />
              Редактировать KPI
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadReport}>
              <Download className="w-4 h-4 mr-2" />
              Скачать отчет
            </Button>
          </div>
        </div>
      </div>

      {/* Detail Modal for Diary Entry */}
      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedEntry && getStatusIcon(selectedEntry.status)}
              Детали гипотезы
            </DialogTitle>
          </DialogHeader>
          {selectedEntry && (
            <div className="space-y-4">
              <div className="bg-muted/30 rounded-lg p-4">
                <h5 className="text-xs text-muted-foreground mb-1">Гипотеза</h5>
                <p className="text-sm text-foreground">{selectedEntry.hypothesis}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-4">
                <h5 className="text-xs text-muted-foreground mb-1">Причина изменений</h5>
                <p className="text-sm text-foreground">{selectedEntry.reason}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-4">
                <h5 className="text-xs text-muted-foreground mb-1">Ожидаемый результат</h5>
                <p className="text-sm text-foreground">{selectedEntry.expectedResult}</p>
              </div>
              {selectedEntry.actualResult && (
                <div className={cn(
                  "rounded-lg p-4",
                  selectedEntry.status === 'success' ? "bg-success/10" : "bg-destructive/10"
                )}>
                  <h5 className="text-xs text-muted-foreground mb-1">Фактический результат</h5>
                  <p className="text-sm text-foreground">{selectedEntry.actualResult}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Дата создания:</span>
                  <p className="text-foreground">{new Date(selectedEntry.createdAt).toLocaleDateString('ru-RU')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Дата проверки:</span>
                  <p className="text-foreground">{new Date(selectedEntry.checkDate).toLocaleDateString('ru-RU')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Badge variant={
                  selectedEntry.status === 'success' ? 'ok' : 
                  selectedEntry.status === 'failure' ? 'urgent' : 'control'
                }>
                  {getStatusText(selectedEntry.status)}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit KPI Modal */}
      <Dialog open={isEditingKPI} onOpenChange={setIsEditingKPI}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Редактирование плановых KPI</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="planBudget">Плановый бюджет (₽)</Label>
              <Input
                id="planBudget"
                type="number"
                value={editedPlanMetrics.budget}
                onChange={(e) => setEditedPlanMetrics(prev => ({ ...prev, budget: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planCheckins">Плановые чекины (%)</Label>
              <Input
                id="planCheckins"
                type="number"
                value={editedPlanMetrics.conversionToCheckin || 0}
                onChange={(e) => setEditedPlanMetrics(prev => ({ ...prev, conversionToCheckin: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planCpl">Плановый CPL (₽)</Label>
              <Input
                id="planCpl"
                type="number"
                value={editedPlanMetrics.cpl}
                onChange={(e) => setEditedPlanMetrics(prev => ({ ...prev, cpl: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planRomi">Плановый ROMI (%)</Label>
              <Input
                id="planRomi"
                type="number"
                value={editedPlanMetrics.romi}
                onChange={(e) => setEditedPlanMetrics(prev => ({ ...prev, romi: Number(e.target.value) }))}
              />
            </div>

            {/* Auto-calculated preview */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-2">
              <p className="text-xs text-muted-foreground font-medium mb-2">Рассчитанные показатели:</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Плановые лиды:</span>
                  <p className="font-medium text-foreground">
                    {editedPlanMetrics.cpl > 0 ? Math.round(editedPlanMetrics.budget / editedPlanMetrics.cpl) : 0}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Плановые чекины:</span>
                  <p className="font-medium text-foreground">
                    {editedPlanMetrics.cpl > 0 
                      ? Math.round((editedPlanMetrics.budget / editedPlanMetrics.cpl) * ((editedPlanMetrics.conversionToCheckin || 0) / 100))
                      : 0}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Плановая выручка:</span>
                  <p className="font-medium text-foreground">
                    {formatCurrency(editedPlanMetrics.budget * (1 + editedPlanMetrics.romi / 100))}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditingKPI(false)}>
              Отмена
            </Button>
            <Button onClick={handleSaveKPI}>
              <Save className="w-4 h-4 mr-2" />
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectDetailModal;