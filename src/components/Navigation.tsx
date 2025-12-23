import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  CheckSquare, 
  BookOpen, 
  Calendar, 
  ClipboardList, 
  MessageCircle 
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type TabType = 'dashboard' | 'tasks' | 'diary' | 'calendar' | 'checklists' | 'telegram';

interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const tabs = [
  { id: 'dashboard' as TabType, label: 'Дашборд', icon: LayoutDashboard },
  { id: 'tasks' as TabType, label: 'Задачи', icon: CheckSquare },
  { id: 'diary' as TabType, label: 'Дневник', icon: BookOpen },
  { id: 'calendar' as TabType, label: 'Календарь', icon: Calendar },
  { id: 'checklists' as TabType, label: 'Чек-листы', icon: ClipboardList },
  { id: 'telegram' as TabType, label: 'Telegram', icon: MessageCircle },
];

const Navigation = ({ activeTab, onTabChange }: NavigationProps) => {
  return (
    <nav className="border-b border-border bg-card/50 sticky top-16 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-hide">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <Button
                key={tab.id}
                variant="ghost"
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </Button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
