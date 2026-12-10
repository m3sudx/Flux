import { Type } from "@google/genai";
import { gemini } from "../../config/gemini";
import { createUserSupabaseClient } from "../../config/supabase";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import {
  BreakdownTaskResult,
  DraftTaskInput,
  DraftTaskResult,
  BreakdownTaskInput,
  SummarizeResult,
  SummarizeInput,
  ListGenerationsQuery,
} from "./ai.schema";

export const aiService = {
  async assertCanGenerateInProject(
    accessToken: string,
    workspaceId: string,
    projectId: string,
    userId: string,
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

    if (
      !membership ||
      !["owner", "admin", "member"].includes(membership.role)
    ) {
      throw new ApiError(403, "Insufficient permissions to use AI assistant");
    }

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("workspace_id", workspaceId)
      .maybeSingle();

    if (projectError) {
      throw new ApiError(500, projectError.message);
    }

    if (!project) {
      throw new ApiError(404, "Project not found in this workspace");
    }

    return supabase;
  },

  async draftTask(
    accessToken: string,
    workspaceId: string,
    userId: string,
    input: DraftTaskInput,
  ) {
    const supabase = await this.assertCanGenerateInProject(
      accessToken,
      workspaceId,
      input.project_id,
      userId,
    );

    const userPrompt = input.projectContext
      ? `Project Context:\n${input.projectContext}\n\nTask Idea:\n${input.prompt}`
      : `Task Idea:\n${input.prompt}`;

    let rawText: string | undefined;
    let tokensUsed: number | null = null;

    try {
      const response = await gemini.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: userPrompt,
        config: {
          systemInstruction:
            "You are a senior product and engineering lead. Turn rough task ideas into clear, actionable task specifications with concise titles, structured markdown descriptions including acceptance criteria, an appropriate priority level, and 3 to 6 concrete subtasks.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: "Concise, action-oriented task title",
              },
              description: {
                type: Type.STRING,
                description:
                  "Detailed markdown task description including clear acceptance criteria",
              },
              priority: {
                type: Type.STRING,
                enum: ["low", "medium", "high", "urgent"],
                description: "Recommended task priority",
              },
              suggested_subtasks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Ordered list of actionable subtasks",
              },
            },
            required: [
              "title",
              "description",
              "priority",
              "suggested_subtasks",
            ],
          },
        },
      });

      rawText = response.text;
      tokensUsed = response.usageMetadata?.totalTokenCount ?? null;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to communicate with Gemini API";
      throw new ApiError(502, `AI generation failed: ${message}`);
    }

    if (!rawText) {
      throw new ApiError(502, "AI service returned an empty response");
    }

    let draft: DraftTaskResult;
    try {
      draft = JSON.parse(rawText) as DraftTaskResult;
    } catch {
      throw new ApiError(502, "AI service returned invalid JSON");
    }

    const { data: generation, error: insertError } = await supabase
      .from("ai_generations")
      .insert({
        workspace_id: workspaceId,
        project_id: input.project_id,
        user_id: userId,
        action_type: "draft_task",
        prompt: input.prompt,
        response: draft,
        tokens_used: tokensUsed,
      })
      .select(
        "id, workspace_id, project_id, action_type, tokens_used, created_at",
      )
      .single();

    if (insertError) {
      if (insertError.code === "42501") {
        throw new ApiError(
          403,
          "Insufficient permissions to save AI generation",
        );
      }
      throw new ApiError(500, insertError.message);
    }

    return {
      generation,
      draft,
    };
  },

  //ai breakdown

  async breakdownTask(
    accessToken: string,
    workspaceId: string,
    userId: string,
    input: BreakdownTaskInput,
  ) {
    const supabase = await this.assertCanGenerateInProject(
      accessToken,
      workspaceId,
      input.project_id,
      userId,
    );

    let taskTitle = input.title;
    let taskDescription = input.description;

    if (input.task_id) {
      const { data: task, error: taskError } = await supabase
        .from("tasks")
        .select("id, title, description")
        .eq("id", input.task_id)
        .eq("project_id", input.project_id)
        .maybeSingle();

      if (taskError) {
        throw new ApiError(500, taskError.message);
      }

      if (!task) {
        throw new ApiError(404, "Task not found in this project");
      }

      taskTitle = input.title ?? task.title;
      taskDescription = input.description ?? task.description ?? undefined;
    }

    const promptText = taskDescription
      ? `Task Title: ${taskTitle}\n\nTask Description:\n${taskDescription}`
      : `Task Title: ${taskTitle}`;

    let rawText: string | undefined;
    let tokensUsed: number | null = null;

    try {
      const response = await gemini.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: promptText,
        config: {
          systemInstruction:
            "You are a senior technical lead. Break the given task down into 3 to 8 small, sequential, actionable subtasks. Each subtask title must start with a clear action verb and include a realistic time estimate in minutes.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subtasks: {
                type: Type.ARRAY,
                description: "Ordered list of actionable subtasks",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: {
                      type: Type.STRING,
                      description:
                        "Concrete, action-oriented subtask title starting with a verb",
                    },
                    estimated_minutes: {
                      type: Type.INTEGER,
                      description:
                        "Realistic duration estimate in minutes (e.g., 15, 30, 45, 60)",
                    },
                  },
                  required: ["title", "estimated_minutes"],
                },
              },
            },
            required: ["subtasks"],
          },
        },
      });

      rawText = response.text;
      tokensUsed = response.usageMetadata?.totalTokenCount ?? null;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to communicate with Gemini API";
      throw new ApiError(502, `AI generation failed: ${message}`);
    }

    if (!rawText) {
      throw new ApiError(502, "AI service returned an empty response");
    }

    let breakdown: BreakdownTaskResult;
    try {
      breakdown = JSON.parse(rawText) as BreakdownTaskResult;
    } catch {
      throw new ApiError(502, "AI service returned invalid JSON");
    }

    const { data: generation, error: insertError } = await supabase
      .from("ai_generations")
      .insert({
        workspace_id: workspaceId,
        project_id: input.project_id,
        user_id: userId,
        action_type: "breakdown",
        prompt: promptText,
        response: breakdown,
        tokens_used: tokensUsed,
      })
      .select(
        "id, workspace_id, project_id, action_type, tokens_used, created_at",
      )
      .single();

    if (insertError) {
      if (insertError.code === "42501") {
        throw new ApiError(
          403,
          "Insufficient permissions to save AI generation",
        );
      }
      throw new ApiError(500, insertError.message);
    }

    return {
      generation,
      breakdown,
    };
  },

  //ai summarize

  async summarize(
    accessToken: string,
    workspaceId: string,
    userId: string,
    input: SummarizeInput,
  ) {
    const supabase = await this.assertCanGenerateInProject(
      accessToken,
      workspaceId,
      input.project_id,
      userId,
    );

    const sections: string[] = [];

    if (input.task_id) {
      const { data: task, error: taskError } = await supabase
        .from("tasks")
        .select("id, title, description, status, priority")
        .eq("id", input.task_id)
        .eq("project_id", input.project_id)
        .maybeSingle();

      if (taskError) {
        throw new ApiError(500, taskError.message);
      }

      if (!task) {
        throw new ApiError(404, "Task not found in this project");
      }

      sections.push(
        `Task: ${task.title} (Status: ${task.status}, Priority: ${task.priority})\nDescription:\n${task.description || "No description provided."}`,
      );
      const { data: comments, error: commentsError } = await supabase
        .from("comments")
        .select(
          `
          body,
          created_at,
          author:profiles (
            full_name
          )
        `,
        )
        .eq("task_id", input.task_id)
        .order("created_at", { ascending: true });

      if (commentsError) {
        throw new ApiError(500, commentsError.message);
      }

      if (comments && comments.length > 0) {
        const formattedComments = comments
          .map((row) => {
            const profile = row.author as
              | { full_name: string | null }
              | { full_name: string | null }[]
              | null;
            const authorName = Array.isArray(profile)
              ? profile[0]?.full_name
              : profile?.full_name;

            return `- [${authorName || "Member"}]: ${row.body}`;
          })
          .join("\n");

        sections.push(`Discussion Comments:\n${formattedComments}`);
      }
    }

    if (input.content) {
      sections.push(`Additional Notes / Thread:\n${input.content}`);
    }

    const promptText = sections.join("\n\n");

    let rawText: string | undefined;
    let tokensUsed: number | null = null;

    try {
      const response = await gemini.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: promptText,
        config: {
          systemInstruction:
            "You are a concise engineering project manager. Summarize the provided task details and discussion thread into an executive overview, extracting key decisions made, active blockers or risks, and concrete next steps. Return empty arrays if no decisions or blockers are present.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description:
                  "Concise 2 to 4 sentence summary of current progress and context",
              },
              key_decisions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "Agreed decisions or technical choices from the discussion",
              },
              blockers: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Open blockers, unresolved questions, or risks",
              },
              next_steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Immediate actionable next steps",
              },
            },
            required: ["summary", "key_decisions", "blockers", "next_steps"],
          },
        },
      });

      rawText = response.text;
      tokensUsed = response.usageMetadata?.totalTokenCount ?? null;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to communicate with Gemini API";
      throw new ApiError(502, `AI generation failed: ${message}`);
    }

    if (!rawText) {
      throw new ApiError(502, "AI service returned an empty response");
    }

    let summaryResult: SummarizeResult;
    try {
      summaryResult = JSON.parse(rawText) as SummarizeResult;
    } catch {
      throw new ApiError(502, "AI service returned invalid JSON");
    }

    const { data: generation, error: insertError } = await supabase
      .from("ai_generations")
      .insert({
        workspace_id: workspaceId,
        project_id: input.project_id,
        user_id: userId,
        action_type: "summarize",
        prompt: promptText,
        response: summaryResult,
        tokens_used: tokensUsed,
      })
      .select(
        "id, workspace_id, project_id, action_type, tokens_used, created_at",
      )
      .single();

    if (insertError) {
      if (insertError.code === "42501") {
        throw new ApiError(
          403,
          "Insufficient permissions to save AI generation",
        );
      }
      throw new ApiError(500, insertError.message);
    }

    return {
      generation,
      summary: summaryResult,
    };
  },
  //history of ai assistant

  async listGenerations(
    accessToken: string,
    workspaceId: string,
    userId: string,
    filters: ListGenerationsQuery,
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

    const limit = filters.limit ?? 20;
    const offset = filters.offset ?? 0;

    let query = supabase
      .from("ai_generations")
      .select(
        `
        id,
        workspace_id,
        project_id,
        user_id,
        action_type,
        prompt,
        response,
        tokens_used,
        created_at,
        author:profiles (
          id,
          full_name,
          avatar_url
        ),
        project:projects (
          id,
          name
        )
      `,
        { count: "exact" },
      )
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (filters.project_id) {
      query = query.eq("project_id", filters.project_id);
    }

    if (filters.action_type) {
      query = query.eq("action_type", filters.action_type);
    }

    const { data, error, count } = await query;

    if (error) {
      throw new ApiError(500, error.message);
    }

    const generations = (data ?? []).map((row) => {
      const authorRaw = row.author as
        | { id: string; full_name: string | null; avatar_url: string | null }
        | { id: string; full_name: string | null; avatar_url: string | null }[]
        | null;
      const projectRaw = row.project as
        | { id: string; name: string }
        | { id: string; name: string }[]
        | null;

      return {
        ...row,
        author: Array.isArray(authorRaw) ? (authorRaw[0] ?? null) : authorRaw,
        project: Array.isArray(projectRaw)
          ? (projectRaw[0] ?? null)
          : projectRaw,
      };
    });

    return {
      generations,
      pagination: {
        total: count ?? 0,
        limit,
        offset,
      },
    };
  },
};
