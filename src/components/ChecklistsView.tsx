import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, CheckSquare, FileText, Zap, Target, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import AddChecklistModal from './AddChecklistModal';

interface Checklist {
  id: string;
  title: string;
  category: string;
  items: number;
  completed: number;
  icon: any;
}

const mockChecklists: Checklist[] = [
  {
    id: '1',
    title: 'Запуск новой кампании в Яндекс.Директ',
    category: 'Яндекс',
    items: 12,
    completed: 8,
    icon: Target,
  },
  {
    id: '2',
    title: 'Аудит рекламного аккаунта',
    category: 'Общее',
    items: 24,
    completed: 24,
    icon: FileText,
  },
  {
    id: '3',
    title: 'Оптимизация кампаний в Google Ads',
    category: 'Google',
    items: 15,
    completed: 10,
    icon: Zap,
  },
  {
    id: '4',
    title: 'Настройка таргета ВКонтакте',
    category: 'VK',
    items: 18,
    completed: 0,
    icon: Users,
  },
  {
    id: '5',
    title: 'Ежедневный чек-лист специалиста',
    category: 'Ежедневно',
    items: 8,
    completed: 5,
    icon: CheckSquare,
  },
];

const ChecklistsView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [checklists, setChecklists] = useState<Checklist[]>(mockChecklists);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const addChecklist = (checklist: Checklist) => {
    setChecklists([checklist, ...checklists]);
  };

  const filteredChecklists = checklists.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Яндекс': return 'yandex';
      case 'Google': return 'google';
      case 'VK': return 'vk';
      default: return 'secondary';
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">База знаний</h2>
            <p className="text-sm text-muted-foreground">Чек-листы и инструкции</p>
          </div>
          <Button onClick={() => setAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Создать чек-лист
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Поиск по чек-листам..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12 bg-card border-border"
          />
        </div>

        {/* Checklists grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChecklists.map((checklist, index) => {
            const Icon = checklist.icon;
            const progress = (checklist.completed / checklist.items) * 100;
            const isComplete = progress === 100;

            return (
              <div
                key={checklist.id}
                className={cn(
                  "glass rounded-2xl p-6 cursor-pointer transition-all duration-200 hover:scale-[1.02] animate-slide-up group",
                  isComplete && "border-success/30"
                )}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center",
                    isComplete ? "bg-success/20" : "bg-primary/20"
                  )}>
                    <Icon className={cn(
                      "w-6 h-6",
                      isComplete ? "text-success" : "text-primary"
                    )} />
                  </div>
                  <Badge variant={getCategoryColor(checklist.category) as any}>
                    {checklist.category}
                  </Badge>
                </div>

                <h3 className="font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {checklist.title}
                </h3>

                {/* Progress bar */}
                <div className="mb-2">
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        isComplete ? "bg-success" : "bg-primary"
                      )}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {checklist.completed} из {checklist.items} пунктов
                  </span>
                  <span className={cn(
                    "font-medium",
                    isComplete ? "text-success" : "text-foreground"
                  )}>
                    {progress.toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {filteredChecklists.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Чек-листы не найдены</p>
          </div>
        )}
      </div>

      <AddChecklistModal 
        open={addModalOpen} 
        onOpenChange={setAddModalOpen}
        onAdd={addChecklist}
      />
    </>
  );
};

export default ChecklistsView;
