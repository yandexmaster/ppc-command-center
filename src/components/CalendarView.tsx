import { useState } from 'react';
import { Calendar, Clock, Video, Pencil, Trash2, CheckSquare, MessageSquare, CalendarDays, FileText, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AddEventModal from './AddEventModal';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface Event {
  id: string;
  title: string;
  time: string;
  duration: string;
  type: 'meeting' | 'client' | 'review' | 'training' | 'task';
  comment?: string;
}

interface UpcomingEvent {
  id: string;
  date: string;
  event: string;
  type: 'deadline' | 'hypothesis' | 'report';
  description?: string;
  project?: string;
}

const mockEvents: Event[] = [
  { id: '1', title: 'Планерка команды', time: '09:00', duration: '1ч', type: 'meeting' },
  { id: '2', title: 'Созвон с ООО Автомир', time: '11:00', duration: '30мин', type: 'client', comment: 'Обсудить новую рекламную кампанию' },
  { id: '3', title: 'Разбор метрик недели', time: '14:00', duration: '2ч', type: 'review' },
  { id: '4', title: 'Обучение: новые фичи Яндекс.Директ', time: '16:00', duration: '1ч', type: 'training' },
  { id: '5', title: 'Подготовить отчёт', time: '17:00', duration: '1ч', type: 'task', comment: 'Для клиента MaxGym' },
];

const upcomingDates: UpcomingEvent[] = [
  { 
    id: '1', 
    date: '17 янв', 
    event: 'Дедлайн: отчет для MaxGym', 
    type: 'deadline',
    description: 'Необходимо подготовить полный отчёт по рекламной кампании за декабрь, включая анализ метрик и рекомендации.',
    project: 'MaxGym'
  },
  { 
    id: '2', 
    date: '18 янв', 
    event: 'Проверка гипотезы #2', 
    type: 'hypothesis',
    description: 'Проверить гипотезу об увеличении конверсии при изменении заголовков объявлений.',
    project: 'АвтоМир'
  },
  { 
    id: '3', 
    date: '20 янв', 
    event: 'Ежемесячный отчет', 
    type: 'report',
    description: 'Сводный отчёт по всем проектам агентства за январь.',
  },
];

const CalendarView = () => {
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [addEventOpen, setAddEventOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [selectedUpcoming, setSelectedUpcoming] = useState<UpcomingEvent | null>(null);

  const getUpcomingTypeIcon = (type: string) => {
    switch (type) {
      case 'deadline': return <Clock className="w-5 h-5 text-destructive" />;
      case 'hypothesis': return <CheckSquare className="w-5 h-5 text-warning" />;
      case 'report': return <FileText className="w-5 h-5 text-primary" />;
      default: return <CalendarDays className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getUpcomingTypeLabel = (type: string) => {
    switch (type) {
      case 'deadline': return 'Дедлайн';
      case 'hypothesis': return 'Гипотеза';
      case 'report': return 'Отчёт';
      default: return 'Событие';
    }
  };

  const addEvent = (event: Event) => {
    setEvents([...events, event].sort((a, b) => a.time.localeCompare(b.time)));
  };

  const updateEvent = (updatedEvent: Event) => {
    setEvents(events.map(e => e.id === updatedEvent.id ? updatedEvent : e).sort((a, b) => a.time.localeCompare(b.time)));
    setEditingEvent(null);
  };

  const deleteEvent = (event: Event) => {
    setEvents(events.filter(e => e.id !== event.id));
    toast.success('Событие удалено');
    setDeleteDialogOpen(false);
    setEventToDelete(null);
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setAddEventOpen(true);
  };

  const handleDeleteClick = (event: Event) => {
    setEventToDelete(event);
    setDeleteDialogOpen(true);
  };

  const handleModalClose = (open: boolean) => {
    setAddEventOpen(open);
    if (!open) {
      setEditingEvent(null);
    }
  };

  const handleTypeFilter = (type: string) => {
    setTypeFilter(prev => prev === type ? null : type);
  };

  const filteredEvents = typeFilter 
    ? events.filter(e => e.type === typeFilter)
    : events;

  const getEventColor = (type: string) => {
    switch (type) {
      case 'meeting': return 'bg-primary/20 border-primary/30 text-primary';
      case 'client': return 'bg-success/20 border-success/30 text-success';
      case 'review': return 'bg-warning/20 border-warning/30 text-warning';
      case 'training': return 'bg-chart-5/20 border-chart-5/30 text-chart-5';
      case 'task': return 'bg-chart-3/20 border-chart-3/30 text-chart-3';
      default: return 'bg-muted border-border text-muted-foreground';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'meeting': return 'Встреча';
      case 'client': return 'С клиентом';
      case 'review': return 'Ревью';
      case 'training': return 'Обучение';
      case 'task': return 'Задача';
      default: return type;
    }
  };

  return (
    <>
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's schedule */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Сегодня
                {typeFilter && (
                  <span className="text-sm font-normal text-muted-foreground ml-2">
                    (фильтр: {getTypeLabel(typeFilter)})
                  </span>
                )}
              </h2>
              <p className="text-sm text-muted-foreground">Понедельник, 15 января</p>
            </div>
            <div className="flex gap-2">
              {typeFilter && (
                <Button variant="outline" size="sm" onClick={() => setTypeFilter(null)}>
                  Сбросить фильтр
                </Button>
              )}
              <Button onClick={() => setAddEventOpen(true)}>
                <Calendar className="w-4 h-4 mr-2" />
                Добавить событие
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredEvents.length === 0 ? (
              <div className="glass rounded-xl p-8 text-center text-muted-foreground">
                Нет событий для отображения
              </div>
            ) : (
              filteredEvents.map((event, index) => (
                <div
                  key={event.id}
                  className={cn(
                    "glass rounded-xl p-4 border-l-4 animate-slide-up",
                    getEventColor(event.type)
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {event.type === 'task' && <CheckSquare className="w-4 h-4" />}
                        <h3 className="font-semibold text-foreground">{event.title}</h3>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {event.time} • {event.duration}
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded bg-muted/50">{getTypeLabel(event.type)}</span>
                      </div>
                      {event.comment && (
                        <div className="flex items-start gap-1 mt-2 text-sm text-muted-foreground">
                          <MessageSquare className="w-4 h-4 mt-0.5 shrink-0" />
                          <span>{event.comment}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(event)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(event)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                      {event.type !== 'task' && (
                        <Button variant="ghost" size="sm">
                          <Video className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming */}
        <div className="space-y-4">
          <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold text-foreground mb-4">Ближайшие события</h3>
            <div className="space-y-3">
              {upcomingDates.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedUpcoming(item)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-left group"
                >
                  <div className="w-12 text-center shrink-0">
                    <p className="text-xs text-muted-foreground">{item.date.split(' ')[1]}</p>
                    <p className="text-lg font-bold text-foreground">{item.date.split(' ')[0]}</p>
                  </div>
                  <p className="text-sm text-foreground flex-1">{item.event}</p>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick stats */}
          <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold text-foreground mb-4">На этой неделе</h3>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleTypeFilter('meeting')}
                className={cn(
                  "text-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer",
                  typeFilter === 'meeting' && "ring-2 ring-primary"
                )}
              >
                <p className="text-2xl font-bold text-primary">{events.filter(e => e.type === 'meeting').length + 4}</p>
                <p className="text-xs text-muted-foreground">Встреч</p>
              </button>
              <button
                onClick={() => handleTypeFilter('client')}
                className={cn(
                  "text-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer",
                  typeFilter === 'client' && "ring-2 ring-success"
                )}
              >
                <p className="text-2xl font-bold text-success">{events.filter(e => e.type === 'client').length + 2}</p>
                <p className="text-xs text-muted-foreground">С клиентами</p>
              </button>
              <button
                onClick={() => handleTypeFilter('task')}
                className={cn(
                  "text-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer",
                  typeFilter === 'task' && "ring-2 ring-chart-3"
                )}
              >
                <p className="text-2xl font-bold text-chart-3">{events.filter(e => e.type === 'task').length}</p>
                <p className="text-xs text-muted-foreground">Задач</p>
              </button>
              <button
                onClick={() => handleTypeFilter('training')}
                className={cn(
                  "text-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer",
                  typeFilter === 'training' && "ring-2 ring-chart-5"
                )}
              >
                <p className="text-2xl font-bold text-chart-5">{events.filter(e => e.type === 'training').length}</p>
                <p className="text-xs text-muted-foreground">Обучение</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      <AddEventModal 
        open={addEventOpen} 
        onOpenChange={handleModalClose}
        onAdd={addEvent}
        onUpdate={updateEvent}
        editingEvent={editingEvent}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить событие?</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить "{eventToDelete?.title}"? Это действие нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={() => eventToDelete && deleteEvent(eventToDelete)}>
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!selectedUpcoming} onOpenChange={(open) => !open && setSelectedUpcoming(null)}>
        <DialogContent className="sm:max-w-[425px] glass">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedUpcoming && getUpcomingTypeIcon(selectedUpcoming.type)}
              {selectedUpcoming?.event}
            </DialogTitle>
            <DialogDescription>
              {selectedUpcoming && getUpcomingTypeLabel(selectedUpcoming.type)} • {selectedUpcoming?.date}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {selectedUpcoming?.project && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Проект:</span>
                <span className="text-sm font-medium text-foreground">{selectedUpcoming.project}</span>
              </div>
            )}
            
            {selectedUpcoming?.description && (
              <div className="space-y-2">
                <span className="text-sm text-muted-foreground">Описание:</span>
                <p className="text-sm text-foreground bg-muted/30 p-3 rounded-lg">
                  {selectedUpcoming.description}
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="w-4 h-4" />
              <span>Дата: {selectedUpcoming?.date} 2025</span>
            </div>
          </div>

          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setSelectedUpcoming(null)}>
              Закрыть
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CalendarView;
