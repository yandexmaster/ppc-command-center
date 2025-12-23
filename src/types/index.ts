export type UserRole = 'admin' | 'manager' | 'team_lead' | 'specialist' | 'client';

export type ProjectStatus = 'ok' | 'control' | 'urgent';

export type TrafficSource = 'yandex' | 'google' | 'vk' | 'telegram';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  organizationId: string;
}

export interface Project {
  id: string;
  name: string;
  clientName: string;
  specialistId: string;
  specialistName: string;
  trafficSource: TrafficSource;
  status: ProjectStatus;
  metrics: ProjectMetrics;
  planMetrics: ProjectMetrics;
  lastReportDate?: string;
  createdAt: string;
}

export interface ProjectMetrics {
  budget: number;
  leads: number;
  revenue: number;
  checkins: number;
  cpl: number;
  romi: number;
  cpc: number;
  impressions: number;
  clicks: number;
  orders?: number;
  payments?: number;
  conversionToCheckin?: number;
}

export interface DiaryEntry {
  id: string;
  projectId: string;
  hypothesis: string;
  reason: string;
  expectedResult: string;
  checkDate: string;
  actualResult?: string;
  status: 'pending' | 'success' | 'failure';
  createdAt: string;
}

export interface Goal {
  id: string;
  specialistId: string;
  title: string;
  description: string;
  deadline: string;
  confirmed: boolean;
  createdAt: string;
}

export interface DailyReport {
  id: string;
  projectId: string;
  date: string;
  impressions: number;
  clicks: number;
  spend: number;
  leads: number;
  revenue: number;
}

export interface SummaryCard {
  title: string;
  value: string;
  change?: number;
  changeLabel?: string;
  icon: string;
  trend?: 'up' | 'down' | 'neutral';
}
