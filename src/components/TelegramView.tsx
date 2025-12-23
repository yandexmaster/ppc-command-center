import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { MessageCircle, Bell, Clock, Check, Link2, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

const TelegramView = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [botToken, setBotToken] = useState('');
  const [notifications, setNotifications] = useState({
    dailyReminder: true,
    urgentAlerts: true,
    weeklyReport: false,
    hypothesisReminder: true,
  });

  const handleConnect = () => {
    if (botToken) {
      setIsConnected(true);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-[#26A5E4]/20 flex items-center justify-center mx-auto mb-4">
          <MessageCircle className="w-8 h-8 text-[#26A5E4]" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Telegram интеграция</h2>
        <p className="text-muted-foreground mt-2">
          Получайте уведомления и отчеты прямо в Telegram
        </p>
      </div>

      {/* Connection status */}
      <div className={cn(
        "glass rounded-2xl p-6 text-center",
        isConnected ? "border-success/30" : "border-border"
      )}>
        {isConnected ? (
          <div className="animate-fade-in">
            <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6 text-success" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">Бот подключен</h3>
            <p className="text-sm text-muted-foreground">@ppc_dashboard_bot</p>
            <Button variant="outline" className="mt-4" onClick={() => setIsConnected(false)}>
              Отключить
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto">
              <Link2 className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-1">Подключите бота</h3>
              <p className="text-sm text-muted-foreground">Введите токен вашего Telegram бота</p>
            </div>
            <div className="max-w-sm mx-auto space-y-3">
              <Input
                placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                value={botToken}
                onChange={(e) => setBotToken(e.target.value)}
                className="bg-background/50"
              />
              <Button onClick={handleConnect} className="w-full" disabled={!botToken}>
                Подключить
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Notification settings */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-foreground mb-6 flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Настройки уведомлений
        </h3>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Ежедневное напоминание</p>
              <p className="text-sm text-muted-foreground">«Пора заполнить отчет!»</p>
            </div>
            <Switch
              checked={notifications.dailyReminder}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, dailyReminder: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Срочные алерты</p>
              <p className="text-sm text-muted-foreground">При критичных изменениях метрик</p>
            </div>
            <Switch
              checked={notifications.urgentAlerts}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, urgentAlerts: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Еженедельный отчет</p>
              <p className="text-sm text-muted-foreground">Сводка по всем проектам</p>
            </div>
            <Switch
              checked={notifications.weeklyReport}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, weeklyReport: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Напоминание о гипотезах</p>
              <p className="text-sm text-muted-foreground">Когда приходит время проверки</p>
            </div>
            <Switch
              checked={notifications.hypothesisReminder}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, hypothesisReminder: checked })
              }
            />
          </div>
        </div>
      </div>

      {/* Schedule */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-foreground mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Время напоминаний
        </h3>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-muted-foreground">Утреннее напоминание</Label>
            <Input type="time" defaultValue="09:00" className="mt-2 bg-background/50" />
          </div>
          <div>
            <Label className="text-muted-foreground">Вечерний отчет</Label>
            <Input type="time" defaultValue="18:00" className="mt-2 bg-background/50" />
          </div>
        </div>
      </div>

      {/* Test message */}
      {isConnected && (
        <div className="glass rounded-2xl p-6">
          <h3 className="font-semibold text-foreground mb-4">Тестовое сообщение</h3>
          <Button variant="outline" className="w-full">
            <Send className="w-4 h-4 mr-2" />
            Отправить тестовое уведомление
          </Button>
        </div>
      )}
    </div>
  );
};

export default TelegramView;
