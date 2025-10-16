export interface FeedbackCreate {
  text: string;
}

export interface FeedbackResponse {
  id: number;
  text: string;
  created_at: string;
  updated_at: string;
}
