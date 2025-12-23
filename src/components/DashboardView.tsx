import SummaryCards from './SummaryCards';
import FilterBar from './FilterBar';
import ProjectsTable from './ProjectsTable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

const DashboardView = () => {
  return (
    <div className="space-y-6">
      {/* Header with filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <FilterBar />
        <Button className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Добавить отчет
        </Button>
      </div>

      {/* Summary cards */}
      <SummaryCards />

      {/* Projects table */}
      <ProjectsTable />
    </div>
  );
};

export default DashboardView;
