CREATE TABLE public.app_themes (
  id text PRIMARY KEY DEFAULT 'default',
  colors jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.app_themes TO anon, authenticated;
GRANT ALL ON public.app_themes TO service_role;
ALTER TABLE public.app_themes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read the app theme" ON public.app_themes FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.app_themes (id, colors) VALUES ('default', '{}'::jsonb);

CREATE TABLE public.app_write_keys (
  name text PRIMARY KEY,
  key_hash text NOT NULL
);
GRANT ALL ON public.app_write_keys TO service_role;
ALTER TABLE public.app_write_keys ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.save_app_theme(p_key text, p_colors jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  entry record;
BEGIN
  IF p_key IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.app_write_keys
    WHERE name = 'theme' AND key_hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')
  ) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF p_colors IS NULL OR jsonb_typeof(p_colors) <> 'object' THEN
    RAISE EXCEPTION 'colors must be an object' USING ERRCODE = '22023';
  END IF;
  FOR entry IN SELECT key, value FROM jsonb_each(p_colors) LOOP
    IF entry.key !~ '^[a-zA-Z]{1,40}$'
       OR jsonb_typeof(entry.value) <> 'string'
       OR (entry.value #>> '{}') !~ '^#[0-9a-fA-F]{6}$' THEN
      RAISE EXCEPTION 'invalid color' USING ERRCODE = '22023';
    END IF;
  END LOOP;
  INSERT INTO public.app_themes (id, colors, updated_at) VALUES ('default', p_colors, now())
  ON CONFLICT (id) DO UPDATE SET colors = EXCLUDED.colors, updated_at = EXCLUDED.updated_at;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.save_app_theme(text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_app_theme(text, jsonb) TO anon, authenticated, service_role;