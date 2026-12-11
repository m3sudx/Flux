-- Add project lifecycle status using the task status vocabulary.
-- IF NOT EXISTS keeps this safe if the column was added manually already.
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS status public.task_status NOT NULL DEFAULT 'backlog';
