import { Type } from "@google/genai";
import { gemini} from "../../config/gemini";
import { createUserSupabaseClient } from "../../config/supabase";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { DraftTaskInput, DraftTaskResult } from "./ai.schema";

export const aiService = {
  async assertCanGenerateInProject(
    accessToken: string,
    workspaceId: string,
    projectId: string,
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

    if (!membership || !["owner", "admin", "member"].includes(membership.role)) {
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
    input: DraftTaskInput
  ) {
    const supabase = await this.assertCanGenerateInProject(
      accessToken,
      workspaceId,
      input.project_id,
      userId
    );

    const userPrompt = input.projectContext
      ? `Project Context:\n${input.projectContext}\n\nTask Idea:\n${input.prompt}`
      : `Task Idea:\n${input.prompt}`;

    let rawText: string | undefined;
    let tokensUsed: number | null = null;

    try {
      const response = await gemini.models.generateContent({
        model:env.GEMINI_MODEL,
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
            required: ["title", "description", "priority", "suggested_subtasks"],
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
      .select("id, workspace_id, project_id, action_type, tokens_used, created_at")
      .single();

    if (insertError) {
      if (insertError.code === "42501") {
        throw new ApiError(403, "Insufficient permissions to save AI generation");
      }
      throw new ApiError(500, insertError.message);
    }

    return {
      generation,
      draft,
    };
  },
};