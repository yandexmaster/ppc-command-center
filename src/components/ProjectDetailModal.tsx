import { X, TrendingUp, TrendingDown, Download, Edit2, Archive, Trash2, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Project } from '@/types';
import { formatCurrency, formatNumber, getTrafficSourceLabel, getStatusLabel } from '@/data/mockData';
import { cn } from '@/lib/utils';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
}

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
        <div className="p-6 space-y-6">
          {/* Row 1: Main metrics (5 columns) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Показы</p>
              <p className="text-xl font-bold text-foreground">{formatNumber(project.metrics.impressions)}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Клики</p>
              <p className="text-xl font-bold text-foreground">{formatNumber(project.metrics.clicks)}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">CPC</p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(project.metrics.cpc)}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Выручка</p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(project.metrics.revenue)}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Бюджет (расход)</p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(project.metrics.budget)}</p>
            </div>
          </div>

          {/* Row 2: Planning metrics (5 columns) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Плановый бюджет</p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(project.planMetrics.budget)}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">ROMI</p>
              <p className="text-xl font-bold text-success">{project.metrics.romi}%</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Источник</p>
              <p className="text-xl font-bold text-foreground">{getTrafficSourceLabel(project.trafficSource)}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">CPL</p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(project.metrics.cpl)}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Плановый CPL</p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(project.planMetrics.cpl)}</p>
            </div>
          </div>

          {/* Row 3: Conversion funnel (4 columns) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Кол-во лидов</p>
              <p className="text-xl font-bold text-foreground">{formatNumber(project.metrics.leads)}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Заказы</p>
              <p className="text-xl font-bold text-foreground">{formatNumber(project.metrics.orders || Math.round(project.metrics.leads * 0.9))}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Оплаты</p>
              <p className="text-xl font-bold text-foreground">{formatNumber(project.metrics.payments || Math.round(project.metrics.leads * 0.88))}</p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Конверсия в чекин</p>
              <p className="text-xl font-bold text-foreground">{conversionToCheckin.toFixed(1)}%</p>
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
