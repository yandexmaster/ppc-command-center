import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Plus, CheckCircle2, Circle, Clock, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import AddTaskModal from './AddTaskModal';
import { useAgencySettings } from '@/hooks/useAgencySettings';

interface Task {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  dueTime?: string;
  projectName?: string;
}

const mockTasks: Task[] = [
  { id: '1', title: 'Проверить CPL по проекту "Автосалон Premium"', priority: 'high', completed: false, dueTime: '10:00', projectName: 'Автосалон Premium' },
  { id: '2', title: 'Обновить креативы в ВК для MaxGym', priority: 'high', completed: false, dueTime: '12:00', projectName: 'Фитнес MaxGym' },
  { id: '3', title: 'Созвон с клиентом "Право и Закон"', priority: 'medium', completed: false, dueTime: '14:00', projectName: 'Юридические услуги' },
  { id: '4', title: 'Анализ конкурентов по стоматологии', priority: 'medium', completed: true, projectName: 'Стоматология Smile' },
  { id: '5', title: 'Подготовить недельный отчет', priority: 'low', completed: false, dueTime: '18:00' },
];

const aiSuggestions = [
  { title: 'Срочно: CPL по MaxGym вырос на 216%', priority: 'high' },
  { title: 'Проверить бюджет: расход по "Стоматология" отстает от плана', priority: 'medium' },
  { title: 'Гипотеза #1 готова к проверке', priority: 'low' },
];

const TasksView = () => {
  const { aiAssistantsEnabled } = useAgencySettings();
  const [tasks, setTasks] = useState(mockTasks);
  const [isGenerating, setIsGenerating] = useState(false);
  const [addTaskOpen, setAddTaskOpen] = useState(false);

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const addTask = (task: Task) => {
    setTasks([task, ...tasks]);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-destructive';
      case 'medium': return 'text-warning';
      case 'low': return 'text-muted-foreground';
      default: return 'text-muted-foreground';
    }
  };

  const handleGenerateAgenda = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsGenerating(false);
  };

  return (
    <>
      <div className={cn("grid gap-6", aiAssistantsEnabled ? "lg:grid-cols-3" : "lg:grid-cols-1")}>
        {/* Main tasks list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">Мои задачи</h2>
              <p className="text-sm text-muted-foreground">{tasks.filter(t => !t.completed).length} активных</p>
            </div>
            <Button onClick={() => setAddTaskOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Добавить
            </Button>
          </div>

          <div className="space-y-2">
            {tasks.map((task, index) => (
              <div
                key={task.id}
                className={cn(
                  "glass rounded-xl p-4 flex items-start gap-4 transition-all duration-200 animate-slide-up",
                  task.completed && "opacity-60"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <button
                  onClick={() => toggleTask(task.id)}
                  className={cn(
                    "mt-0.5 transition-colors",
                    task.completed ? "text-success" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <p className={cn(
                    "font-medium text-foreground",
                    task.completed && "line-through text-muted-foreground"
                  )}>
                    {task.title}
                  </p>
                  {task.projectName && (
                    <p className="text-sm text-muted-foreground mt-1">{task.projectName}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {task.dueTime && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {task.dueTime}
                    </div>
                  )}
                  <Star className={cn("w-4 h-4", getPriorityColor(task.priority))} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Agenda sidebar */}
        {aiAssistantsEnabled && (
          <div className="space-y-4">
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">AI Ассистент</h3>
                  <p className="text-sm text-muted-foreground">Повестка дня</p>
                </div>
              </div>

              <Button 
                onClick={handleGenerateAgenda}
                disabled={isGenerating}
                className="w-full mb-4"
                variant="outline"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin mr-2" />
                    Генерация...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Сгенерировать повестку
                  </>
                )}
              </Button>

              <div className="space-y-3">
                {aiSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg bg-muted/50 border border-border/50 hover:border-primary/30 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-2">
                      <Star className={cn("w-4 h-4 mt-0.5 shrink-0", getPriorityColor(suggestion.priority))} />
                      <p className="text-sm text-foreground">{suggestion.title}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button variant="ghost" className="w-full mt-4 text-muted-foreground">
                Отправить в Telegram
              </Button>
            </div>
          </div>
        )}
      </div>

      <AddTaskModal 
        open={addTaskOpen} 
        onOpenChange={setAddTaskOpen}
        onAddTask={addTask}
      />
    </>
  );
};

export default TasksView;
