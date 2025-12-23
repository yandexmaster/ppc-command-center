import { useState, useEffect } from 'react';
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

interface Event {
  id: string;
  title: string;
  time: string;
  duration: string;
  type: 'meeting' | 'client' | 'review' | 'training' | 'task';
  comment?: string;
}

interface AddEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (event: Event) => void;
  onUpdate?: (event: Event) => void;
  editingEvent?: Event | null;
}

const AddEventModal = ({ open, onOpenChange, onAdd, onUpdate, editingEvent }: AddEventModalProps) => {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('30мин');
  const [type, setType] = useState<'meeting' | 'client' | 'review' | 'training' | 'task'>('meeting');
  const [comment, setComment] = useState('');

  const isEditing = !!editingEvent;

  useEffect(() => {
    if (editingEvent) {
      setTitle(editingEvent.title);
      setTime(editingEvent.time);
      setDuration(editingEvent.duration);
      setType(editingEvent.type);
      setComment(editingEvent.comment || '');
    } else {
      setTitle('');
      setTime('');
      setDuration('30мин');
      setType('meeting');
      setComment('');
    }
  }, [editingEvent, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Введите название события');
      return;
    }
    if (!time) {
      toast.error('Укажите время');
      return;
    }

    const eventData: Event = {
      id: editingEvent?.id || Date.now().toString(),
      title: title.trim(),
      time,
      duration,
      type,
      comment: comment.trim() || undefined,
    };

    if (isEditing && onUpdate) {
      onUpdate(eventData);
      toast.success('Событие обновлено');
    } else {
      onAdd(eventData);
      toast.success('Событие добавлено');
    }

    // Reset
    setTitle('');
    setTime('');
    setDuration('30мин');
    setType('meeting');
    setComment('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Редактировать событие' : 'Новое событие'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Измените данные события' : 'Добавьте событие в календарь'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Название *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Название события"
              maxLength={100}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="time">Время *</Label>
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Длительность</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15мин">15 минут</SelectItem>
                  <SelectItem value="30мин">30 минут</SelectItem>
                  <SelectItem value="1ч">1 час</SelectItem>
                  <SelectItem value="2ч">2 часа</SelectItem>
                  <SelectItem value="3ч">3 часа</SelectItem>
                  <SelectItem value="бессрочно">Бессрочно</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Тип события</Label>
            <Select value={type} onValueChange={(v) => setType(v as any)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="meeting">Встреча</SelectItem>
                <SelectItem value="client">С клиентом</SelectItem>
                <SelectItem value="review">Ревью</SelectItem>
                <SelectItem value="training">Обучение</SelectItem>
                <SelectItem value="task">Задача</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Комментарий</Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Дополнительная информация..."
              maxLength={500}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit">{isEditing ? 'Сохранить' : 'Добавить'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddEventModal;
