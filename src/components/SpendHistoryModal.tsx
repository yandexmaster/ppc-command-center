import { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { format, subDays, eachDayOfInterval, startOfMonth, endOfMonth } from 'date-fns';
import { ru } from 'date-fns/locale';
import { CalendarIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/data/mockData';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

interface SpendHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Generate mock spend data
const generateSpendData = (startDate: Date, endDate: Date) => {
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  return days.map((date) => ({
    date: format(date, 'dd.MM', { locale: ru }),
    fullDate: date,
    spend: Math.floor(Math.random() * 30000) + 30000,
    plan: 45000,
  }));
};

const SpendHistoryModal = ({ open, onOpenChange }: SpendHistoryModalProps) => {
  const [dateRange, setDateRange] = useState<{
    from: Date;
    to: Date;
  }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  const spendData = useMemo(() => {
    return generateSpendData(dateRange.from, dateRange.to);
  }, [dateRange]);

  const totalSpend = spendData.reduce((sum, d) => sum + d.spend, 0);
  const avgSpend = totalSpend / spendData.length;
  const maxSpend = Math.max(...spendData.map((d) => d.spend));
  const minSpend = Math.min(...spendData.map((d) => d.spend));

  const selectedDayData = selectedDate
    ? spendData.find(
        (d) => format(d.fullDate, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
      )
    : null;

  const presetRanges = [
    { label: '7 дней', days: 7 },
    { label: '14 дней', days: 14 },
    { label: '30 дней', days: 30 },
    { label: 'Этот месяц', preset: 'month' },
  ];

  const handlePresetClick = (preset: { days?: number; preset?: string }) => {
    if (preset.preset === 'month') {
      setDateRange({
        from: startOfMonth(new Date()),
        to: endOfMonth(new Date()),
      });
    } else if (preset.days) {
      setDateRange({
        from: subDays(new Date(), preset.days),
        to: new Date(),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] glass max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>История расходов</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Period selector */}
          <div className="flex flex-wrap items-center gap-2">
            {presetRanges.map((preset) => (
              <Button
                key={preset.label}
                variant="outline"
                size="sm"
                onClick={() => handlePresetClick(preset)}
              >
                {preset.label}
              </Button>
            ))}

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="ml-auto">
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  {format(dateRange.from, 'dd.MM.yy', { locale: ru })} -{' '}
                  {format(dateRange.to, 'dd.MM.yy', { locale: ru })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="range"
                  selected={{ from: dateRange.from, to: dateRange.to }}
                  onSelect={(range) => {
                    if (range?.from && range?.to) {
                      setDateRange({ from: range.from, to: range.to });
                    }
                  }}
                  locale={ru}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-1">Всего за период</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(totalSpend)}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-1">Среднее в день</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(avgSpend)}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-1">Максимум</p>
              <p className="text-lg font-bold text-success">{formatCurrency(maxSpend)}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-xs text-muted-foreground mb-1">Минимум</p>
              <p className="text-lg font-bold text-destructive">{formatCurrency(minSpend)}</p>
            </div>
          </div>

          {/* Chart */}
          <div className="glass rounded-xl p-4">
            <h4 className="text-sm font-medium text-foreground mb-4">Динамика расходов</h4>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spendData}>
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="date"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Расход']}
                  />
                  <Area
                    type="monotone"
                    dataKey="spend"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#spendGradient)"
                  />
                  <Line
                    type="monotone"
                    dataKey="plan"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 bg-primary rounded" />
                <span>Факт</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 bg-muted-foreground rounded border-dashed" />
                <span>План</span>
              </div>
            </div>
          </div>

          {/* Day picker */}
          <div className="glass rounded-xl p-4">
            <h4 className="text-sm font-medium text-foreground mb-4">Выбрать день</h4>
            <div className="flex flex-col sm:flex-row gap-4">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={ru}
                className="rounded-md border"
              />
              {selectedDayData && (
                <div className="flex-1 space-y-3">
                  <h5 className="font-medium text-foreground">
                    {format(selectedDate!, 'd MMMM yyyy', { locale: ru })}
                  </h5>
                  <div className="glass rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-1">Расход за день</p>
                    <p className="text-2xl font-bold text-foreground">
                      {formatCurrency(selectedDayData.spend)}
                    </p>
                    <div
                      className={cn(
                        'flex items-center gap-1 text-sm mt-2',
                        selectedDayData.spend > selectedDayData.plan
                          ? 'text-destructive'
                          : 'text-success'
                      )}
                    >
                      {selectedDayData.spend > selectedDayData.plan ? (
                        <>
                          <TrendingUp className="w-4 h-4" />
                          <span>
                            Выше плана на{' '}
                            {formatCurrency(selectedDayData.spend - selectedDayData.plan)}
                          </span>
                        </>
                      ) : (
                        <>
                          <TrendingDown className="w-4 h-4" />
                          <span>
                            Ниже плана на{' '}
                            {formatCurrency(selectedDayData.plan - selectedDayData.spend)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {!selectedDayData && selectedDate && (
                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                  Нет данных за выбранный день
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SpendHistoryModal;