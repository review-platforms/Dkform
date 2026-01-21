-- Create forms table to store form projects
CREATE TABLE public.forms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  recipient_emails TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create submissions table with JSONB for dynamic data
CREATE TABLE public.submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  form_id UUID NOT NULL REFERENCES public.forms(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}',
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Public policies for forms (read-only for form submission endpoint)
CREATE POLICY "Forms are publicly readable"
  ON public.forms FOR SELECT
  USING (true);

CREATE POLICY "Forms are publicly insertable"
  ON public.forms FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Forms are publicly updatable"
  ON public.forms FOR UPDATE
  USING (true);

CREATE POLICY "Forms are publicly deletable"
  ON public.forms FOR DELETE
  USING (true);

-- Public policies for submissions (allow insert from any origin)
CREATE POLICY "Submissions are publicly readable"
  ON public.submissions FOR SELECT
  USING (true);

CREATE POLICY "Submissions are publicly insertable"
  ON public.submissions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Submissions are publicly deletable"
  ON public.submissions FOR DELETE
  USING (true);

-- Create index for faster queries
CREATE INDEX idx_submissions_form_id ON public.submissions(form_id);
CREATE INDEX idx_submissions_created_at ON public.submissions(created_at DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger for forms
CREATE TRIGGER update_forms_updated_at
  BEFORE UPDATE ON public.forms
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();