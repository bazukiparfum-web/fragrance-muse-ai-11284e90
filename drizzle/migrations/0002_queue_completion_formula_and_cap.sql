CREATE OR REPLACE FUNCTION public.trim_production_queue()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.production_queue
  WHERE status = 'completed'
    AND id IN (
      SELECT id FROM public.production_queue
      WHERE status = 'completed'
      ORDER BY coalesce(completed_at, created_at) ASC
      LIMIT GREATEST(0, (SELECT count(*) FROM public.production_queue) - 500)
    );
$$;
REVOKE EXECUTE ON FUNCTION public.trim_production_queue() FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.production_queue_after_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed'
     AND NEW.fragrance_code IS NOT NULL AND NEW.formula IS NOT NULL THEN
    INSERT INTO public.machine_formulas (fragrance_code, saved_scent_id, formula_name, notes_formula, total_volume_ml)
    VALUES (NEW.fragrance_code, NEW.saved_scent_id, NEW.fragrance_code, NEW.formula,
            NULLIF(regexp_replace(coalesce(NEW.size,''), '[^0-9.]', '', 'g'), '')::numeric)
    ON CONFLICT (fragrance_code) DO NOTHING;
  END IF;
  PERFORM public.trim_production_queue();
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.production_queue_after_change() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS production_queue_after_change ON public.production_queue;
CREATE TRIGGER production_queue_after_change
AFTER INSERT OR UPDATE OF status ON public.production_queue
FOR EACH ROW EXECUTE FUNCTION public.production_queue_after_change();