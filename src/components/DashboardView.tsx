import { useState } from 'react';
import SummaryCards from './SummaryCards';
import FilterBar, { Filters } from './FilterBar';
import ProjectsTable from './ProjectsTable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import AddReportModal from './AddReportModal';

const DashboardView = () => {
  const [filters, setFilters] = useState<Filters>({
    period: '30',
    specialist: 'all',
    source: 'all',
  });
  const [addReportOpen, setAddReportOpen] = useState(false);

  return (
    <>
      <div className="space-y-6">
        {/* Header with filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <FilterBar filters={filters} onFiltersChange={setFilters} />
          <Button className="w-full sm:w-auto" onClick={() => setAddReportOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Добавить отчет
          </Button>
        </div>

        {/* Summary cards */}
        <SummaryCards filters={filters} />

        {/* Projects table */}
        <ProjectsTable filters={filters} />
      </div>

      <AddReportModal open={addReportOpen} onOpenChange={setAddReportOpen} />
    </>
  );
};

export default DashboardView;
