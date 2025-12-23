import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Sparkles, CheckCircle, XCircle, Clock, Lightbulb } from 'lucide-react';
import { mockDiaryEntries, mockProjects } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { DiaryEntry } from '@/types';
import AddHypothesisModal from './AddHypothesisModal';
import { toast } from 'sonner';
import { useAgencySettings } from '@/hooks/useAgencySettings';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type FilterType = 'all' | 'success' | 'failure' | 'pending';

const DiaryView = () => {
  const { aiAssistantsEnabled } = useAgencySettings();
  const [entries, setEntries] = useState<DiaryEntry[]>(mockDiaryEntries);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');

  const addEntry = (entry: DiaryEntry) => {
    setEntries([entry, ...entries]);
  };

  const updateStatus = (id: string, status: 'success' | 'failure', actualResult?: string) => {
    setEntries(entries.map(e => 
      e.id === id 
        ? { ...e, status, actualResult: actualResult || (status === 'success' ? 'Гипотеза подтверждена' : 'Гипотеза не подтверждена') }
        : e
    ));
    toast.success(status === 'success' ? 'Гипотеза отмечена как успешная' : 'Гипотеза отмечена как неудачная');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'failure':
        return <XCircle className="w-5 h-5 text-destructive" />;
      default:
        return <Clock className="w-5 h-5 text-warning" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'success': return 'Успешно';
      case 'failure': return 'Неудачно';
      default: return 'Ожидание';
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'success': return 'success';
      case 'failure': return 'urgent';
      default: return 'warning';
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsAnalyzing(false);
    toast.success('Анализ завершён');
  };

  // Filter by project first, then by status
  const projectFilteredEntries = projectFilter === 'all'
    ? entries
    : entries.filter(e => e.projectId === projectFilter);

  const stats = {
    total: projectFilteredEntries.length,
    success: projectFilteredEntries.filter(e => e.status === 'success').length,
    failure: projectFilteredEntries.filter(e => e.status === 'failure').length,
    pending: projectFilteredEntries.filter(e => e.status === 'pending').length,
  };

  const filteredEntries = filter === 'all' 
    ? projectFilteredEntries 
    : projectFilteredEntries.filter(e => e.status === filter);

  const getProjectName = (projectId: string) => {
    return mockProjects.find(p => p.id === projectId)?.name || 'Неизвестный проект';
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">Дневник гипотез</h2>
            <p className="text-sm text-muted-foreground">Тестируйте и фиксируйте результаты</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Select value={projectFilter} onValueChange={setProjectFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Все проекты" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все проекты</SelectItem>
                {mockProjects.map(project => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {aiAssistantsEnabled && (
              <Button variant="outline" onClick={handleAnalyze} disabled={isAnalyzing}>
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin mr-2" />
                    Анализ...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    AI Анализ
                  </>
                )}
              </Button>
            )}
            <Button onClick={() => setAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Новая гипотеза
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <button 
            onClick={() => setFilter('all')}
            className={cn(
              "glass rounded-xl p-4 text-center transition-all hover:scale-105",
              filter === 'all' && "ring-2 ring-primary"
            )}
          >
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            <p className="text-sm text-muted-foreground">Всего</p>
          </button>
          <button 
            onClick={() => setFilter('success')}
            className={cn(
              "glass rounded-xl p-4 text-center transition-all hover:scale-105",
              filter === 'success' && "ring-2 ring-success"
            )}
          >
            <p className="text-2xl font-bold text-success">{stats.success}</p>
            <p className="text-sm text-muted-foreground">Успешных</p>
          </button>
          <button 
            onClick={() => setFilter('failure')}
            className={cn(
              "glass rounded-xl p-4 text-center transition-all hover:scale-105",
              filter === 'failure' && "ring-2 ring-destructive"
            )}
          >
            <p className="text-2xl font-bold text-destructive">{stats.failure}</p>
            <p className="text-sm text-muted-foreground">Неудачных</p>
          </button>
          <button 
            onClick={() => setFilter('pending')}
            className={cn(
              "glass rounded-xl p-4 text-center transition-all hover:scale-105",
              filter === 'pending' && "ring-2 ring-warning"
            )}
          >
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
            <p className="text-sm text-muted-foreground">Ожидают</p>
          </button>
        </div>

        {/* Entries list */}
        <div className="space-y-4">
          {filteredEntries.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center">
              <p className="text-muted-foreground">Нет записей для выбранного фильтра</p>
            </div>
          ) : (
            filteredEntries.map((entry, index) => (
            <div
              key={entry.id}
              className="glass rounded-2xl p-6 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    {getStatusIcon(entry.status)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{entry.hypothesis}</h3>
                    <p className="text-sm text-primary/80 mt-1">{getProjectName(entry.projectId)}</p>
                    <p className="text-sm text-muted-foreground">Проверка: {entry.checkDate}</p>
                  </div>
                </div>
                <Badge variant={getStatusVariant(entry.status) as any}>
                  {getStatusLabel(entry.status)}
                </Badge>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Причина</p>
                  <p className="text-sm text-foreground">{entry.reason}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Ожидание</p>
                  <p className="text-sm text-foreground">{entry.expectedResult}</p>
                </div>
              </div>

              {entry.actualResult && (
                <div className={cn(
                  "p-3 rounded-lg",
                  entry.status === 'success' ? "bg-success/10 border border-success/20" : "bg-destructive/10 border border-destructive/20"
                )}>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Фактический результат</p>
                  <p className={cn(
                    "text-sm",
                    entry.status === 'success' ? "text-success" : "text-destructive"
                  )}>
                    {entry.actualResult}
                  </p>
                </div>
              )}

              {entry.status === 'pending' && (
                <div className="flex gap-3 mt-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 border-success/50 text-success hover:bg-success/10"
                    onClick={() => updateStatus(entry.id, 'success')}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Успешно
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 border-destructive/50 text-destructive hover:bg-destructive/10"
                    onClick={() => updateStatus(entry.id, 'failure')}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Неудачно
                  </Button>
                </div>
              )}
            </div>
          ))
          )}
        </div>

        {/* AI Insights */}
        {aiAssistantsEnabled && (
          <div className="glass rounded-2xl p-6 border-primary/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">AI Инсайты</h3>
                <p className="text-sm text-muted-foreground">На основе анализа гипотез</p>
              </div>
            </div>
            <div className="p-4 rounded-lg bg-muted/30">
              <p className="text-sm text-foreground">
                💡 <strong>Паттерн обнаружен:</strong> Гипотезы связанные с креативами в ВКонтакте имеют 
                успешность 67%, в то время как изменения ставок показывают успешность 82%. 
                Рекомендуем сфокусироваться на оптимизации ставок.
              </p>
            </div>
          </div>
        )}
      </div>

      <AddHypothesisModal 
        open={addModalOpen} 
        onOpenChange={setAddModalOpen}
        onAdd={addEntry}
      />
    </>
  );
};

export default DiaryView;
