export interface CommentAuthor {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
}

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  author: CommentAuthor;
}

export interface CreateCommentDto {
  content: string;
}

export interface UpdateCommentDto {
  content: string;
}