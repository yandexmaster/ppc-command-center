import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ReportStatus {
  projectId: string;
  projectName: string;
  hasReport: boolean;
}

const ReportReminder = () => {
  const { user } = useAuth();
  const [reportStatuses, setReportStatuses] = useState<ReportStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAfter9AM, setIsAfter9AM] = useState(false);

  useEffect(() => {
    const now = new Date();
    const hours = now.getHours();
    setIsAfter9AM(hours >= 9);
  }, []);

  useEffect(() => {
    if (!user || !isAfter9AM) {
      setLoading(false);
      return;
    }

    const checkReports = async () => {
      try {
        // Get user's assigned projects
        const { data: assignments, error: assignmentsError } = await supabase
          .from('project_assignments')
          .select('project_id, projects(id, name)')
          .eq('user_id', user.id);

        if (assignmentsError) throw assignmentsError;

        if (!assignments || assignments.length === 0) {
          setReportStatuses([]);
          setLoading(false);
          return;
        }

        const today = new Date().toISOString().split('T')[0];

        // Get today's reports
        const { data: reports, error: reportsError } = await supabase
          .from('daily_reports')
          .select('project_id')
          .eq('user_id', user.id)
          .eq('report_date', today);

        if (reportsError) throw reportsError;

        const reportedProjectIds = new Set(reports?.map(r => r.project_id) || []);

        const statuses: ReportStatus[] = assignments
          .filter(a => a.projects)
          .map(a => ({
            projectId: (a.projects as any).id,
            projectName: (a.projects as any).name,
            hasReport: reportedProjectIds.has((a.projects as any).id)
          }));

        setReportStatuses(statuses);
      } catch (error) {
        console.error('Error checking reports:', error);
      } finally {
        setLoading(false);
      }
    };

    checkReports();
  }, [user, isAfter9AM]);

  if (loading || !isAfter9AM || reportStatuses.length === 0) {
    return null;
  }

  const pendingReports = reportStatuses.filter(s => !s.hasReport);
  const completedReports = reportStatuses.filter(s => s.hasReport);

  if (pendingReports.length === 0 && completedReports.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 mb-4">
      {pendingReports.length > 0 && (
        <Alert variant="destructive" className="border-destructive/50 bg-destructive/10">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="ml-2">
            <span className="font-medium">Напоминание:</span> Необходимо заполнить отчёт за сегодня для проектов:{' '}
            {pendingReports.map(p => p.projectName).join(', ')}
          </AlertDescription>
        </Alert>
      )}
      {completedReports.length > 0 && (
        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <AlertDescription className="ml-2 text-green-700 dark:text-green-400">
            <span className="font-medium">Отчёты заполнены</span> для проектов:{' '}
            {completedReports.map(p => p.projectName).join(', ')}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default ReportReminder;