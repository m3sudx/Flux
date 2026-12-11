import { createUserSupabaseClient } from "../../config/supabase";
import { ApiError } from "../../utils/ApiError";
import { CreateCommentInput, UpdateCommentInput } from "./comments.schema";

interface AuthorProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
}

function normalizeAuthor(raw: unknown): AuthorProfile | null {
  if (!raw) return null;
  if (Array.isArray(raw)) {
    return (raw[0] as AuthorProfile | undefined) ?? null;
  }
  return raw as AuthorProfile;
}

export const commentsService = {
  async getMembershipAndVerifyTask(
    accessToken: string,
    workspaceId: string,
    taskId: string,
    userId: string
  ) {
    const supabase = createUserSupabaseClient(accessToken);

    const { data: membership, error: memberError } = await supabase
      .from("workspace_members")
      .select("role")
      .eq("workspace_id", workspaceId)
      .eq("user_id", userId)
      .maybeSingle();

    if (memberError) {
      throw new ApiError(500, memberError.message);
    }

    if (!membership) {
      throw new ApiError(403, "You do not have access to this workspace");
    }

    const { data: task, error: taskError } = await supabase
      .from("tasks")
      .select("id")
      .eq("id", taskId)
      .eq("workspace_id", workspaceId)
      .maybeSingle();

    if (taskError) {
      throw new ApiError(500, taskError.message);
    }

    if (!task) {
      throw new ApiError(404, "Task not found in this workspace");
    }

    return { supabase, role: membership.role as string };
  },

  async createComment(
    accessToken: string,
    workspaceId: string,
    taskId: string,
    userId: string,
    input: CreateCommentInput
  ) {
    const { supabase, role } = await this.getMembershipAndVerifyTask(
      accessToken,
      workspaceId,
      taskId,
      userId
    );

    if (!["owner", "admin", "member"].includes(role)) {
      throw new ApiError(403, "Viewers cannot post comments");
    }

    const { data, error } = await supabase
      .from("comments")
      .insert({
        task_id: taskId,
        author_id: userId,
        body: input.body,
      })
      .select(
        `
        id,
        task_id,
        author_id,
        body,
        created_at,
        updated_at,
        author:profiles (
          id,
          full_name,
          avatar_url
        )
      `
      )
      .single();

    if (error) {
      if (error.code === "42501") {
        throw new ApiError(403, "Insufficient permissions to create comment");
      }
      throw new ApiError(500, error.message);
    }

    return {
      ...data,
      author: normalizeAuthor(data.author),
    };
  },

  async listComments(
    accessToken: string,
    workspaceId: string,
    taskId: string,
    userId: string
  ) {
    const { supabase } = await this.getMembershipAndVerifyTask(
      accessToken,
      workspaceId,
      taskId,
      userId
    );

    const { data, error } = await supabase
      .from("comments")
      .select(
        `
        id,
        task_id,
        author_id,
        body,
        created_at,
        updated_at,
        author:profiles (
          id,
          full_name,
          avatar_url
        )
      `
      )
      .eq("task_id", taskId)
      .order("created_at", { ascending: true });

    if (error) {
      throw new ApiError(500, error.message);
    }

    return (data ?? []).map((row) => ({
      ...row,
      author: normalizeAuthor(row.author),
    }));
  },

  async updateComment(
    accessToken: string,
    workspaceId: string,
    taskId: string,
    commentId: string,
    userId: string,
    input: UpdateCommentInput
  ) {
    const { supabase, role } = await this.getMembershipAndVerifyTask(
      accessToken,
      workspaceId,
      taskId,
      userId
    );

    if (!["owner", "admin", "member"].includes(role)) {
      throw new ApiError(403, "Viewers cannot edit comments");
    }

    const { data: existing, error: fetchError } = await supabase
      .from("comments")
      .select("id, author_id")
      .eq("id", commentId)
      .eq("task_id", taskId)
      .maybeSingle();

    if (fetchError) {
      throw new ApiError(500, fetchError.message);
    }

    if (!existing) {
      throw new ApiError(404, "Comment not found");
    }

    const canManageAny = role === "owner" || role === "admin";
    if (existing.author_id !== userId && !canManageAny) {
      throw new ApiError(403, "You can only edit your own comments");
    }

    const { data, error } = await supabase
      .from("comments")
      .update({ body: input.body })
      .eq("id", commentId)
      .eq("task_id", taskId)
      .select(
        `
        id,
        task_id,
        author_id,
        body,
        created_at,
        updated_at,
        author:profiles (
          id,
          full_name,
          avatar_url
        )
      `
      )
      .single();

    if (error) {
      if (error.code === "42501") {
        throw new ApiError(403, "Insufficient permissions to edit comment");
      }
      throw new ApiError(500, error.message);
    }

    return {
      ...data,
      author: normalizeAuthor(data.author),
    };
  },

  async deleteComment(
    accessToken: string,
    workspaceId: string,
    taskId: string,
    commentId: string,
    userId: string
  ) {
    const { supabase, role } = await this.getMembershipAndVerifyTask(
      accessToken,
      workspaceId,
      taskId,
      userId
    );

    if (!["owner", "admin", "member"].includes(role)) {
      throw new ApiError(403, "Viewers cannot delete comments");
    }

    const { data: existing, error: fetchError } = await supabase
      .from("comments")
      .select("id, author_id")
      .eq("id", commentId)
      .eq("task_id", taskId)
      .maybeSingle();

    if (fetchError) {
      throw new ApiError(500, fetchError.message);
    }

    if (!existing) {
      throw new ApiError(404, "Comment not found");
    }

    const canManageAny = role === "owner" || role === "admin";
    if (existing.author_id !== userId && !canManageAny) {
      throw new ApiError(403, "You can only delete your own comments");
    }

    const { error } = await supabase
      .from("comments")
      .delete()
      .eq("id", commentId)
      .eq("task_id", taskId);

    if (error) {
      if (error.code === "42501") {
        throw new ApiError(403, "Insufficient permissions to delete comment");
      }
      throw new ApiError(500, error.message);
    }

    return { id: commentId };
  },
};