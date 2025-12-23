import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  RefreshCw, 
  Bell, 
  Users, 
  Settings, 
  LogOut, 
  Shield,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import SettingsModal from './SettingsModal';
import UsersModal from './UsersModal';
import RoleManagementModal from './RoleManagementModal';

interface HeaderProps {
  onLogout: () => void;
}

const Header = ({ onLogout }: HeaderProps) => {
  const { profile, isAdmin, isDepartmentHead, userRoles } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notifications] = useState(3);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [usersOpen, setUsersOpen] = useState(false);
  const [roleManagementOpen, setRoleManagementOpen] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getRoleBadge = () => {
    if (isAdmin()) return { label: 'Админ', variant: 'destructive' as const };
    if (isDepartmentHead()) return { label: 'Руководитель', variant: 'default' as const };
    const role = userRoles[0]?.role;
    switch (role) {
      case 'team_lead': return { label: 'Тим-лид', variant: 'secondary' as const };
      case 'project_manager': return { label: 'PM', variant: 'outline' as const };
      case 'specialist': return { label: 'Специалист', variant: 'outline' as const };
      case 'client': return { label: 'Клиент', variant: 'outline' as const };
      default: return null;
    }
  };

  const roleBadge = getRoleBadge();
  const canManageUsers = isAdmin() || isDepartmentHead();

  return (
    <>
      <header className="glass border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Left side - Logo and title */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-lg text-foreground">PPC Dashboard</h1>
              </div>
            </div>
            {roleBadge && (
              <Badge variant={roleBadge.variant} className="hidden md:flex">
                {roleBadge.label}
              </Badge>
            )}
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleRefresh}
              className="text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>

            <Button 
              variant="ghost" 
              size="icon"
              className="text-muted-foreground hover:text-foreground relative"
            >
              <Bell className="w-5 h-5" />
              {notifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {notifications}
                </span>
              )}
            </Button>

            {canManageUsers && (
              <Button 
                variant="ghost" 
                size="icon"
                className="text-muted-foreground hover:text-foreground hidden sm:flex"
                onClick={() => setRoleManagementOpen(true)}
              >
                <Users className="w-5 h-5" />
              </Button>
            )}

            <Button 
              variant="ghost" 
              size="icon"
              className="text-muted-foreground hover:text-foreground hidden sm:flex"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings className="w-5 h-5" />
            </Button>

            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 pl-2 pr-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                    {getInitials(profile?.full_name)}
                  </div>
                  <span className="hidden md:block text-sm font-medium text-foreground">
                    {profile?.full_name?.split(' ')[0] || profile?.email?.split('@')[0] || 'Пользователь'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 glass">
                <div className="px-3 py-2">
                  <p className="text-sm font-medium text-foreground">{profile?.full_name || 'Пользователь'}</p>
                  <p className="text-xs text-muted-foreground">{profile?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer">
                  <Shield className="w-4 h-4 mr-2" />
                  Безопасность
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer" onClick={() => setSettingsOpen(true)}>
                  <Settings className="w-4 h-4 mr-2" />
                  Настройки
                </DropdownMenuItem>
                {canManageUsers && (
                  <DropdownMenuItem className="cursor-pointer" onClick={() => setRoleManagementOpen(true)}>
                    <Users className="w-4 h-4 mr-2" />
                    Управление пользователями
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={onLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
      <UsersModal open={usersOpen} onOpenChange={setUsersOpen} />
      <RoleManagementModal open={roleManagementOpen} onOpenChange={setRoleManagementOpen} />
    </>
  );
};

export default Header;
