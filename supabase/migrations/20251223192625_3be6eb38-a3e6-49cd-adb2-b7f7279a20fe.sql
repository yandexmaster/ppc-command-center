-- Enable realtime for agency_settings
ALTER PUBLICATION supabase_realtime ADD TABLE public.agency_settings;

-- Allow all authenticated users to view agency settings (they need to know if AI is enabled)
CREATE POLICY "Authenticated users can view agency settings"
ON public.agency_settings
FOR SELECT
USING (auth.uid() IS NOT NULL);