import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface AgencySettings {
  aiAssistantsEnabled: boolean;
}

export const useAgencySettings = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AgencySettings>({
    aiAssistantsEnabled: true,
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('agency_settings')
        .select('ai_assistants_enabled')
        .limit(1)
        .maybeSingle();

      if (data) {
        setSettings({
          aiAssistantsEnabled: data.ai_assistants_enabled,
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
          const newData = payload.new as { ai_assistants_enabled: boolean };
          setSettings({
            aiAssistantsEnabled: newData.ai_assistants_enabled,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    ...settings,
    loading,
    refetch: fetchSettings,
  };
};
