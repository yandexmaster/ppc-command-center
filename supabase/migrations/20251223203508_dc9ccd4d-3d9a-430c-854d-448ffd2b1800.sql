-- Add agency_name column to agency_settings table
ALTER TABLE public.agency_settings 
ADD COLUMN agency_name TEXT DEFAULT 'Рекламное агентство';

-- Update existing row if exists
UPDATE public.agency_settings 
SET agency_name = 'Рекламное агентство' 
WHERE agency_name IS NULL;