CREATE TABLE public.private_owners (
  user_id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.private_owners TO authenticated;
GRANT ALL ON public.private_owners TO service_role;
ALTER TABLE public.private_owners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can confirm their own private access"
ON public.private_owners FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));

INSERT INTO public.private_owners (user_id)
SELECT u.id FROM auth.users u
WHERE lower(u.email) = lower('kznexecutiveprotection@gmail.com')
ON CONFLICT (user_id) DO NOTHING;

DROP POLICY "Owners can select their companies" ON public.companies;
DROP POLICY "Owners can create their companies" ON public.companies;
DROP POLICY "Owners can update their companies" ON public.companies;

CREATE POLICY "Private owner can select companies"
ON public.companies FOR SELECT TO authenticated
USING (
  user_id = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.private_owners po
    WHERE po.user_id = (select auth.uid())
  )
);

CREATE POLICY "Private owner can create companies"
ON public.companies FOR INSERT TO authenticated
WITH CHECK (
  user_id = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.private_owners po
    WHERE po.user_id = (select auth.uid())
  )
);

CREATE POLICY "Private owner can update companies"
ON public.companies FOR UPDATE TO authenticated
USING (
  user_id = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.private_owners po
    WHERE po.user_id = (select auth.uid())
  )
)
WITH CHECK (
  user_id = (select auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.private_owners po
    WHERE po.user_id = (select auth.uid())
  )
);