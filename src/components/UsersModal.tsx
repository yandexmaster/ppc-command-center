import { useState } from 'react';
import {
  Dialog,
  DialogContent,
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
import { Plus, Trash2, Mail } from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'specialist';
}

interface UsersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const mockUsers: User[] = [
  { id: '1', name: 'Алексей Петров', email: 'alex@company.com', role: 'admin' },
  { id: '2', name: 'Мария Иванова', email: 'maria@company.com', role: 'manager' },
  { id: '3', name: 'Дмитрий Сидоров', email: 'dmitry@company.com', role: 'specialist' },
];

const roleLabels = {
  admin: 'Администратор',
  manager: 'Менеджер',
  specialist: 'Специалист',
};

const roleColors = {
  admin: 'destructive' as const,
  manager: 'secondary' as const,
  specialist: 'outline' as const,
};

const UsersModal = ({ open, onOpenChange }: UsersModalProps) => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'manager' | 'specialist'>('specialist');

  const handleAddUser = () => {
    if (!newUserEmail) {
      toast.error('Введите email пользователя');
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      name: newUserEmail.split('@')[0],
      email: newUserEmail,
      role: newUserRole,
    };

    setUsers([...users, newUser]);
    setNewUserEmail('');
    setNewUserRole('specialist');
    setShowAddForm(false);
    toast.success('Приглашение отправлено');
  };

  const handleRemoveUser = (userId: string) => {
    setUsers(users.filter(u => u.id !== userId));
    toast.success('Пользователь удалён');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] glass">
        <DialogHeader>
          <DialogTitle>Управление пользователями</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* User List */}
          <div className="space-y-2">
            {users.map((user) => (
              <div 
                key={user.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={roleColors[user.role]}>
                    {roleLabels[user.role]}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => handleRemoveUser(user.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Add User Form */}
          {showAddForm ? (
            <div className="space-y-3 p-4 rounded-lg border border-border bg-muted/30">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="user@company.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Роль</Label>
                <Select value={newUserRole} onValueChange={(v) => setNewUserRole(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="specialist">Специалист</SelectItem>
                    <SelectItem value="manager">Менеджер</SelectItem>
                    <SelectItem value="admin">Администратор</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setShowAddForm(false)} className="flex-1">
                  Отмена
                </Button>
                <Button onClick={handleAddUser} className="flex-1">
                  <Mail className="w-4 h-4 mr-2" />
                  Отправить
                </Button>
              </div>
            </div>
          ) : (
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setShowAddForm(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Добавить пользователя
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UsersModal;
