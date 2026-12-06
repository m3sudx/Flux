import { createUserSupabaseClient } from "../../config/supabase";
import { ApiError } from "../../utils/ApiError";
import { UpdateProfileInput } from "./profiles.schema";

const profileFields = "id, email, full_name, avatar_url, bio, created_at";

export const getMyProfile = async (accessToken: string) => {
  const { data, error } = await createUserSupabaseClient(accessToken)
    .from("profiles")
    .select(profileFields)
    .single();

  if (error) throw new ApiError(error.code === "PGRST116" ? 404 : 500, error.message);
  return data;
};

export const updateMyProfile = async (
  accessToken: string,
  updates: UpdateProfileInput
) => {
  const { data, error } = await createUserSupabaseClient(accessToken)
    .from("profiles")
    .update(updates)
    .select(profileFields)
    .single();

  if (error) throw new ApiError(error.code === "PGRST116" ? 404 : 500, error.message);
  return data;
};
