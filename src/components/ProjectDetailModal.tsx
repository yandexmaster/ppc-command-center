import { X, TrendingUp, TrendingDown, Download, Edit2, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Project } from '@/types';
import { formatCurrency, formatNumber, getTrafficSourceLabel, getStatusLabel } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
}

// Mock chart data
const chartData = [
  { date: '01.01', cpl: 3200, romi: 380 },
  { date: '02.01', cpl: 3400, romi: 350 },
  { date: '03.01', cpl: 3100, romi: 420 },
  { date: '04.01', cpl: 3600, romi: 310 },
  { date: '05.01', cpl: 3300, romi: 390 },
  { date: '06.01', cpl: 3500, romi: 360 },
  { date: '07.01', cpl: 3200, romi: 410 },
  { date: '08.01', cpl: 3400, romi: 380 },
  { date: '09.01', cpl: 3100, romi: 440 },
  { date: '10.01', cpl: 3550, romi: 350 },
  { date: '11.01', cpl: 3450, romi: 370 },
  { date: '12.01', cpl: 3250, romi: 400 },
  { date: '13.01', cpl: 3350, romi: 390 },
  { date: '14.01', cpl: 3500, romi: 360 },
  { date: '15.01', cpl: 3543, romi: 420 },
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

  const metrics = [
    { label: 'Расход', value: formatCurrency(project.metrics.budget), plan: formatCurrency(project.planMetrics.budget), percent: (project.metrics.budget / project.planMetrics.budget) * 100 },
    { label: 'Лиды', value: formatNumber(project.metrics.leads), plan: formatNumber(project.planMetrics.leads), percent: (project.metrics.leads / project.planMetrics.leads) * 100 },
    { label: 'Выручка', value: formatCurrency(project.metrics.revenue), plan: formatCurrency(project.planMetrics.revenue), percent: (project.metrics.revenue / project.planMetrics.revenue) * 100 },
    { label: 'CPL', value: formatCurrency(project.metrics.cpl), plan: formatCurrency(project.planMetrics.cpl), percent: (project.planMetrics.cpl / project.metrics.cpl) * 100, inverse: true },
    { label: 'ROMI', value: `${project.metrics.romi}%`, plan: `${project.planMetrics.romi}%`, percent: (project.metrics.romi / project.planMetrics.romi) * 100 },
    { label: 'CPC', value: formatCurrency(project.metrics.cpc), plan: formatCurrency(project.planMetrics.cpc), percent: (project.planMetrics.cpc / project.metrics.cpc) * 100, inverse: true },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto glass rounded-2xl animate-scale-in">
        {/* Header */}
        <div className="sticky top-0 z-10 glass border-b border-border px-6 py-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl font-bold text-foreground">{project.name}</h2>
              <Badge variant={getStatusVariant(project.status)}>
                {getStatusLabel(project.status)}
              </Badge>
            </div>
            <p className="text-muted-foreground">{project.clientName} • {project.specialistName}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Quick actions */}
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm">
              <Edit2 className="w-4 h-4 mr-2" />
              Редактировать KPI
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Скачать отчет
            </Button>
            <Button variant="outline" size="sm" className="text-warning border-warning/50 hover:bg-warning/10">
              <Archive className="w-4 h-4 mr-2" />
              Архивировать
            </Button>
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {metrics.map((metric) => {
              const isGood = metric.inverse ? metric.percent >= 100 : metric.percent >= 100;
              return (
                <div key={metric.label} className="bg-muted/30 rounded-xl p-4">
                  <p className="text-sm text-muted-foreground mb-1">{metric.label}</p>
                  <p className="text-xl font-bold text-foreground mb-1">{metric.value}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">План: {metric.plan}</span>
                    <span className={cn(
                      "text-xs font-medium flex items-center gap-1",
                      isGood ? "text-success" : "text-destructive"
                    )}>
                      {isGood ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {metric.percent.toFixed(0)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* CPL Chart */}
            <div className="bg-muted/30 rounded-xl p-4">
              <h3 className="font-semibold text-foreground mb-4">Динамика CPL</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="cplGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="cpl" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      fill="url(#cplGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* ROMI Chart */}
            <div className="bg-muted/30 rounded-xl p-4">
              <h3 className="font-semibold text-foreground mb-4">Динамика ROMI</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="romiGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="romi" 
                      stroke="hsl(var(--success))" 
                      strokeWidth={2}
                      fill="url(#romiGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Additional stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted/30 rounded-xl">
              <p className="text-2xl font-bold text-foreground">{formatNumber(project.metrics.impressions)}</p>
              <p className="text-sm text-muted-foreground">Показы</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-xl">
              <p className="text-2xl font-bold text-foreground">{formatNumber(project.metrics.clicks)}</p>
              <p className="text-sm text-muted-foreground">Клики</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-xl">
              <p className="text-2xl font-bold text-foreground">{((project.metrics.clicks / project.metrics.impressions) * 100).toFixed(2)}%</p>
              <p className="text-sm text-muted-foreground">CTR</p>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-xl">
              <p className="text-2xl font-bold text-foreground">{formatNumber(project.metrics.checkins)}</p>
              <p className="text-sm text-muted-foreground">Чекины</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailModal;
