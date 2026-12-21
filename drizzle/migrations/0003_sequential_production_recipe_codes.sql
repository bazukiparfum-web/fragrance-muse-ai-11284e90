CREATE TABLE public.production_recipe_counter (singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton), next_number integer NOT NULL DEFAULT 11 CHECK (next_number BETWEEN 11 AND 100000));
GRANT ALL ON public.production_recipe_counter TO service_role;
ALTER TABLE public.production_recipe_counter ENABLE ROW LEVEL SECURITY;
INSERT INTO public.production_recipe_counter(singleton,next_number) VALUES(true,11);
CREATE TABLE public.production_recipe_allocations (recipe_code text PRIMARY KEY CHECK (recipe_code ~ '^[0-9]{5}$' AND recipe_code::integer BETWEEN 11 AND 99999), job_id uuid NOT NULL UNIQUE);
GRANT SELECT, INSERT ON public.production_recipe_allocations TO service_role;
ALTER TABLE public.production_recipe_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_queue ADD COLUMN recipe_code text;
CREATE UNIQUE INDEX production_queue_recipe_code_key ON public.production_queue(recipe_code);
CREATE FUNCTION public.assign_production_recipe() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
 IF TG_OP = 'UPDATE' AND OLD.recipe_code IS NOT NULL THEN
   IF NEW.recipe_code IS DISTINCT FROM OLD.recipe_code THEN RAISE EXCEPTION 'Assigned Recipe cannot be changed'; END IF;
   RETURN NEW;
 END IF;
 IF NEW.recipe_code IS NOT NULL THEN RAISE EXCEPTION 'Recipe must be assigned automatically'; END IF;
 SELECT next_number INTO n FROM public.production_recipe_counter WHERE singleton = true FOR UPDATE;
 IF n IS NULL OR n > 99999 THEN RAISE EXCEPTION 'Production Recipe codes exhausted; no numbers remain after 99999'; END IF;
 NEW.recipe_code := lpad(n::text,5,'0');
 INSERT INTO public.production_recipe_allocations(recipe_code,job_id) VALUES(NEW.recipe_code,NEW.id);
 UPDATE public.production_recipe_counter SET next_number=n+1 WHERE singleton=true;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.assign_production_recipe() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER production_queue_assign_recipe BEFORE INSERT OR UPDATE OF recipe_code ON public.production_queue FOR EACH ROW EXECUTE FUNCTION public.assign_production_recipe();
DO $$ DECLARE j record; BEGIN
 FOR j IN SELECT id FROM public.production_queue ORDER BY created_at ASC NULLS LAST, id ASC LOOP
   UPDATE public.production_queue SET recipe_code=NULL WHERE id=j.id;
 END LOOP;
END $$;
COMMENT ON COLUMN public.production_queue.recipe_code IS 'Immutable sequential PLC Recipe per production job; 00000-00010 reserved for maintenance.';