import { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Calendar, Target, AlertTriangle } from 'lucide-react';
import { formatCurrency, formatPercent, mockProjects } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { Filters } from './FilterBar';
import SpendHistoryModal from './SpendHistoryModal';

interface SummaryCardsProps {
  filters: Filters;
}

const SummaryCards = ({ filters }: SummaryCardsProps) => {
  const [spendHistoryOpen, setSpendHistoryOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    return mockProjects.filter((project) => {
      if (filters.specialist !== 'all' && project.specialistId !== filters.specialist) {
        return false;
      }
      if (filters.source !== 'all' && project.trafficSource !== filters.source) {
        return false;
      }
      return true;
    });
  }, [filters]);

  // Calculate summary metrics
  const totalSpend = filteredProjects.reduce((sum, p) => sum + p.metrics.budget, 0);
  const totalPlanSpend = filteredProjects.reduce((sum, p) => sum + p.planMetrics.budget, 0);
  const spendPercent = totalPlanSpend > 0 ? (totalSpend / totalPlanSpend) * 100 : 0;

  // Yesterday's spend (mock)
  const yesterdaySpend = 45600;
  const dayBeforeSpend = 42300;
  const yesterdayChange = ((yesterdaySpend - dayBeforeSpend) / dayBeforeSpend) * 100;

  // Today's plan
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const currentDay = today.getDate();
  const remainingDays = daysInMonth - currentDay;
  const remainingBudget = totalPlanSpend - totalSpend;
  const dailyPlan = remainingDays > 0 ? remainingBudget / remainingDays : 0;

  // Forecast calculation: if we continue at current pace, what will be end of month result
  const avgDailySpend = currentDay > 0 ? totalSpend / currentDay : 0;
  const forecastSpend = avgDailySpend * daysInMonth;
  const forecastPercent = totalPlanSpend > 0 ? (forecastSpend / totalPlanSpend) * 100 : 0;

  // Urgent projects
  const urgentCount = filteredProjects.filter(p => p.status === 'urgent').length;

  const cards = [
    {
      id: 'total',
      title: 'Общий плановый бюджет',
      value: formatCurrency(totalPlanSpend),
      factValue: formatCurrency(totalSpend),
      factPercent: spendPercent,
      forecastPercent: forecastPercent,
      icon: DollarSign,
      gradient: 'from-primary to-chart-5',
      isBudgetCard: true,
    },
    {
      id: 'yesterday',
      title: 'Вчера',
      value: formatCurrency(yesterdaySpend),
      subtitle: 'vs позавчера',
      change: yesterdayChange,
      icon: Calendar,
      gradient: 'from-chart-2 to-emerald-400',
      trend: yesterdayChange > 0 ? 'up' : 'down',
      clickable: true,
      onClick: () => setSpendHistoryOpen(true),
    },
    {
      id: 'plan',
      title: 'План на сегодня',
      value: formatCurrency(dailyPlan),
      subtitle: `Осталось ${remainingDays} дней`,
      icon: Target,
      gradient: 'from-amber-500 to-orange-400',
    },
    {
      id: 'urgent',
      title: 'Требуют внимания',
      value: urgentCount.toString(),
      subtitle: 'проектов в статусе "Срочно"',
      icon: AlertTriangle,
      gradient: 'from-destructive to-rose-400',
      isAlert: urgentCount > 0,
    },
  ];

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          
          return (
            <div
              key={card.id}
              onClick={card.onClick}
              className={cn(
                "glass rounded-2xl p-5 relative overflow-hidden group transition-all duration-300 hover:scale-[1.02] animate-slide-up",
                card.isAlert && "border-destructive/50",
                card.clickable && "cursor-pointer"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Background gradient */}
              <div className={cn(
                "absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20 group-hover:opacity-30 transition-opacity",
                `bg-gradient-to-br ${card.gradient}`
              )} />

              <div className="relative">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    `bg-gradient-to-br ${card.gradient}`
                  )}>
                    <Icon className="w-5 h-5 text-foreground" />
                  </div>
                  
                  {card.change !== undefined && !card.isBudgetCard && (
                    <div className={cn(
                      "flex items-center gap-1 text-sm font-medium",
                      card.change > 0 ? "text-success" : card.change < 0 ? "text-destructive" : "text-muted-foreground"
                    )}>
                      {card.change > 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : card.change < 0 ? (
                        <TrendingDown className="w-4 h-4" />
                      ) : null}
                      {formatPercent(card.change)}
                    </div>
                  )}
                </div>

                {/* Budget Card - Special Layout */}
                {card.isBudgetCard ? (
                  <>
                    {/* Title */}
                    <p className="text-sm font-medium text-muted-foreground mb-1">{card.title}</p>
                    
                    {/* Main Value - Plan */}
                    <div className="mb-3">
                      <span className="text-2xl font-bold text-foreground">
                        {card.value}
                      </span>
                    </div>

                    {/* Fact */}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-muted-foreground">Факт:</span>
                      <span className="text-sm font-semibold text-chart-2">{card.factValue}</span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-1.5 bg-muted rounded-full mb-2 overflow-hidden">
                      <div 
                        className="h-full bg-chart-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(card.factPercent || 0, 100)}%` }}
                      />
                    </div>

                    {/* Forecast */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Прогноз:</span>
                      <span className={cn(
                        "text-sm font-semibold",
                        (card.forecastPercent || 0) >= 100 ? "text-success" : "text-amber-500"
                      )}>
                        {(card.forecastPercent || 0).toFixed(0)}% выполнения
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Value */}
                    <div className="mb-1">
                      <span className={cn(
                        "text-2xl font-bold text-foreground",
                        card.isAlert && "text-destructive"
                      )}>
                        {card.value}
                      </span>
                    </div>

                    {/* Title and subtitle */}
                    <p className="text-sm font-medium text-foreground mb-0.5">{card.title}</p>
                    <p className="text-xs text-muted-foreground">{card.subtitle}</p>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <SpendHistoryModal open={spendHistoryOpen} onOpenChange={setSpendHistoryOpen} />
    </>
  );
};

export default SummaryCards;
