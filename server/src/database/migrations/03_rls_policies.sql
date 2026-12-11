-- 03_rls_policies.sql


-- 1. HELPER FUNCTIONS
CREATE OR REPLACE FUNCTION public.is_workspace_member(p_workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members wm
    WHERE wm.workspace_id = p_workspace_id
      AND wm.user_id = (SELECT auth.uid())
  );
$$;

CREATE OR REPLACE FUNCTION public.has_workspace_role(
  p_workspace_id UUID,
  p_roles public.workspace_role[]
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members wm
    WHERE wm.workspace_id = p_workspace_id
      AND wm.user_id = (SELECT auth.uid())
      AND wm.role = ANY(p_roles)
  );
$$;

CREATE OR REPLACE FUNCTION public.can_view_profile(p_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    p_profile_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1
      FROM public.workspace_members mine
      JOIN public.workspace_members theirs
        ON theirs.workspace_id = mine.workspace_id
      WHERE mine.user_id = (SELECT auth.uid())
        AND theirs.user_id = p_profile_id
    );
$$;

REVOKE ALL ON FUNCTION public.is_workspace_member(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_workspace_role(UUID, public.workspace_role[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_view_profile(UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_workspace_member(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_workspace_role(UUID, public.workspace_role[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_view_profile(UUID) TO authenticated;

-- 2. ENABLE RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE subtasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generations ENABLE ROW LEVEL SECURITY;

-- 3. PROFILES
CREATE POLICY "Users can view their own and teammates profiles"
ON profiles FOR SELECT TO authenticated
USING (public.can_view_profile(id));

CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

-- 4. WORKSPACES
CREATE POLICY "Members can view their workspaces"
ON workspaces FOR SELECT TO authenticated
USING (public.is_workspace_member(id));

CREATE POLICY "Authenticated users can create workspaces"
ON workspaces FOR INSERT TO authenticated
WITH CHECK (created_by = (SELECT auth.uid()));

CREATE POLICY "Owners and admins can update workspaces"
ON workspaces FOR UPDATE TO authenticated
USING (public.has_workspace_role(id, ARRAY['owner', 'admin']::public.workspace_role[]))
WITH CHECK (public.has_workspace_role(id, ARRAY['owner', 'admin']::public.workspace_role[]));

CREATE POLICY "Owners can delete workspaces"
ON workspaces FOR DELETE TO authenticated
USING (public.has_workspace_role(id, ARRAY['owner']::public.workspace_role[]));

-- 5. WORKSPACE MEMBERS
CREATE POLICY "Members can view workspace membership"
ON workspace_members FOR SELECT TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Owners and admins can add non-owner members"
ON workspace_members FOR INSERT TO authenticated
WITH CHECK (
  role <> 'owner'
  AND public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
);

CREATE POLICY "Owners and admins can update non-owner roles"
ON workspace_members FOR UPDATE TO authenticated
USING (
  role <> 'owner'
  AND public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
)
WITH CHECK (
  role IN ('admin', 'member', 'viewer')
  AND public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
);

CREATE POLICY "Owners and admins can remove non-owners or non-owners can leave"
ON workspace_members FOR DELETE TO authenticated
USING (
  role <> 'owner'
  AND (
    user_id = (SELECT auth.uid())
    OR public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
  )
);

-- 6. WORKSPACE INVITATIONS
CREATE POLICY "Owners and admins can view workspace invitations"
ON workspace_invitations FOR SELECT TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[]));

CREATE POLICY "Owners and admins can create workspace invitations"
ON workspace_invitations FOR INSERT TO authenticated
WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[]));

CREATE POLICY "Owners and admins can update workspace invitations"
ON workspace_invitations FOR UPDATE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[]))
WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[]));

CREATE POLICY "Owners and admins can delete workspace invitations"
ON workspace_invitations FOR DELETE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[]));

-- 7. PROJECTS
CREATE POLICY "Workspace members can view projects"
ON projects FOR SELECT TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Owners, admins, and members can create projects"
ON projects FOR INSERT TO authenticated
WITH CHECK (
  created_by = (SELECT auth.uid())
  AND public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
);

CREATE POLICY "Owners, admins, and members can update projects"
ON projects FOR UPDATE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[]))
WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[]));

CREATE POLICY "Owners and admins can delete projects"
ON projects FOR DELETE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[]));

-- 8. TASKS
CREATE POLICY "Workspace members can view tasks"
ON tasks FOR SELECT TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Owners, admins, and members can create tasks"
ON tasks FOR INSERT TO authenticated
WITH CHECK (
  creator_id = (SELECT auth.uid())
  AND public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
);

CREATE POLICY "Owners, admins, and members can update tasks"
ON tasks FOR UPDATE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[]))
WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[]));

CREATE POLICY "Owners, admins, and members can delete tasks"
ON tasks FOR DELETE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[]));

-- 9. SUBTASKS
CREATE POLICY "Workspace members can view subtasks"
ON subtasks FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = subtasks.task_id
      AND public.is_workspace_member(t.workspace_id)
  )
);

CREATE POLICY "Owners, admins, and members can create subtasks"
ON subtasks FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = subtasks.task_id
      AND public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
  )
);

CREATE POLICY "Owners, admins, and members can update subtasks"
ON subtasks FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = subtasks.task_id
      AND public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = subtasks.task_id
      AND public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
  )
);

CREATE POLICY "Owners, admins, and members can delete subtasks"
ON subtasks FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = subtasks.task_id
      AND public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
  )
);

-- 10. COMMENTS
CREATE POLICY "Workspace members can view comments"
ON comments FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = comments.task_id
      AND public.is_workspace_member(t.workspace_id)
  )
);

CREATE POLICY "Owners, admins, and members can create comments"
ON comments FOR INSERT TO authenticated
WITH CHECK (
  author_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = comments.task_id
      AND public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
  )
);

CREATE POLICY "Authors, owners, and admins can update comments"
ON comments FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = comments.task_id
      AND (
        (
          comments.author_id = (SELECT auth.uid())
          AND public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
        )
        OR public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = comments.task_id
      AND (
        (
          comments.author_id = (SELECT auth.uid())
          AND public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
        )
        OR public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
      )
  )
);

CREATE POLICY "Authors, owners, and admins can delete comments"
ON comments FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM tasks t
    WHERE t.id = comments.task_id
      AND (
        (
          comments.author_id = (SELECT auth.uid())
          AND public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
        )
        OR public.has_workspace_role(t.workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
      )
  )
);

-- 11. AI GENERATIONS
CREATE POLICY "Workspace members can view AI generations"
ON ai_generations FOR SELECT TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Owners, admins, and members can create AI generations"
ON ai_generations FOR INSERT TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'member']::public.workspace_role[])
);