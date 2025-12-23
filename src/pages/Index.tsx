import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import LoginScreen from '@/components/LoginScreen';
import Header from '@/components/Header';
import Navigation, { TabType } from '@/components/Navigation';
import DashboardView from '@/components/DashboardView';
import TasksView from '@/components/TasksView';
import DiaryView from '@/components/DiaryView';
import CalendarView from '@/components/CalendarView';
import ChecklistsView from '@/components/ChecklistsView';
import TelegramView from '@/components/TelegramView';
import ReportReminder from '@/components/ReportReminder';
const Index = () => {
  const { user, loading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'tasks':
        return <TasksView />;
      case 'diary':
        return <DiaryView />;
      case 'calendar':
        return <CalendarView />;
      case 'checklists':
        return <ChecklistsView />;
      case 'telegram':
        return <TelegramView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onLogout={signOut} />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="container mx-auto px-4 py-6">
        <ReportReminder />
        {renderContent()}
      </main>
    </div>
  );
};

export default Index;
