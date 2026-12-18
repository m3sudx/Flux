"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProject,
  deleteProject,
  getProjectById,
  getWorkspaceProjects,
  updateProject,
} from "../api/projects.api";
import {
  saveProjectAccentColor,
  type CreateProjectDto,
  type UpdateProjectDto,
} from "../types/project.types";

export const projectKeys = {
  all: (workspaceId: string) => ["projects", workspaceId] as const,
  detail: (projectId: string) => ["project", projectId] as const,
};

export function useProjects(workspaceId: string) {
  return useQuery({
    queryKey: projectKeys.all(workspaceId),
    queryFn: () => getWorkspaceProjects(workspaceId),
    enabled: Boolean(workspaceId),
  });
}

export function useProjectDetail(projectId: string) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => getProjectById(projectId),
    enabled: Boolean(projectId),
  });
}

export function useCreateProject(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateProjectDto) => createProject(workspaceId, dto),
    onSuccess: (created, variables) => {
      if (variables.color) {
        saveProjectAccentColor(created.id, variables.color);
      }
      queryClient.invalidateQueries({ queryKey: projectKeys.all(workspaceId) });
      queryClient.setQueryData(projectKeys.detail(created.id), created);
    },
  });
}

export function useUpdateProject(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: UpdateProjectDto) => updateProject(projectId, dto),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all(workspaceId) });
      queryClient.setQueryData(projectKeys.detail(projectId), updated);
    },
  });
}

export function useDeleteProject(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => deleteProject(projectId),
    onSuccess: (_data, projectId) => {
      queryClient.removeQueries({ queryKey: projectKeys.detail(projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.all(workspaceId) });
    },
  });
}
