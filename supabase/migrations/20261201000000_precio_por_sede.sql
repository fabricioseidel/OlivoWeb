/* Migration: precio de venta por sede (sucursal) */
/* Date: 2026-12-01 */

/*
 * `products.sale_price` es el precio de la sede principal (minimarket) y el
 * de la tienda web. Una sede que no es la principal puede tener su propio
 * precio normal en `branch_prices`; si no tiene fila, cobra el de la
 * principal. La oferta (`offer_price`/`offer_ends_at`) sigue siendo una sola
 * para todas las sedes.
 *
 * Cambiar el precio en la principal no cambia el de las otras sedes: antes de
 * cambiarlo, las sedes que tienen ese producto (fila en `branch_stock`) y no
 * tenían precio propio se quedan con el precio de antes. Para cambiarlo en
 * todas, el POS borra después las filas de ese producto ("Aplicar en todas
 * las sedes").
 */

CREATE TABLE IF NOT EXISTS public.branch_prices (
  branch_id uuid NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  product_barcode text NOT NULL
    REFERENCES public.products(barcode) ON UPDATE CASCADE ON DELETE CASCADE,
  sale_price double precision NOT NULL CHECK (sale_price > 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text,
  PRIMARY KEY (branch_id, product_barcode)
);

ALTER TABLE public.branch_prices ENABLE ROW LEVEL SECURITY;
-- Sin políticas: sólo el service_role (servidores del POS y OlivoWeb).
REVOKE ALL ON public.branch_prices FROM anon, authenticated;
GRANT ALL ON public.branch_prices TO service_role;

CREATE OR REPLACE FUNCTION public.congelar_precio_de_sedes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF COALESCE(OLD.sale_price, 0) > 0 AND NEW.sale_price IS DISTINCT FROM OLD.sale_price THEN
    INSERT INTO public.branch_prices (branch_id, product_barcode, sale_price, updated_by)
    SELECT b.id, NEW.barcode, OLD.sale_price, 'precio anterior de la principal'
      FROM public.branches b
     WHERE b.is_active
       AND NOT COALESCE(b.is_default, false)
       AND EXISTS (
         SELECT 1 FROM public.branch_stock bs
          WHERE bs.branch_id = b.id AND bs.product_barcode = NEW.barcode
       )
    ON CONFLICT (branch_id, product_barcode) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.congelar_precio_de_sedes() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER products_congela_precio_de_sedes
  AFTER UPDATE OF sale_price ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.congelar_precio_de_sedes();
