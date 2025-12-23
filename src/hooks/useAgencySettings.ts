import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type ReportLanguage = 'ru' | 'en';

interface AgencySettings {
  aiAssistantsEnabled: boolean;
  agencyName: string;
  reportLanguage: ReportLanguage;
  logoUrl: string | null;
}

export const useAgencySettings = () => {
  const [settings, setSettings] = useState<AgencySettings>({
    aiAssistantsEnabled: true,
    agencyName: 'Рекламное агентство',
    reportLanguage: 'en',
    logoUrl: null,
  });
  const [loading, setLoading] = useState(true);
  const previousAiEnabled = useRef<boolean | null>(null);
  const isInitialLoad = useRef(true);

  const fetchSettings = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('agency_settings')
        .select('ai_assistants_enabled, agency_name, report_language, logo_url')
        .limit(1)
        .maybeSingle();

      if (data) {
        const newValue = data.ai_assistants_enabled;
        
        // Show notification only after initial load and when value changes
        if (!isInitialLoad.current && previousAiEnabled.current !== null && previousAiEnabled.current !== newValue) {
          if (!newValue) {
            toast.info('ИИ-ассистенты отключены', {
              description: 'Администратор отключил ИИ-функции для агентства',
            });
          } else {
            toast.success('ИИ-ассистенты включены', {
              description: 'Администратор включил ИИ-функции для агентства',
            });
          }
        }
        
        previousAiEnabled.current = newValue;
        isInitialLoad.current = false;
        
        setSettings({
          aiAssistantsEnabled: newValue,
          agencyName: data.agency_name || 'Рекламное агентство',
          reportLanguage: (data.report_language as ReportLanguage) || 'en',
          logoUrl: data.logo_url || null,
        });
      }
    } catch (error) {
      console.error('Error fetching agency settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('agency-settings-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'agency_settings',
        },
        (payload) => {
          const newData = payload.new as { ai_assistants_enabled: boolean; agency_name: string; report_language: string; logo_url: string | null };
          const newValue = newData.ai_assistants_enabled;
          
          // Show notification when value changes via realtime
          if (previousAiEnabled.current !== null && previousAiEnabled.current !== newValue) {
            if (!newValue) {
              toast.info('ИИ-ассистенты отключены', {
                description: 'Администратор отключил ИИ-функции для агентства',
              });
            } else {
              toast.success('ИИ-ассистенты включены', {
                description: 'Администратор включил ИИ-функции для агентства',
              });
            }
          }
          
          previousAiEnabled.current = newValue;
          
          setSettings({
            aiAssistantsEnabled: newValue,
            agencyName: newData.agency_name || 'Рекламное агентство',
            reportLanguage: (newData.report_language as ReportLanguage) || 'en',
            logoUrl: newData.logo_url || null,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return {
    aiAssistantsEnabled: settings.aiAssistantsEnabled,
    agencyName: settings.agencyName,
    reportLanguage: settings.reportLanguage,
    logoUrl: settings.logoUrl,
    loading,
    refetch: fetchSettings,
  };
};
