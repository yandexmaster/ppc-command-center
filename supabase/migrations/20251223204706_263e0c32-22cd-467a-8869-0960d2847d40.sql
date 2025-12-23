-- Add logo_url column to agency_settings
ALTER TABLE public.agency_settings 
ADD COLUMN logo_url text;

-- Create storage bucket for agency logos
INSERT INTO storage.buckets (id, name, public)
VALUES ('agency-logos', 'agency-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to view logos
CREATE POLICY "Anyone can view agency logos"
ON storage.objects FOR SELECT
USING (bucket_id = 'agency-logos');

-- Allow admins to upload logos
CREATE POLICY "Admins can upload agency logos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'agency-logos' 
  AND public.has_role(auth.uid(), 'admin')
);

-- Allow admins to update logos
CREATE POLICY "Admins can update agency logos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'agency-logos' 
  AND public.has_role(auth.uid(), 'admin')
);

-- Allow admins to delete logos
CREATE POLICY "Admins can delete agency logos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'agency-logos' 
  AND public.has_role(auth.uid(), 'admin')
);