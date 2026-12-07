ALTER TABLE public.invoices ADD COLUMN IF NOT EXISTS vehicle_info jsonb;
ALTER TABLE public.quotes ADD COLUMN IF NOT EXISTS vehicle_info jsonb;