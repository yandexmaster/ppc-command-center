import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, CheckSquare, FileText, Zap, Target, Users, Paperclip } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import AddChecklistModal from './AddChecklistModal';

interface AttachedFile {
  id: string;
  file: File;
  name: string;
  size: number;
}

interface Checklist {
  id: string;
  title: string;
  category: string;
  files: AttachedFile[];
  icon: any;
}

const mockChecklists: Checklist[] = [
  {
    id: '1',
    title: 'Запуск новой кампании в Яндекс.Директ',
    category: 'Яндекс',
    files: [],
    icon: Target,
  },
  {
    id: '2',
    title: 'Аудит рекламного аккаунта',
    category: 'Общее',
    files: [],
    icon: FileText,
  },
  {
    id: '3',
    title: 'Оптимизация кампаний в Google Ads',
    category: 'Google',
    files: [],
    icon: Zap,
  },
  {
    id: '4',
    title: 'Настройка таргета ВКонтакте',
    category: 'VK',
    files: [],
    icon: Users,
  },
  {
    id: '5',
    title: 'Ежедневный чек-лист специалиста',
    category: 'Ежедневно',
    files: [],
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

            return (
              <div
                key={checklist.id}
                className="glass rounded-2xl p-6 cursor-pointer transition-all duration-200 hover:scale-[1.02] animate-slide-up group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-primary/20">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <Badge variant={getCategoryColor(checklist.category) as any}>
                    {checklist.category}
                  </Badge>
                </div>

                <h3 className="font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {checklist.title}
                </h3>

                {checklist.files && checklist.files.length > 0 && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Paperclip className="w-4 h-4" />
                    <span>{checklist.files.length} файл(ов)</span>
                  </div>
                )}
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
