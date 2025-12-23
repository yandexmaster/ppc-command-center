import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { CheckSquare, Target, FileText, Zap, Users } from 'lucide-react';

interface Checklist {
  id: string;
  title: string;
  category: string;
  items: number;
  completed: number;
  icon: any;
}

interface AddChecklistModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (checklist: Checklist) => void;
}

const iconMap: Record<string, any> = {
  'Яндекс': Target,
  'Google': Zap,
  'VK': Users,
  'Общее': FileText,
  'Ежедневно': CheckSquare,
};

const AddChecklistModal = ({ open, onOpenChange, onAdd }: AddChecklistModalProps) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Общее');
  const [itemsCount, setItemsCount] = useState('10');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Введите название чек-листа');
      return;
    }

    const newChecklist: Checklist = {
      id: Date.now().toString(),
      title: title.trim(),
      category,
      items: parseInt(itemsCount) || 10,
      completed: 0,
      icon: iconMap[category] || FileText,
    };

    onAdd(newChecklist);
    toast.success('Чек-лист создан');

    // Reset
    setTitle('');
    setCategory('Общее');
    setItemsCount('10');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass">
        <DialogHeader>
          <DialogTitle>Новый чек-лист</DialogTitle>
          <DialogDescription>
            Создайте шаблон чек-листа
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Название *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Название чек-листа"
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label>Категория</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Яндекс">Яндекс</SelectItem>
                <SelectItem value="Google">Google</SelectItem>
                <SelectItem value="VK">VK</SelectItem>
                <SelectItem value="Общее">Общее</SelectItem>
                <SelectItem value="Ежедневно">Ежедневно</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="itemsCount">Количество пунктов</Label>
            <Input
              id="itemsCount"
              type="number"
              min="1"
              max="100"
              value={itemsCount}
              onChange={(e) => setItemsCount(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit">Создать</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddChecklistModal;
