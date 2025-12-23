-- Add report_language column to agency_settings
ALTER TABLE public.agency_settings 
ADD COLUMN report_language text NOT NULL DEFAULT 'en';

-- Update existing records
UPDATE public.agency_settings SET report_language = 'en' WHERE report_language IS NULL;