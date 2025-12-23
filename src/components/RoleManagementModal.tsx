import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  Crown,
  Shield,
  Briefcase,
  User,
  Eye
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth, AppRole, TrafficSourceType } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface RoleManagementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface UserWithRoles {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
  roles: {
    role: AppRole;
    traffic_source: TrafficSourceType | null;
  }[];
}

const roleLabels: Record<AppRole, string> = {
  admin: 'Администратор',
  department_head: 'Руководитель отдела',
  team_lead: 'Тим-лид',
  project_manager: 'Проектный менеджер',
  specialist: 'Специалист',
  client: 'Клиент'
};

const trafficSourceLabels: Record<TrafficSourceType, string> = {
  yandex: 'Яндекс Директ',
  google: 'Google Ads',
  vk: 'VK Реклама',
  telegram: 'Telegram Ads',
  facebook: 'Facebook',
  avito: 'Авито',
  market_platform: 'Маркет платформа',
  other: 'Другое'
};

const roleIcons: Record<AppRole, React.ComponentType<{ className?: string }>> = {
  admin: Crown,
  department_head: Shield,
  team_lead: Briefcase,
  project_manager: Briefcase,
  specialist: User,
  client: Eye
};

const RoleManagementModal = ({ open, onOpenChange }: RoleManagementModalProps) => {
  const { isAdmin, isDepartmentHead, user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<AppRole>('specialist');
  const [newUserTrafficSource, setNewUserTrafficSource] = useState<TrafficSourceType | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*');

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      setLoading(false);
      return;
    }

    const { data: roles, error: rolesError } = await supabase
      .from('user_roles')
      .select('*');

    if (rolesError) {
      console.error('Error fetching roles:', rolesError);
    }

    const usersWithRoles: UserWithRoles[] = (profiles || []).map(profile => ({
      id: profile.id,
      user_id: profile.user_id,
      email: profile.email,
      full_name: profile.full_name,
      roles: (roles || [])
        .filter(r => r.user_id === profile.user_id)
        .map(r => ({
          role: r.role as AppRole,
          traffic_source: r.traffic_source as TrafficSourceType | null
        }))
    }));

    setUsers(usersWithRoles);
    setLoading(false);
  };

  useEffect(() => {
    if (open) {
      fetchUsers();
    }
  }, [open]);

  const handleAddRole = async () => {
    if (!newUserEmail) {
      toast({
        title: 'Ошибка',
        description: 'Введите email пользователя',
        variant: 'destructive'
      });
      return;
    }

    // Find user by email
    const targetUser = users.find(u => u.email === newUserEmail);
    if (!targetUser) {
      toast({
        title: 'Ошибка',
        description: 'Пользователь не найден. Он должен сначала зарегистрироваться.',
        variant: 'destructive'
      });
      return;
    }

    // Check permissions
    if (!isAdmin()) {
      if (newUserRole === 'admin' || newUserRole === 'department_head') {
        toast({
          title: 'Ошибка',
          description: 'У вас нет прав назначать эту роль',
          variant: 'destructive'
        });
        return;
      }
    }

    const { error } = await supabase
      .from('user_roles')
      .insert({
        user_id: targetUser.user_id,
        role: newUserRole,
        traffic_source: newUserRole === 'department_head' ? newUserTrafficSource : null
      });

    if (error) {
      toast({
        title: 'Ошибка',
        description: error.message.includes('duplicate') 
          ? 'У пользователя уже есть эта роль' 
          : error.message,
        variant: 'destructive'
      });
      return;
    }

    toast({
      title: 'Успешно',
      description: `Роль "${roleLabels[newUserRole]}" назначена пользователю`
    });

    setNewUserEmail('');
    setNewUserRole('specialist');
    setNewUserTrafficSource(null);
    setShowAddForm(false);
    fetchUsers();
  };

  const handleRemoveRole = async (userId: string, role: AppRole) => {
    if (userId === user?.id) {
      toast({
        title: 'Ошибка',
        description: 'Вы не можете удалить свою роль',
        variant: 'destructive'
      });
      return;
    }

    const { error } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .eq('role', role);

    if (error) {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive'
      });
      return;
    }

    toast({
      title: 'Успешно',
      description: 'Роль удалена'
    });

    fetchUsers();
  };

  const getAvailableRoles = (): AppRole[] => {
    if (isAdmin()) {
      return ['admin', 'department_head', 'team_lead', 'project_manager', 'specialist', 'client'];
    }
    if (isDepartmentHead()) {
      return ['team_lead', 'project_manager', 'specialist'];
    }
    return [];
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl glass max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Управление ролями
          </DialogTitle>
          <DialogDescription>
            Назначайте роли пользователям для управления доступом
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add role form */}
          {!showAddForm ? (
            <Button onClick={() => setShowAddForm(true)} className="w-full gap-2">
              <UserPlus className="w-4 h-4" />
              Назначить роль
            </Button>
          ) : (
            <div className="p-4 rounded-lg border border-border bg-background/50 space-y-4">
              <div className="space-y-2">
                <Label>Email пользователя</Label>
                <Input
                  placeholder="user@example.com"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Роль</Label>
                <Select value={newUserRole} onValueChange={(v) => setNewUserRole(v as AppRole)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {getAvailableRoles().map(role => (
                      <SelectItem key={role} value={role}>
                        {roleLabels[role]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {newUserRole === 'department_head' && (
                <div className="space-y-2">
                  <Label>Источник трафика</Label>
                  <Select 
                    value={newUserTrafficSource || ''} 
                    onValueChange={(v) => setNewUserTrafficSource(v as TrafficSourceType)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите источник" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(trafficSourceLabels).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex gap-2">
                <Button onClick={handleAddRole} className="flex-1">
                  Назначить
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Отмена
                </Button>
              </div>
            </div>
          )}

          {/* Users list */}
          <div className="space-y-3">
            <h3 className="font-medium text-foreground">Пользователи</h3>
            
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : users.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                Пользователи не найдены
              </p>
            ) : (
              users.map(u => (
                <div 
                  key={u.id} 
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-background/50"
                >
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {u.full_name || u.email}
                    </p>
                    <p className="text-sm text-muted-foreground">{u.email}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {u.roles.length === 0 ? (
                        <Badge variant="outline">Без роли</Badge>
                      ) : (
                        u.roles.map((role, idx) => {
                          const Icon = roleIcons[role.role];
                          return (
                            <Badge 
                              key={idx} 
                              variant={role.role === 'admin' ? 'destructive' : 'secondary'}
                              className="gap-1"
                            >
                              <Icon className="w-3 h-3" />
                              {roleLabels[role.role]}
                              {role.traffic_source && ` (${trafficSourceLabels[role.traffic_source]})`}
                              {u.user_id !== user?.id && (isAdmin() || (isDepartmentHead() && !['admin', 'department_head'].includes(role.role))) && (
                                <button
                                  onClick={() => handleRemoveRole(u.user_id, role.role)}
                                  className="ml-1 hover:text-destructive-foreground"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </Badge>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RoleManagementModal;
