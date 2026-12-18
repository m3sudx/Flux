import { apiClient } from "@/lib/api-client";
import type {
  CreateProjectDto,
  Project,
  UpdateProjectDto,
} from "../types/project.types";

export function getWorkspaceProjects(workspaceId: string): Promise<Project[]> {
  return apiClient.get<Project[]>(`/workspaces/${workspaceId}/projects`);
}

export function createProject(
  workspaceId: string,
  dto: CreateProjectDto
): Promise<Project> {
  return apiClient.post<Project>(`/workspaces/${workspaceId}/projects`, {
    name: dto.name,
    description: dto.description ?? null,
  });
}

export function getProjectById(projectId: string): Promise<Project> {
  return apiClient.get<Project>(`/projects/${projectId}`);
}

export function updateProject(
  projectId: string,
  dto: UpdateProjectDto
): Promise<Project> {
  return apiClient.patch<Project>(`/projects/${projectId}`, dto);
}

export function deleteProject(projectId: string): Promise<void> {
  return apiClient.delete<void>(`/projects/${projectId}`);
}
