CREATE TABLE public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  slug text NOT NULL,
  company_name text NOT NULL,
  company_email text,
  company_phone text,
  company_alt_phone text,
  company_address text,
  company_website text,
  logo_url text,
  registration_number text,
  vat_number text,
  brand_color text,
  template_style text,
  bank_name text,
  bank_account_holder text,
  bank_account_number text,
  bank_branch_code text,
  bank_account_type text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, slug)
);

GRANT SELECT, INSERT, UPDATE ON public.companies TO authenticated;
GRANT ALL ON public.companies TO service_role;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can select their companies"
ON public.companies FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Owners can create their companies"
ON public.companies FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Owners can update their companies"
ON public.companies FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')))
WITH CHECK (user_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));

CREATE INDEX companies_user_id_idx ON public.companies (user_id);

CREATE TRIGGER update_companies_updated_at
BEFORE UPDATE ON public.companies
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.companies (
  user_id, slug, company_name, company_email, company_phone, company_alt_phone,
  company_address, logo_url, bank_name, bank_account_number, bank_branch_code
)
SELECT DISTINCT
  ur.user_id,
  'kzn-executive-protection',
  'KZN Executive Protection',
  'kznexecutiveprotection@gmail.com',
  '082 283 2402',
  '031 902 1457',
  '70 Inwabi Road, Isipingo, KwaZulu-Natal, 4133',
  'https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fkzn-executive-protection.jpg',
  'First National Bank (FNB)',
  '63038556403',
  '260225'
FROM public.user_roles ur
WHERE ur.role = 'admin'
ON CONFLICT (user_id, slug) DO NOTHING;

INSERT INTO public.companies (
  user_id, slug, company_name, company_email, company_phone, company_alt_phone,
  company_address, logo_url
)
SELECT DISTINCT
  ur.user_id,
  'z-boyz-towing-recovery',
  'Z Boyz Towing & Recovery',
  'zboyztowing@yahoo.com',
  '082 283 2402',
  '081 560 9824',
  'S261 Umlazi Township, Umlazi, KwaZulu-Natal, 4066',
  'https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fz-boyz-towing-recovery.png'
FROM public.user_roles ur
WHERE ur.role = 'admin'
ON CONFLICT (user_id, slug) DO NOTHING;

ALTER TABLE public.invoices ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.invoices ADD COLUMN company_snapshot jsonb;
ALTER TABLE public.quotes ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.quotes ADD COLUMN company_snapshot jsonb;
ALTER TABLE public.letterheads ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.letterheads ADD COLUMN company_snapshot jsonb;
ALTER TABLE public.clients ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.purchase_orders ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.expenses ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.payments ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.credit_notes ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.tasks ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.goals ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.meetings ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.folders ADD COLUMN company_id uuid REFERENCES public.companies(id);
ALTER TABLE public.user_files ADD COLUMN company_id uuid REFERENCES public.companies(id);

CREATE INDEX invoices_company_id_idx ON public.invoices (company_id, created_at DESC);
CREATE INDEX quotes_company_id_idx ON public.quotes (company_id, created_at DESC);
CREATE INDEX letterheads_company_id_idx ON public.letterheads (company_id, created_at DESC);
CREATE INDEX clients_company_id_idx ON public.clients (company_id, name);
CREATE INDEX purchase_orders_company_id_idx ON public.purchase_orders (company_id, created_at DESC);
CREATE INDEX expenses_company_id_idx ON public.expenses (company_id, created_at DESC);
CREATE INDEX payments_company_id_idx ON public.payments (company_id, created_at DESC);
CREATE INDEX credit_notes_company_id_idx ON public.credit_notes (company_id, created_at DESC);
CREATE INDEX tasks_company_id_idx ON public.tasks (company_id, created_at DESC);
CREATE INDEX goals_company_id_idx ON public.goals (company_id, created_at DESC);
CREATE INDEX meetings_company_id_idx ON public.meetings (company_id, created_at DESC);
CREATE INDEX folders_company_id_idx ON public.folders (company_id, created_at DESC);
CREATE INDEX user_files_company_id_idx ON public.user_files (company_id, created_at DESC);

WITH company_choices AS (
  SELECT p.user_id, p.company_name AS legacy_company_name, p.company_email, p.company_phone,
    p.company_address, p.company_website, p.logo_url, p.registration_number, p.vat_number,
    p.brand_color, p.template_style, p.bank_name, p.bank_account_holder, p.bank_account_number,
    p.bank_branch_code, p.bank_account_type, c.id AS company_id
  FROM public.profiles p
  JOIN public.companies c ON c.user_id = p.user_id
    AND c.slug = CASE
      WHEN lower(coalesce(p.company_name, '')) LIKE '%z%boyz%' OR lower(coalesce(p.company_name, '')) LIKE '%towing%recovery%'
        THEN 'z-boyz-towing-recovery'
      ELSE 'kzn-executive-protection'
    END
)
UPDATE public.invoices i
SET company_id = cc.company_id,
    company_snapshot = jsonb_build_object(
      'company_name', cc.legacy_company_name, 'company_email', cc.company_email,
      'company_phone', cc.company_phone, 'company_address', cc.company_address,
      'company_website', cc.company_website, 'logo_url', cc.logo_url,
      'registration_number', cc.registration_number, 'vat_number', cc.vat_number,
      'brand_color', cc.brand_color, 'template_style', cc.template_style,
      'bank_name', cc.bank_name, 'bank_account_holder', cc.bank_account_holder,
      'bank_account_number', cc.bank_account_number, 'bank_branch_code', cc.bank_branch_code,
      'bank_account_type', cc.bank_account_type
    )
FROM company_choices cc
WHERE i.user_id = cc.user_id AND i.company_id IS NULL;

UPDATE public.quotes q
SET company_id = i.company_id, company_snapshot = i.company_snapshot
FROM public.invoices i
WHERE FALSE;

WITH company_choices AS (
  SELECT p.*, c.id AS company_id
  FROM public.profiles p
  JOIN public.companies c ON c.user_id = p.user_id
    AND c.slug = CASE
      WHEN lower(coalesce(p.company_name, '')) LIKE '%z%boyz%' OR lower(coalesce(p.company_name, '')) LIKE '%towing%recovery%'
        THEN 'z-boyz-towing-recovery'
      ELSE 'kzn-executive-protection'
    END
)
UPDATE public.quotes q
SET company_id = cc.company_id,
    company_snapshot = jsonb_build_object(
      'company_name', cc.company_name, 'company_email', cc.company_email,
      'company_phone', cc.company_phone, 'company_address', cc.company_address,
      'company_website', cc.company_website, 'logo_url', cc.logo_url,
      'registration_number', cc.registration_number, 'vat_number', cc.vat_number,
      'brand_color', cc.brand_color, 'template_style', cc.template_style,
      'bank_name', cc.bank_name, 'bank_account_holder', cc.bank_account_holder,
      'bank_account_number', cc.bank_account_number, 'bank_branch_code', cc.bank_branch_code,
      'bank_account_type', cc.bank_account_type
    )
FROM company_choices cc
WHERE q.user_id = cc.user_id AND q.company_id IS NULL;

WITH company_choices AS (
  SELECT p.*, c.id AS company_id
  FROM public.profiles p
  JOIN public.companies c ON c.user_id = p.user_id
    AND c.slug = CASE
      WHEN lower(coalesce(p.company_name, '')) LIKE '%z%boyz%' OR lower(coalesce(p.company_name, '')) LIKE '%towing%recovery%'
        THEN 'z-boyz-towing-recovery'
      ELSE 'kzn-executive-protection'
    END
)
UPDATE public.letterheads l
SET company_id = cc.company_id,
    company_snapshot = jsonb_build_object(
      'company_name', cc.company_name, 'company_email', cc.company_email,
      'company_phone', cc.company_phone, 'company_address', cc.company_address,
      'company_website', cc.company_website, 'logo_url', cc.logo_url,
      'registration_number', cc.registration_number, 'vat_number', cc.vat_number,
      'brand_color', cc.brand_color, 'template_style', cc.template_style,
      'bank_name', cc.bank_name, 'bank_account_holder', cc.bank_account_holder,
      'bank_account_number', cc.bank_account_number, 'bank_branch_code', cc.bank_branch_code,
      'bank_account_type', cc.bank_account_type
    )
FROM company_choices cc
WHERE l.user_id = cc.user_id AND l.company_id IS NULL;

UPDATE public.clients r SET company_id = c.id
FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.purchase_orders r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.expenses r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.payments r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.credit_notes r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.tasks r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.goals r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.meetings r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.folders r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;
UPDATE public.user_files r SET company_id = c.id FROM public.companies c
WHERE c.user_id = r.user_id AND c.slug = 'kzn-executive-protection' AND r.company_id IS NULL;