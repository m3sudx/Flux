import { apiClient } from "@/lib/api-client";
import { createClient } from "@/lib/supabase/client";
import type { UpdateProfileDto, UserProfile } from "../types/profile.types";

const ALLOWED_AVATAR_TYPES = new Set(["image/png", "image/jpeg"]);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2MB

function buildFallbackProfile(user: {
  id: string;
  email?: string;
  updated_at?: string;
  user_metadata?: Record<string, unknown>;
}): UserProfile {
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    email: user.email ?? "",
    full_name:
      typeof meta.full_name === "string"
        ? meta.full_name
        : typeof meta.name === "string"
          ? meta.name
          : null,
    bio: typeof meta.bio === "string" ? meta.bio : null,
    avatar_url:
      typeof meta.avatar_url === "string" ? meta.avatar_url : null,
    updated_at: user.updated_at ?? null,
  };
}

export async function getMyProfile(): Promise<UserProfile> {
  try {
    const profile = await apiClient.get<UserProfile>("/profiles/me");
    if (profile && profile.id) {
      return {
        id: profile.id,
        email: profile.email ?? "",
        full_name: profile.full_name ?? null,
        bio: profile.bio ?? null,
        avatar_url: profile.avatar_url ?? null,
        updated_at: profile.updated_at ?? null,
      };
    }
  } catch {
    // Fall back gracefully to Supabase Auth metadata if /profiles/me is unavailable.
  }

  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw error ?? new Error("Unable to load authenticated user profile.");
  }

  return buildFallbackProfile(user);
}

export async function updateMyProfile(
  dto: UpdateProfileDto
): Promise<UserProfile> {
  const payload: UpdateProfileDto = {
    full_name: dto.full_name.trim(),
    bio: dto.bio !== null ? dto.bio.trim() || null : null,
    ...(dto.avatar_url !== undefined ? { avatar_url: dto.avatar_url } : {}),
  };

  let updatedFromApi: UserProfile | null = null;
  try {
    updatedFromApi = await apiClient.patch<UserProfile>("/profiles/me", payload);
  } catch (err) {
    // Keep going to sync Supabase auth metadata only if backend route isn't mounted (404).
    const status = (err as { status?: number })?.status;
    if (status !== 404) {
      throw err;
    }
  }

  const supabase = createClient();
  const metadataUpdate: Record<string, unknown> = {
    full_name: payload.full_name,
    bio: payload.bio,
  };
  if (payload.avatar_url !== undefined) {
    metadataUpdate.avatar_url = payload.avatar_url;
  }

  const { data: authData } = await supabase.auth.updateUser({
    data: metadataUpdate,
  });

  if (updatedFromApi) {
    return {
      ...updatedFromApi,
      full_name: updatedFromApi.full_name ?? payload.full_name,
      bio: updatedFromApi.bio ?? payload.bio,
      avatar_url:
        payload.avatar_url !== undefined
          ? payload.avatar_url
          : updatedFromApi.avatar_url ?? null,
      updated_at: updatedFromApi.updated_at ?? new Date().toISOString(),
    };
  }

  if (authData.user) {
    return buildFallbackProfile(authData.user);
  }

  throw new Error("Unable to update profile.");
}

export async function uploadAvatar(file: File): Promise<string> {
  if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
    throw new Error("Please select a PNG or JPG image.");
  }

  if (file.size > MAX_AVATAR_BYTES) {
    throw new Error("Avatar image must be 2MB or smaller.");
  }

  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("You must be signed in to upload an avatar.");
  }

  const ext = file.type === "image/png" ? "png" : "jpg";
  const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
  return data.publicUrl;
}
