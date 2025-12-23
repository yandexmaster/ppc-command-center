import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { currentUser } from '@/data/mockData';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Bot, Building2, FileText, Upload, X, Image } from 'lucide-react';
import { ReportLanguage } from '@/hooks/useAgencySettings';

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SettingsModal = ({ open, onOpenChange }: SettingsModalProps) => {
  const { isAdmin } = useAuth();
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [aiAssistantsEnabled, setAiAssistantsEnabled] = useState(true);
  const [agencyName, setAgencyName] = useState('Рекламное агентство');
  const [reportLanguage, setReportLanguage] = useState<ReportLanguage>('en');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [loadingAiSetting, setLoadingAiSetting] = useState(false);
  const [savingAgencyName, setSavingAgencyName] = useState(false);
  const [savingLanguage, setSavingLanguage] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Fetch agency settings on open
  useEffect(() => {
    if (open && isAdmin()) {
      fetchAgencySettings();
    }
  }, [open]);

  const fetchAgencySettings = async () => {
    const { data, error } = await supabase
      .from('agency_settings')
      .select('ai_assistants_enabled, agency_name, report_language, logo_url')
      .limit(1)
      .maybeSingle();
    
    if (data) {
      setAiAssistantsEnabled(data.ai_assistants_enabled);
      setAgencyName(data.agency_name || 'Рекламное агентство');
      setReportLanguage((data.report_language as ReportLanguage) || 'en');
      setLogoUrl(data.logo_url || null);
    }
  };

  const handleAiToggle = async (enabled: boolean) => {
    setLoadingAiSetting(true);
    try {
      const { error } = await supabase
        .from('agency_settings')
        .update({ ai_assistants_enabled: enabled })
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Update all rows
      
      if (error) throw error;
      
      setAiAssistantsEnabled(enabled);
      toast.success(enabled ? 'ИИ-ассистенты включены' : 'ИИ-ассистенты отключены');
    } catch (error) {
      console.error('Error updating AI settings:', error);
      toast.error('Ошибка при сохранении настройки');
    } finally {
      setLoadingAiSetting(false);
    }
  };

  const handleSaveAgencyName = async () => {
    setSavingAgencyName(true);
    try {
      const { error } = await supabase
        .from('agency_settings')
        .update({ agency_name: agencyName })
        .neq('id', '00000000-0000-0000-0000-000000000000');
      
      if (error) throw error;
      
      toast.success('Название агентства сохранено');
    } catch (error) {
      console.error('Error updating agency name:', error);
      toast.error('Ошибка при сохранении названия');
    } finally {
      setSavingAgencyName(false);
    }
  };

  const handleLanguageChange = async (lang: ReportLanguage) => {
    setSavingLanguage(true);
    try {
      const { error } = await supabase
        .from('agency_settings')
        .update({ report_language: lang })
        .neq('id', '00000000-0000-0000-0000-000000000000');
      
      if (error) throw error;
      
      setReportLanguage(lang);
      toast.success(lang === 'ru' ? 'Язык отчёта: Русский' : 'Report language: English');
    } catch (error) {
      console.error('Error updating report language:', error);
      toast.error('Ошибка при сохранении языка');
    } finally {
      setSavingLanguage(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Пожалуйста, выберите изображение');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Размер файла не должен превышать 2MB');
      return;
    }

    setUploadingLogo(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('agency-logos')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('agency-logos')
        .getPublicUrl(fileName);

      const newLogoUrl = urlData.publicUrl;

      // Update agency settings
      const { error: updateError } = await supabase
        .from('agency_settings')
        .update({ logo_url: newLogoUrl })
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (updateError) throw updateError;

      setLogoUrl(newLogoUrl);
      toast.success('Логотип загружен');
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error('Ошибка при загрузке логотипа');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    setUploadingLogo(true);
    try {
      // Update agency settings to remove logo
      const { error } = await supabase
        .from('agency_settings')
        .update({ logo_url: null })
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (error) throw error;

      setLogoUrl(null);
      toast.success('Логотип удалён');
    } catch (error) {
      console.error('Error removing logo:', error);
      toast.error('Ошибка при удалении логотипа');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = () => {
    toast.success('Настройки сохранены');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Настройки</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Profile Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Профиль</h3>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="name">Имя</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ваше имя"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Preferences Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground">Настройки</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Уведомления</Label>
                  <p className="text-xs text-muted-foreground">
                    Получать уведомления о важных событиях
                  </p>
                </div>
                <Switch
                  checked={notifications}
                  onCheckedChange={setNotifications}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Тёмная тема</Label>
                  <p className="text-xs text-muted-foreground">
                    Использовать тёмную цветовую схему
                  </p>
                </div>
                <Switch
                  checked={darkMode}
                  onCheckedChange={setDarkMode}
                />
              </div>
            </div>
          </div>

          {/* Agency Settings - Admin Only */}
          {isAdmin() && (
            <>
              <Separator />
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Агентство
                </h3>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="agencyName">Название агентства</Label>
                    <div className="flex gap-2">
                      <Input
                        id="agencyName"
                        value={agencyName}
                        onChange={(e) => setAgencyName(e.target.value)}
                        placeholder="Название вашего агентства"
                      />
                      <Button 
                        size="sm" 
                        onClick={handleSaveAgencyName}
                        disabled={savingAgencyName}
                      >
                        {savingAgencyName ? '...' : 'Сохранить'}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Отображается в отчётах и документах
                    </p>
                  </div>
                  
                  {/* Logo Upload */}
                  <div className="space-y-2">
                    <Label>Логотип агентства</Label>
                    {logoUrl ? (
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-lg border border-border overflow-hidden bg-muted flex items-center justify-center">
                          <img 
                            src={logoUrl} 
                            alt="Agency logo" 
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleRemoveLogo}
                          disabled={uploadingLogo}
                          className="text-destructive"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Удалить
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-16 rounded-lg border border-dashed border-border bg-muted/50 flex items-center justify-center">
                          <Image className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <label className="cursor-pointer">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                            disabled={uploadingLogo}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            disabled={uploadingLogo}
                          >
                            <span>
                              <Upload className="w-4 h-4 mr-1" />
                              {uploadingLogo ? 'Загрузка...' : 'Загрузить'}
                            </span>
                          </Button>
                        </label>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Отображается в PDF отчётах. Макс. размер: 2MB
                    </p>
                  </div>
                </div>
              </div>

              <Separator />
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Отчёты
                </h3>
                <div className="space-y-2">
                  <Label>Язык PDF отчётов</Label>
                  <Select
                    value={reportLanguage}
                    onValueChange={(value) => handleLanguageChange(value as ReportLanguage)}
                    disabled={savingLanguage}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Выберите язык" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ru">Русский</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Язык текста в PDF отчётах по проектам
                  </p>
                </div>
              </div>

              <Separator />
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Bot className="h-4 w-4" />
                  ИИ-ассистенты
                </h3>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Включить ИИ-ассистентов</Label>
                    <p className="text-xs text-muted-foreground">
                      Включить или отключить ИИ-ассистентов для всего агентства
                    </p>
                  </div>
                  <Switch
                    checked={aiAssistantsEnabled}
                    onCheckedChange={handleAiToggle}
                    disabled={loadingAiSetting}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Отмена
          </Button>
          <Button onClick={handleSave}>
            Сохранить
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsModal;
