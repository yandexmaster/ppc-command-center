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

interface AddReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddReportModal = ({ open, onOpenChange }: AddReportModalProps) => {
  const [projectId, setProjectId] = useState('');
  const [impressions, setImpressions] = useState('');
  const [clicks, setClicks] = useState('');
  const [spend, setSpend] = useState('');
  const [leads, setLeads] = useState('');
  const [revenue, setRevenue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!projectId) {
      toast.error('Выберите проект');
      return;
    }
    if (!impressions || !clicks || !spend) {
      toast.error('Заполните обязательные поля');
      return;
    }

    // Here you would normally send this to the backend
    toast.success('Отчёт добавлен');

    // Reset
    setProjectId('');
    setImpressions('');
    setClicks('');
    setSpend('');
    setLeads('');
    setRevenue('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] glass">
        <DialogHeader>
          <DialogTitle>Добавить отчёт</DialogTitle>
          <DialogDescription>
            Введите данные ежедневного отчёта
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Проект *</Label>
            <Select value={projectId} onValueChange={setProjectId}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите проект" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Автосалон Premium</SelectItem>
                <SelectItem value="2">Стоматология Smile</SelectItem>
                <SelectItem value="3">Фитнес MaxGym</SelectItem>
                <SelectItem value="4">Юридические услуги</SelectItem>
                <SelectItem value="5">Доставка еды FastFood</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="impressions">Показы *</Label>
              <Input
                id="impressions"
                type="number"
                min="0"
                value={impressions}
                onChange={(e) => setImpressions(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clicks">Клики *</Label>
              <Input
                id="clicks"
                type="number"
                min="0"
                value={clicks}
                onChange={(e) => setClicks(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="spend">Расход (₽) *</Label>
              <Input
                id="spend"
                type="number"
                min="0"
                value={spend}
                onChange={(e) => setSpend(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="leads">Лиды</Label>
              <Input
                id="leads"
                type="number"
                min="0"
                value={leads}
                onChange={(e) => setLeads(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="revenue">Выручка (₽)</Label>
            <Input
              id="revenue"
              type="number"
              min="0"
              value={revenue}
              onChange={(e) => setRevenue(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit">Сохранить</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddReportModal;
