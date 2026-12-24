ALTER TABLE public.app_themes ADD COLUMN board_caption text;

CREATE FUNCTION public.save_board_caption(p_key text, p_caption text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_key IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.app_write_keys
    WHERE name = 'theme' AND key_hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex')
  ) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF p_caption IS NOT NULL AND char_length(p_caption) > 300 THEN
    RAISE EXCEPTION 'caption too long' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.app_themes (id, board_caption, updated_at)
  VALUES ('default', NULLIF(btrim(p_caption), ''), now())
  ON CONFLICT (id) DO UPDATE SET board_caption = EXCLUDED.board_caption, updated_at = EXCLUDED.updated_at;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.save_board_caption(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_board_caption(text, text) TO anon, authenticated, service_role;