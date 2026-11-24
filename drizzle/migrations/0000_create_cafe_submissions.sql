CREATE TABLE public.cafe_submissions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 kind text NOT NULL CHECK (kind IN ('enquiry','story')),
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
 email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
 title text NOT NULL DEFAULT '' CHECK (char_length(title) <= 160),
 message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 3000),
 status text NOT NULL DEFAULT 'pending' CHECK (status = 'pending'),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.cafe_submissions TO anon, authenticated;
GRANT ALL ON public.cafe_submissions TO service_role;
ALTER TABLE public.cafe_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors may submit pending messages" ON public.cafe_submissions FOR INSERT TO anon, authenticated WITH CHECK (status = 'pending');
CREATE INDEX cafe_submissions_email_created_idx ON public.cafe_submissions (email, created_at);
CREATE FUNCTION public.limit_cafe_submissions() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(lower(NEW.email)));
 IF EXISTS (SELECT 1 FROM public.cafe_submissions WHERE lower(email) = lower(NEW.email) AND created_at > now() - interval '1 minute') THEN
 RAISE EXCEPTION 'Please wait a minute before submitting again.';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER cafe_submission_limit BEFORE INSERT ON public.cafe_submissions FOR EACH ROW EXECUTE FUNCTION public.limit_cafe_submissions();