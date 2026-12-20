export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  updated_at: string | null;
}

export interface UpdateProfileDto {
  full_name: string;
  bio: string | null;
  avatar_url?: string | null;
}
