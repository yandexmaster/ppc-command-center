import { useState } from 'react';
import LoginScreen from '@/components/LoginScreen';
import Header from '@/components/Header';
import Navigation, { TabType } from '@/components/Navigation';
import DashboardView from '@/components/DashboardView';
import TasksView from '@/components/TasksView';
import DiaryView from '@/components/DiaryView';
import CalendarView from '@/components/CalendarView';
import ChecklistsView from '@/components/ChecklistsView';
import TelegramView from '@/components/TelegramView';

const Index = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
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
      <Header onLogout={handleLogout} />
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="container mx-auto px-4 py-6">
        {renderContent()}
      </main>
    </div>
  );
};

export default Index;
