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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Project {
  id: string;
  name: string;
}

interface AddReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddReportModal = ({ open, onOpenChange }: AddReportModalProps) => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState('');
  const [impressions, setImpressions] = useState('');
  const [clicks, setClicks] = useState('');
  const [spend, setSpend] = useState('');
  const [leads, setLeads] = useState('');
  const [revenue, setRevenue] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && user) {
      fetchProjects();
    }
  }, [open, user]);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Необходимо авторизоваться');
      return;
    }

    if (!projectId) {
      toast.error('Выберите проект');
      return;
    }
    if (!impressions || !clicks || !spend) {
      toast.error('Заполните обязательные поля');
      return;
    }

    setLoading(true);

    try {
      const today = new Date().toISOString().split('T')[0];

      // Check if report already exists for today
      const { data: existingReport } = await supabase
        .from('daily_reports')
        .select('id')
        .eq('user_id', user.id)
        .eq('project_id', projectId)
        .eq('report_date', today)
        .maybeSingle();

      if (existingReport) {
        // Update existing report
        const { error } = await supabase
          .from('daily_reports')
          .update({
            impressions: parseInt(impressions),
            clicks: parseInt(clicks),
            spend: parseFloat(spend),
            leads: leads ? parseInt(leads) : 0,
            revenue: revenue ? parseFloat(revenue) : 0,
          })
          .eq('id', existingReport.id);

        if (error) throw error;
        toast.success('Отчёт обновлён');
      } else {
        // Insert new report
        const { error } = await supabase
          .from('daily_reports')
          .insert({
            user_id: user.id,
            project_id: projectId,
            report_date: today,
            impressions: parseInt(impressions),
            clicks: parseInt(clicks),
            spend: parseFloat(spend),
            leads: leads ? parseInt(leads) : 0,
            revenue: revenue ? parseFloat(revenue) : 0,
          });

        if (error) throw error;
        toast.success('Отчёт добавлен');
      }

      // Reset form
      setProjectId('');
      setImpressions('');
      setClicks('');
      setSpend('');
      setLeads('');
      setRevenue('');
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error saving report:', error);
      toast.error('Ошибка сохранения отчёта');
    } finally {
      setLoading(false);
    }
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
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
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
            <Button type="submit" disabled={loading}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddReportModal;