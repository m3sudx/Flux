"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyProfile,
  updateMyProfile,
  uploadAvatar,
} from "../api/profile.api";
import type { UpdateProfileDto, UserProfile } from "../types/profile.types";

export const profileKeys = {
  me: ["profile", "me"] as const,
};

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.me,
    queryFn: getMyProfile,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: UpdateProfileDto) => updateMyProfile(dto),
    onSuccess: (updated) => {
      queryClient.setQueryData<UserProfile>(profileKeys.me, updated);
      queryClient.invalidateQueries({ queryKey: profileKeys.me });
    },
  });
}

export function useUploadAvatar() {
  return useMutation({
    mutationFn: (file: File) => uploadAvatar(file),
  });
}
