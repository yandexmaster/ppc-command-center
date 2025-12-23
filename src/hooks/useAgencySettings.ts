import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AgencySettings {
  aiAssistantsEnabled: boolean;
  agencyName: string;
}

export const useAgencySettings = () => {
  const [settings, setSettings] = useState<AgencySettings>({
    aiAssistantsEnabled: true,
    agencyName: 'Рекламное агентство',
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
        .select('ai_assistants_enabled, agency_name')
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
          const newData = payload.new as { ai_assistants_enabled: boolean; agency_name: string };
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
    loading,
    refetch: fetchSettings,
  };
};
