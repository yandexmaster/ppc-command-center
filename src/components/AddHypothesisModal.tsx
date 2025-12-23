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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { DiaryEntry } from '@/types';

interface AddHypothesisModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (entry: DiaryEntry) => void;
}

const AddHypothesisModal = ({ open, onOpenChange, onAdd }: AddHypothesisModalProps) => {
  const [hypothesis, setHypothesis] = useState('');
  const [reason, setReason] = useState('');
  const [expectedResult, setExpectedResult] = useState('');
  const [checkDate, setCheckDate] = useState('');
  const [projectId, setProjectId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!hypothesis.trim()) {
      toast.error('Введите гипотезу');
      return;
    }
    if (!reason.trim()) {
      toast.error('Укажите причину');
      return;
    }
    if (!expectedResult.trim()) {
      toast.error('Укажите ожидаемый результат');
      return;
    }
    if (!checkDate) {
      toast.error('Укажите дату проверки');
      return;
    }

    const newEntry: DiaryEntry = {
      id: Date.now().toString(),
      projectId: projectId || '1',
      hypothesis: hypothesis.trim(),
      reason: reason.trim(),
      expectedResult: expectedResult.trim(),
      checkDate,
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0],
    };

    onAdd(newEntry);
    toast.success('Гипотеза добавлена');

    // Reset
    setHypothesis('');
    setReason('');
    setExpectedResult('');
    setCheckDate('');
    setProjectId('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] glass">
        <DialogHeader>
          <DialogTitle>Новая гипотеза</DialogTitle>
          <DialogDescription>
            Добавьте гипотезу для тестирования
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="hypothesis">Гипотеза *</Label>
            <Textarea
              id="hypothesis"
              value={hypothesis}
              onChange={(e) => setHypothesis(e.target.value)}
              placeholder="Что хотите протестировать?"
              maxLength={500}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Причина *</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Почему решили это тестировать?"
              maxLength={300}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expectedResult">Ожидаемый результат *</Label>
            <Input
              id="expectedResult"
              value={expectedResult}
              onChange={(e) => setExpectedResult(e.target.value)}
              placeholder="Какой результат ожидаете?"
              maxLength={200}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="checkDate">Дата проверки *</Label>
            <Input
              id="checkDate"
              type="date"
              value={checkDate}
              onChange={(e) => setCheckDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Проект</Label>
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

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit">Добавить</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddHypothesisModal;
