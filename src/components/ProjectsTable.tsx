import { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  ChevronRight, 
  FileText, 
  TrendingUp, 
  TrendingDown,
  MoreHorizontal 
} from 'lucide-react';
import { Project } from '@/types';
import { mockProjects, formatCurrency, formatNumber, getTrafficSourceLabel, getStatusLabel } from '@/data/mockData';
import { cn } from '@/lib/utils';
import ProjectDetailModal from './ProjectDetailModal';
import { Filters } from './FilterBar';

interface ProjectsTableProps {
  filters: Filters;
}

const ProjectsTable = ({ filters }: ProjectsTableProps) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filteredProjects = useMemo(() => {
    return mockProjects.filter((project) => {
      // Filter by specialist
      if (filters.specialist !== 'all' && project.specialistId !== filters.specialist) {
        return false;
      }
      // Filter by source
      if (filters.source !== 'all' && project.trafficSource !== filters.source) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const getCplStatus = (actual: number, plan: number) => {
    const diff = ((actual - plan) / plan) * 100;
    if (diff > 20) return 'destructive';
    if (diff > 10) return 'warning';
    return 'success';
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'ok': return 'ok';
      case 'control': return 'control';
      case 'urgent': return 'urgent';
      default: return 'default';
    }
  };

  const getSourceVariant = (source: string) => {
    switch (source) {
      case 'yandex': return 'yandex';
      case 'google': return 'google';
      case 'vk': return 'vk';
      case 'telegram': return 'telegram';
      default: return 'default';
    }
  };

  return (
    <>
      <div className="glass rounded-2xl overflow-hidden animate-slide-up" style={{ animationDelay: '400ms' }}>
        {/* Table header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Проекты</h2>
            <p className="text-sm text-muted-foreground">{filteredProjects.length} из {mockProjects.length} кампаний</p>
          </div>
          <Button variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-2" />
            Экспорт
          </Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Проект</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Источник</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Статус</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Расход</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Лиды</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">CPL</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">ROMI</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Отчет</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-muted-foreground">
                    Нет проектов, соответствующих фильтрам
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project, index) => {
                  const cplStatus = getCplStatus(project.metrics.cpl, project.planMetrics.cpl);
                  const hasReportToday = project.lastReportDate === '2024-01-15';
                  
                  return (
                    <tr 
                      key={project.id}
                      onClick={() => setSelectedProject(project)}
                      className={cn(
                        "border-b border-border/50 hover:bg-muted/30 cursor-pointer transition-colors group",
                        index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                      )}
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {project.name}
                          </p>
                          <p className="text-sm text-muted-foreground">{project.specialistName}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={getSourceVariant(project.trafficSource)}>
                          {getTrafficSourceLabel(project.trafficSource)}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={getStatusVariant(project.status)}>
                          {getStatusLabel(project.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div>
                          <p className="font-medium text-foreground">{formatCurrency(project.metrics.budget)}</p>
                          <p className="text-xs text-muted-foreground">
                            {((project.metrics.budget / project.planMetrics.budget) * 100).toFixed(0)}% плана
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span className="font-medium text-foreground">{formatNumber(project.metrics.leads)}</span>
                          {project.metrics.leads >= project.planMetrics.leads ? (
                            <TrendingUp className="w-4 h-4 text-success" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-destructive" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className={cn(
                          "font-medium",
                          cplStatus === 'destructive' && "text-destructive",
                          cplStatus === 'warning' && "text-warning",
                          cplStatus === 'success' && "text-success"
                        )}>
                          {formatCurrency(project.metrics.cpl)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className={cn(
                          "font-medium",
                          project.metrics.romi >= 100 ? "text-success" : "text-destructive"
                        )}>
                          {project.metrics.romi}%
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className={cn(
                          "w-3 h-3 rounded-full mx-auto",
                          hasReportToday ? "bg-success animate-pulse-subtle" : "bg-muted-foreground/30"
                        )} />
                      </td>
                      <td className="px-4 py-4">
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProject && (
        <ProjectDetailModal 
          project={selectedProject} 
          onClose={() => setSelectedProject(null)} 
        />
      )}
    </>
  );
};

export default ProjectsTable;
