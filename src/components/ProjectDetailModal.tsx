import { useState } from 'react';
import { X, Download, Edit2, Archive, Trash2, Flame, Clock, ChevronRight, CheckCircle2, XCircle, Clock4, Save, CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Project, DiaryEntry, ProjectMetrics, DailyReport } from '@/types';
import { formatCurrency, formatNumber, getTrafficSourceLabel, getStatusLabel, mockDiaryEntries, mockDailyReports } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval } from 'date-fns';
import { ru } from 'date-fns/locale';
import { DateRange } from 'react-day-picker';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useAgencySettings } from '@/hooks/useAgencySettings';
import { getPdfText, transliterateToLatin } from '@/lib/roboto-font';
import { loadRobotoFont } from '@/lib/pdf-fonts';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  Legend 
} from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
  onUpdateProject?: (updatedProject: Project) => void;
}

const getStatusIcon = (status: DiaryEntry['status']) => {
  switch (status) {
    case 'success':
      return <CheckCircle2 className="w-4 h-4 text-success" />;
    case 'failure':
      return <XCircle className="w-4 h-4 text-destructive" />;
    default:
      return <Clock4 className="w-4 h-4 text-warning" />;
  }
};

const getStatusText = (status: DiaryEntry['status']) => {
  switch (status) {
    case 'success':
      return 'Успешно';
    case 'failure':
      return 'Неуспешно';
    default:
      return 'Ожидание';
  }
};

const ProjectDetailModal = ({ project, onClose, onUpdateProject }: ProjectDetailModalProps) => {
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);
  const [isEditingKPI, setIsEditingKPI] = useState(false);
  const [editedPlanMetrics, setEditedPlanMetrics] = useState<ProjectMetrics>(project.planMetrics);
  const { agencyName, reportLanguage, logoUrl } = useAgencySettings();
  
  // Date range - default to current month
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });
  
  // Get diary entries for this project
  const projectDiaryEntries = mockDiaryEntries.filter(entry => entry.projectId === project.id);
  
  // Get daily reports for this project within date range
  const projectDailyReports = mockDailyReports.filter(report => {
    if (report.projectId !== project.id) return false;
    if (!dateRange?.from) return true;

    const reportDate = new Date(report.date);

    // If only one date is selected, treat it as a single-day range
    if (!dateRange.to) {
      return format(reportDate, 'yyyy-MM-dd') === format(dateRange.from, 'yyyy-MM-dd');
    }

    return isWithinInterval(reportDate, { start: dateRange.from, end: dateRange.to });
  });

  // Generate daily data for chart based on date range
  const generateDailyData = () => {
    if (!dateRange?.from) return [];

    const effectiveTo = dateRange.to ?? dateRange.from;
    const days = eachDayOfInterval({ start: dateRange.from, end: effectiveTo });

    return days.map(day => {
      const report = projectDailyReports.find(r => 
        format(new Date(r.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
      );
      return {
        date: format(day, 'dd.MM', { locale: ru }),
        spend: report?.spend || Math.round(Math.random() * 10000 + 5000),
        leads: report?.leads || Math.round(Math.random() * 10 + 2),
        revenue: report?.revenue || Math.round(Math.random() * 100000 + 50000),
        impressions: report?.impressions || Math.round(Math.random() * 15000 + 5000),
        clicks: report?.clicks || Math.round(Math.random() * 500 + 100),
      };
    });
  };

  const dailyData = generateDailyData();

  const handleSaveKPI = () => {
    // Calculate derived metrics
    const calculatedLeads = editedPlanMetrics.cpl > 0 
      ? Math.round(editedPlanMetrics.budget / editedPlanMetrics.cpl) 
      : 0;
    const calculatedCheckins = Math.round(calculatedLeads * ((editedPlanMetrics.conversionToCheckin || 0) / 100));
    const calculatedRevenue = editedPlanMetrics.budget * (1 + editedPlanMetrics.romi / 100);

    const fullPlanMetrics: ProjectMetrics = {
      ...editedPlanMetrics,
      leads: calculatedLeads,
      checkins: calculatedCheckins,
      revenue: calculatedRevenue,
    };

    if (onUpdateProject) {
      onUpdateProject({
        ...project,
        planMetrics: fullPlanMetrics,
      });
    }
    setIsEditingKPI(false);
    toast.success('KPI успешно обновлены');
  };

  const handleDownloadReport = async () => {
    try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Load Roboto font for Cyrillic support
    const fontLoaded = await loadRobotoFont(doc);
    
    // Get text based on language and font availability
    const pdfTextLocal = getPdfText(reportLanguage, fontLoaded);
    
    // Helper: jsPDF can choke on non-breaking spaces that appear in ru-RU number formatting.
    // If the string contains NBSP (\u00A0 / \u202F), text may render as blank.
    const sanitizePdfText = (text: string) => text.replace(/[\u00A0\u202F]/g, ' ');

    // Helper to format user-input text (names, etc.)
    const formatText = (text: string) => {
      const t = fontLoaded ? text : transliterateToLatin(text);
      return sanitizePdfText(t);
    };

    const formatNumberPdf = (value: number) => sanitizePdfText(value.toLocaleString('ru-RU'));
    
    // Header with agency name
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, pageWidth, 50, 'F');
    
    // Add logo if available
    if (logoUrl) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise<void>((resolve) => {
          const timeout = setTimeout(() => resolve(), 1500);

          img.onload = () => {
            try {
              // Calculate logo dimensions (max height 25, maintain aspect ratio)
              const maxHeight = 25;
              const maxWidth = 40;
              let width = img.width;
              let height = img.height;

              if (height > maxHeight) {
                width = (maxHeight / height) * width;
                height = maxHeight;
              }
              if (width > maxWidth) {
                height = (maxWidth / width) * height;
                width = maxWidth;
              }

              doc.addImage(img, 'PNG', pageWidth - width - 14, 10, width, height);
            } catch (err) {
              console.warn('Error adding logo to PDF:', err);
            } finally {
              clearTimeout(timeout);
              resolve();
            }
          };
          img.onerror = () => {
            clearTimeout(timeout);
            resolve(); // Continue without logo on error
          };
          img.src = logoUrl;
        });
      } catch (e) {
        console.error('Error loading logo:', e);
      }
    }
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.text(formatText(agencyName).toUpperCase(), 14, 15);
    
    doc.setFontSize(18);
    doc.text(pdfTextLocal.agencyReport, 14, 30);
    doc.setFontSize(14);
    doc.text(formatText(project.name), 14, 42);
    
    // Date range
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(10);
    const dateRangeText = dateRange?.from
      ? dateRange.to
        ? `${pdfTextLocal.period}: ${format(dateRange.from, 'dd.MM.yyyy')} - ${format(dateRange.to, 'dd.MM.yyyy')}`
        : `${pdfTextLocal.period}: ${format(dateRange.from, 'dd.MM.yyyy')}`
      : pdfTextLocal.allDates;
    doc.text(dateRangeText, 14, 47);
    
    // Project info section
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.text(pdfTextLocal.projectInfo, 14, 65);
    
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(`${pdfTextLocal.client}: ${formatText(project.clientName)}`, 14, 75);
    doc.text(`${pdfTextLocal.projectManager}: ${formatText(project.specialistName)}`, 14, 82);
    doc.text(`${pdfTextLocal.trafficSource}: ${project.trafficSource}`, 14, 89);
    doc.text(`${pdfTextLocal.status}: ${project.status}`, 14, 96);
    
    // KPI Summary
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.text(pdfTextLocal.kpiSummary, 14, 110);
    
    autoTable(doc, {
      startY: 115,
      head: [[pdfTextLocal.metric, pdfTextLocal.actual, pdfTextLocal.plan, pdfTextLocal.completion]],
      body: [
        [
          pdfTextLocal.budget,
          `${formatNumberPdf(project.metrics.budget)} ${pdfTextLocal.currency}`,
          `${formatNumberPdf(project.planMetrics.budget)} ${pdfTextLocal.currency}`,
          `${((project.metrics.budget / project.planMetrics.budget) * 100).toFixed(1)}%`,
        ],
        [
          pdfTextLocal.leads,
          project.metrics.leads.toString(),
          project.planMetrics.leads.toString(),
          `${((project.metrics.leads / project.planMetrics.leads) * 100).toFixed(1)}%`,
        ],
        [
          pdfTextLocal.revenue,
          `${formatNumberPdf(project.metrics.revenue)} ${pdfTextLocal.currency}`,
          `${formatNumberPdf(project.planMetrics.revenue)} ${pdfTextLocal.currency}`,
          `${((project.metrics.revenue / project.planMetrics.revenue) * 100).toFixed(1)}%`,
        ],
        [
          pdfTextLocal.cpl,
          `${formatNumberPdf(project.metrics.cpl)} ${pdfTextLocal.currency}`,
          `${formatNumberPdf(project.planMetrics.cpl)} ${pdfTextLocal.currency}`,
          '-',
        ],
        [pdfTextLocal.romi, `${project.metrics.romi}%`, `${project.planMetrics.romi}%`, '-'],
      ],
      theme: 'striped',
      headStyles: { fillColor: [30, 41, 59], textColor: 255, font: fontLoaded ? 'Roboto' : 'helvetica' },
      styles: { fontSize: 9, cellPadding: 4, font: fontLoaded ? 'Roboto' : 'helvetica' },
      didParseCell: (data) => {
        if (!fontLoaded) return;
        const txt = Array.isArray(data.cell.text)
          ? data.cell.text.join(' ')
          : String(data.cell.text ?? '');
        if (/\d/.test(txt)) data.cell.styles.font = 'helvetica';
      },
    });
    
    // Visual bar chart for Budget vs Revenue
    let currentY = (doc as any).lastAutoTable.finalY + 15;
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.text(pdfTextLocal.budgetVsRevenue, 14, currentY);
    currentY += 10;
    
    const maxValue = Math.max(project.metrics.budget, project.metrics.revenue, project.planMetrics.budget);
    const barMaxWidth = 120;
    
    // Budget bar
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(pdfTextLocal.budgetActual, 14, currentY + 5);
    doc.setFillColor(59, 130, 246);
    const budgetWidth = (project.metrics.budget / maxValue) * barMaxWidth;
    doc.rect(60, currentY, budgetWidth, 8, 'F');
    doc.text(`${formatNumberPdf(project.metrics.budget)} ${pdfTextLocal.currency}`, 65 + budgetWidth, currentY + 6);
    currentY += 12;

    // Plan budget bar
    doc.text(pdfTextLocal.budgetPlan, 14, currentY + 5);
    doc.setFillColor(148, 163, 184);
    const planBudgetWidth = (project.planMetrics.budget / maxValue) * barMaxWidth;
    doc.rect(60, currentY, planBudgetWidth, 8, 'F');
    doc.text(`${formatNumberPdf(project.planMetrics.budget)} ${pdfTextLocal.currency}`, 65 + planBudgetWidth, currentY + 6);
    currentY += 12;

    // Revenue bar
    doc.text(pdfTextLocal.revenueActual, 14, currentY + 5);
    doc.setFillColor(34, 197, 94);
    const revenueWidth = (project.metrics.revenue / maxValue) * barMaxWidth;
    doc.rect(60, currentY, Math.min(revenueWidth, barMaxWidth), 8, 'F');
    doc.text(`${formatNumberPdf(project.metrics.revenue)} ${pdfTextLocal.currency}`, 65 + Math.min(revenueWidth, barMaxWidth), currentY + 6);
    currentY += 20;
    
    // Execution progress
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text(pdfTextLocal.executionProgress, 14, currentY);
    currentY += 10;
    
    // Leads progress
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const leadsProgress = Math.min((project.metrics.leads / project.planMetrics.leads) * 100, 100);
    doc.text(`${pdfTextLocal.leads}: ${leadsProgress.toFixed(1)}%`, 14, currentY + 5);
    doc.setFillColor(229, 231, 235);
    doc.rect(60, currentY, barMaxWidth, 8, 'F');
    doc.setFillColor(leadsProgress >= 100 ? 34 : 59, leadsProgress >= 100 ? 197 : 130, leadsProgress >= 100 ? 94 : 246);
    doc.rect(60, currentY, (leadsProgress / 100) * barMaxWidth, 8, 'F');
    currentY += 12;
    
    // Budget progress
    const budgetProgress = Math.min((project.metrics.budget / project.planMetrics.budget) * 100, 100);
    doc.text(`${pdfTextLocal.budget}: ${budgetProgress.toFixed(1)}%`, 14, currentY + 5);
    doc.setFillColor(229, 231, 235);
    doc.rect(60, currentY, barMaxWidth, 8, 'F');
    doc.setFillColor(budgetProgress >= 100 ? 34 : 59, budgetProgress >= 100 ? 197 : 130, budgetProgress >= 100 ? 94 : 246);
    doc.rect(60, currentY, (budgetProgress / 100) * barMaxWidth, 8, 'F');
    currentY += 20;
    
    // Daily statistics on new page
    doc.addPage();
    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, pageWidth, 25, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text(pdfTextLocal.dailyStats, 14, 17);
    
    autoTable(doc, {
      startY: 35,
      head: [[pdfTextLocal.date, pdfTextLocal.spend, pdfTextLocal.impressions, pdfTextLocal.clicks, pdfTextLocal.leads, pdfTextLocal.revenue]],
      body: dailyData.map(day => [
        day.date,
        `${formatNumberPdf(day.spend)} ${pdfTextLocal.currency}`,
        formatNumberPdf(day.impressions),
        formatNumberPdf(day.clicks),
        day.leads.toString(),
        `${formatNumberPdf(day.revenue)} ${pdfTextLocal.currency}`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [30, 41, 59], textColor: 255, font: fontLoaded ? 'Roboto' : 'helvetica' },
      styles: { fontSize: 8, cellPadding: 3, font: fontLoaded ? 'Roboto' : 'helvetica' },
      didParseCell: (data) => {
        if (!fontLoaded) return;
        const txt = Array.isArray(data.cell.text)
          ? data.cell.text.join(' ')
          : String(data.cell.text ?? '');
        if (/\d/.test(txt)) data.cell.styles.font = 'helvetica';
      },
    });
    
    // Mini sparkline chart using rectangles
    const chartY = (doc as any).lastAutoTable.finalY + 15;
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.text(pdfTextLocal.spendDynamics, 14, chartY);
    
    if (dailyData.length > 0) {
      const maxSpend = Math.max(...dailyData.map(d => d.spend));
      const chartHeight = 30;
      const barWidth = Math.min(8, (pageWidth - 40) / dailyData.length);
      
      dailyData.forEach((day, index) => {
        const barHeight = (day.spend / maxSpend) * chartHeight;
        const x = 14 + index * (barWidth + 2);
        doc.setFillColor(59, 130, 246);
        doc.rect(x, chartY + 10 + (chartHeight - barHeight), barWidth, barHeight, 'F');
      });
    }
    
    // Footer on all pages
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `${pdfTextLocal.generated}: ${format(new Date(), 'dd.MM.yyyy HH:mm')} | ${pdfTextLocal.page} ${i} ${pdfTextLocal.of} ${pageCount}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }
    
    const safeProjectForFile = transliterateToLatin(project.name)
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '') || 'project';

    doc.save(`report_${safeProjectForFile}_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    toast.success(reportLanguage === 'ru' ? 'Отчёт скачан' : 'PDF report downloaded');
    } catch (error) {
      console.error('PDF report generation failed:', error);
      toast.error(reportLanguage === 'ru' ? 'Не удалось скачать отчёт' : 'Failed to download report');
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'ok': return 'ok';
      case 'control': return 'control';
      case 'urgent': return 'urgent';
      default: return 'default';
    }
  };

  // Calculate derived metrics
  const leadsExecutionPercent = (project.metrics.leads / project.planMetrics.leads) * 100;
  const budgetExecutionPercent = (project.metrics.budget / project.planMetrics.budget) * 100;
  const conversionToCheckin = project.metrics.conversionToCheckin || 
    (project.metrics.checkins / project.metrics.leads * 100) || 0;

  // Bar chart data for budget vs revenue
  const budgetRevenueData = [
    { name: 'Метрики', budget: project.metrics.budget, revenue: project.metrics.revenue },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto glass rounded-2xl animate-scale-in">
        {/* Header */}
        <div className="sticky top-0 z-10 glass border-b border-border px-6 py-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Flame className="w-5 h-5 text-orange-500" />
              <h2 className="text-xl font-bold text-foreground">{project.name}</h2>
              <Badge variant={getStatusVariant(project.status)}>
                {getStatusLabel(project.status)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="text-foreground">{project.clientName}</span>
              <span className="mx-2">•</span>
              <span className="text-muted-foreground">PM:</span> {project.specialistName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditingKPI(true)}>
              <Edit2 className="w-4 h-4 mr-2" />
              Редактировать KPI
            </Button>
            <Button variant="default" size="sm" onClick={handleDownloadReport}>
              <Download className="w-4 h-4 mr-2" />
              Скачать отчет
            </Button>
            <Button variant="outline" size="sm" className="text-warning border-warning/50 hover:bg-warning/10">
              <Archive className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" className="text-destructive border-destructive/50 hover:bg-destructive/10">
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Date Range Picker */}
        <div className="px-6 py-3 border-b border-border/50 flex items-center justify-between">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <CalendarIcon className="w-4 h-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, 'dd.MM.yyyy', { locale: ru })} - {format(dateRange.to, 'dd.MM.yyyy', { locale: ru })}
                    </>
                  ) : (
                    format(dateRange.from, 'dd.MM.yyyy', { locale: ru })
                  )
                ) : (
                  'Выберите период'
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={(range) => {
                  // If user clicks the same day twice, treat it as a single-day selection
                  if (range?.from && range?.to && range.from.getTime() === range.to.getTime()) {
                    setDateRange({ from: range.from, to: range.from });
                  } else {
                    setDateRange(range ?? undefined);
                  }
                }}
                numberOfMonths={2}
                locale={ru}
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
          <p className="text-xs text-muted-foreground">
            Данные за период: {dailyData.length} дней
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Row 1: Main metrics (5 columns) - like reference */}
          <div className="bg-muted/20 rounded-xl border border-border/50 overflow-hidden">
            <div className="grid grid-cols-5 divide-x divide-border/50">
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Показы</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.impressions)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Клики</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.clicks)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">CPC</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.metrics.cpc)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Выручка</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.metrics.revenue)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Бюджет (расход)</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.metrics.budget)}</p>
              </div>
            </div>
          </div>

          {/* Row 2: Planning metrics (5 columns) */}
          <div className="bg-muted/20 rounded-xl border border-border/50 overflow-hidden">
            <div className="grid grid-cols-5 divide-x divide-border/50">
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Плановый бюджет</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.planMetrics.budget)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">ROMI</p>
                <p className="text-lg font-bold text-success">{project.metrics.romi}%</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Источник</p>
                <p className="text-lg font-bold text-foreground">{getTrafficSourceLabel(project.trafficSource)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">CPL</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.metrics.cpl)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Плановый CPL</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(project.planMetrics.cpl)}</p>
              </div>
            </div>
          </div>

          {/* Row 3: Conversion funnel (4 columns) */}
          <div className="bg-muted/20 rounded-xl border border-border/50 overflow-hidden">
            <div className="grid grid-cols-4 divide-x divide-border/50">
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Кол-во лидов</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.leads)}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Заказы</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.orders || Math.round(project.metrics.leads * 0.9))}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Оплаты</p>
                <p className="text-lg font-bold text-foreground">{formatNumber(project.metrics.payments || Math.round(project.metrics.leads * 0.88))}</p>
              </div>
              <div className="p-4 text-center">
                <p className="text-xs text-muted-foreground mb-1">Конверсия в чекин</p>
                <p className="text-lg font-bold text-foreground">{conversionToCheckin.toFixed(1)}%</p>
              </div>
            </div>
          </div>

          {/* Text blocks: Daily plan & Problems */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-muted/30 rounded-xl p-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">План специалиста на день</h4>
              <p className="text-sm text-foreground">
                Масштабировать успешные кампании на новый регион (ЦФО). 
                Подготовить отчет по итогам месяца.
              </p>
            </div>
            <div className="bg-muted/30 rounded-xl p-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Озвученные проблемы</h4>
              <p className="text-sm text-foreground">
                Сложностей нет, показатели идеальные, увеличиваем бюджет на 20% каждые 3 дня.
              </p>
            </div>
          </div>

          {/* Progress bars */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Leads execution */}
            <div className="bg-muted/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-muted-foreground">Выполнение плана (лиды)</h4>
                <span className="text-xs text-muted-foreground">
                  {leadsExecutionPercent > 100 ? '' : 'Нет данных'}
                </span>
              </div>
              <p className={cn(
                "text-3xl font-bold mb-2",
                leadsExecutionPercent >= 100 ? "text-success" : "text-foreground"
              )}>
                {leadsExecutionPercent.toFixed(0)}%
              </p>
              <Progress 
                value={Math.min(leadsExecutionPercent, 100)} 
                className="h-2"
              />
            </div>

            {/* Budget execution */}
            <div className="bg-muted/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-muted-foreground">Освоение бюджета</h4>
                {budgetExecutionPercent > 100 && (
                  <span className="text-xs text-warning">
                    Перегоняем на {(budgetExecutionPercent - 100).toFixed(0)}%
                  </span>
                )}
              </div>
              <p className={cn(
                "text-3xl font-bold mb-2",
                budgetExecutionPercent >= 100 ? "text-success" : "text-foreground"
              )}>
                {budgetExecutionPercent.toFixed(1)}%
              </p>
              <Progress 
                value={Math.min(budgetExecutionPercent, 100)} 
                className="h-2"
              />
              {budgetExecutionPercent >= 100 && (
                <p className="text-xs text-success mt-2">Бюджет полностью освоен.</p>
              )}
            </div>
          </div>

          {/* Visualization: Budget vs Revenue bar chart */}
          <div className="bg-muted/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-foreground mb-4">Визуализация Бюджет/Выручка</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetRevenueData} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickFormatter={(value) => `₽${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend />
                  <Bar dataKey="budget" name="Бюджет" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="revenue" name="Выручка" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Dynamics chart: Daily stats */}
          <div className="bg-muted/30 rounded-xl p-4">
            <h4 className="text-sm font-medium text-foreground mb-4">Динамика за период</h4>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11}
                  />
                  <YAxis 
                    yAxisId="left"
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11}
                    tickFormatter={(value) => value.toLocaleString()}
                  />
                  <YAxis 
                    yAxisId="right"
                    orientation="right"
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11}
                    tickFormatter={(value) => `₽${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === 'Расход' || name === 'Выручка') return `${value.toLocaleString('ru-RU')} ₽`;
                      return value.toLocaleString('ru-RU');
                    }}
                  />
                  <Legend />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="spend" 
                    name="Расход" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    activeDot={{ r: 4 }}
                  />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="leads" 
                    name="Лиды" 
                    stroke="hsl(var(--warning))" 
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    activeDot={{ r: 4 }}
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="revenue" 
                    name="Выручка" 
                    stroke="hsl(var(--chart-3))" 
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Diary entries (История изменений) */}
          <div className="bg-muted/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h4 className="text-sm font-medium text-foreground">Дневник гипотез</h4>
              <span className="text-xs text-muted-foreground">({projectDiaryEntries.length})</span>
            </div>
            {projectDiaryEntries.length > 0 ? (
              <div className="space-y-2">
                {projectDiaryEntries.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => setSelectedEntry(entry)}
                    className="w-full flex items-center justify-between p-3 bg-background/50 rounded-lg border border-border/50 hover:bg-background/80 hover:border-border transition-colors text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {getStatusIcon(entry.status)}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{entry.hypothesis}</p>
                        <p className="text-xs text-muted-foreground">
                          Проверка: {new Date(entry.checkDate).toLocaleDateString('ru-RU')} • {getStatusText(entry.status)}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Нет записей в дневнике</p>
            )}
          </div>
        </div>
      </div>

      {/* Detail Modal for Diary Entry */}
      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedEntry && getStatusIcon(selectedEntry.status)}
              Детали гипотезы
            </DialogTitle>
          </DialogHeader>
          {selectedEntry && (
            <div className="space-y-4">
              <div className="bg-muted/30 rounded-lg p-4">
                <h5 className="text-xs text-muted-foreground mb-1">Гипотеза</h5>
                <p className="text-sm text-foreground">{selectedEntry.hypothesis}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-4">
                <h5 className="text-xs text-muted-foreground mb-1">Причина изменений</h5>
                <p className="text-sm text-foreground">{selectedEntry.reason}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-4">
                <h5 className="text-xs text-muted-foreground mb-1">Ожидаемый результат</h5>
                <p className="text-sm text-foreground">{selectedEntry.expectedResult}</p>
              </div>
              {selectedEntry.actualResult && (
                <div className={cn(
                  "rounded-lg p-4",
                  selectedEntry.status === 'success' ? "bg-success/10" : "bg-destructive/10"
                )}>
                  <h5 className="text-xs text-muted-foreground mb-1">Фактический результат</h5>
                  <p className="text-sm text-foreground">{selectedEntry.actualResult}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Дата создания:</span>
                  <p className="text-foreground">{new Date(selectedEntry.createdAt).toLocaleDateString('ru-RU')}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Дата проверки:</span>
                  <p className="text-foreground">{new Date(selectedEntry.checkDate).toLocaleDateString('ru-RU')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Badge variant={
                  selectedEntry.status === 'success' ? 'ok' : 
                  selectedEntry.status === 'failure' ? 'urgent' : 'control'
                }>
                  {getStatusText(selectedEntry.status)}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit KPI Modal */}
      <Dialog open={isEditingKPI} onOpenChange={setIsEditingKPI}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Редактирование плановых KPI</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="planBudget">Плановый бюджет (₽)</Label>
              <Input
                id="planBudget"
                type="number"
                value={editedPlanMetrics.budget}
                onChange={(e) => setEditedPlanMetrics(prev => ({ ...prev, budget: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planCheckins">Плановые чекины (%)</Label>
              <Input
                id="planCheckins"
                type="number"
                value={editedPlanMetrics.conversionToCheckin || 0}
                onChange={(e) => setEditedPlanMetrics(prev => ({ ...prev, conversionToCheckin: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planCpl">Плановый CPL (₽)</Label>
              <Input
                id="planCpl"
                type="number"
                value={editedPlanMetrics.cpl}
                onChange={(e) => setEditedPlanMetrics(prev => ({ ...prev, cpl: Number(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="planRomi">Плановый ROMI (%)</Label>
              <Input
                id="planRomi"
                type="number"
                value={editedPlanMetrics.romi}
                onChange={(e) => setEditedPlanMetrics(prev => ({ ...prev, romi: Number(e.target.value) }))}
              />
            </div>

            {/* Auto-calculated preview */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-2">
              <p className="text-xs text-muted-foreground font-medium mb-2">Рассчитанные показатели:</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Плановые лиды:</span>
                  <p className="font-medium text-foreground">
                    {editedPlanMetrics.cpl > 0 ? Math.round(editedPlanMetrics.budget / editedPlanMetrics.cpl) : 0}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Плановые чекины:</span>
                  <p className="font-medium text-foreground">
                    {editedPlanMetrics.cpl > 0 
                      ? Math.round((editedPlanMetrics.budget / editedPlanMetrics.cpl) * ((editedPlanMetrics.conversionToCheckin || 0) / 100))
                      : 0}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Плановая выручка:</span>
                  <p className="font-medium text-foreground">
                    {formatCurrency(editedPlanMetrics.budget * (1 + editedPlanMetrics.romi / 100))}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditingKPI(false)}>
              Отмена
            </Button>
            <Button onClick={handleSaveKPI}>
              <Save className="w-4 h-4 mr-2" />
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectDetailModal;