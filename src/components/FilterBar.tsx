import { Button } from '@/components/ui/button';
import { Calendar, Filter, Users, Globe } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface Filters {
  period: string;
  specialist: string;
  source: string;
}

interface FilterBarProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

const FilterBar = ({ filters, onFiltersChange }: FilterBarProps) => {
  const handleChange = (key: keyof Filters, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 animate-fade-in">
      {/* Period filter */}
      <div className="flex items-center gap-2 glass rounded-lg px-3 py-2">
        <Calendar className="w-4 h-4 text-muted-foreground" />
        <Select value={filters.period} onValueChange={(v) => handleChange('period', v)}>
          <SelectTrigger className="w-[140px] border-0 bg-transparent h-auto p-0 focus:ring-0">
            <SelectValue placeholder="Период" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">7 дней</SelectItem>
            <SelectItem value="30">30 дней</SelectItem>
            <SelectItem value="month">Текущий месяц</SelectItem>
            <SelectItem value="quarter">Квартал</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Specialist filter */}
      <div className="flex items-center gap-2 glass rounded-lg px-3 py-2">
        <Users className="w-4 h-4 text-muted-foreground" />
        <Select value={filters.specialist} onValueChange={(v) => handleChange('specialist', v)}>
          <SelectTrigger className="w-[160px] border-0 bg-transparent h-auto p-0 focus:ring-0">
            <SelectValue placeholder="Специалист" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все специалисты</SelectItem>
            <SelectItem value="2">Мария Иванова</SelectItem>
            <SelectItem value="3">Дмитрий Козлов</SelectItem>
            <SelectItem value="4">Анна Соколова</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Source filter */}
      <div className="flex items-center gap-2 glass rounded-lg px-3 py-2">
        <Globe className="w-4 h-4 text-muted-foreground" />
        <Select value={filters.source} onValueChange={(v) => handleChange('source', v)}>
          <SelectTrigger className="w-[140px] border-0 bg-transparent h-auto p-0 focus:ring-0">
            <SelectValue placeholder="Источник" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все источники</SelectItem>
            <SelectItem value="yandex">Яндекс</SelectItem>
            <SelectItem value="google">Google</SelectItem>
            <SelectItem value="vk">ВКонтакте</SelectItem>
            <SelectItem value="telegram">Telegram</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* More filters button */}
      <Button variant="ghost" size="sm" className="text-muted-foreground">
        <Filter className="w-4 h-4 mr-2" />
        Больше фильтров
      </Button>
    </div>
  );
};

export default FilterBar;
