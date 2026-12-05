CREATE TABLE public.assistant_memories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 category text NOT NULL CHECK (category IN ('name','preference','goal','project','detail')),
 content text NOT NULL CHECK (length(trim(content)) BETWEEN 1 AND 1200),
 sensitive boolean NOT NULL DEFAULT false,
 consent_given boolean NOT NULL DEFAULT false CHECK (consent_given),
 sensitive_consent boolean NOT NULL DEFAULT false CHECK (NOT sensitive OR sensitive_consent),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assistant_memories TO authenticated;
GRANT ALL ON public.assistant_memories TO service_role;
ALTER TABLE public.assistant_memories ENABLE ROW LEVEL SECURITY;
CREATE POLICY memories_select ON public.assistant_memories FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY memories_insert ON public.assistant_memories FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY memories_update ON public.assistant_memories FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY memories_delete ON public.assistant_memories FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX assistant_memories_owner_updated_idx ON public.assistant_memories (user_id, updated_at DESC);
