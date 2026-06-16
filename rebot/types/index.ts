export type ChurnStage = "safe" | "watch" | "danger" | "churned";

export interface Customer {
  id: string;
  store_id: string;
  name: string;
  phone: string | null;
  last_visit: string;
  favorite_menu: string | null;
  churn_stage: ChurnStage | null;
  days_since_visit: number | null;
  created_at: string;
}

export interface GeneratedMessage {
  message: string;
  coupon: string;
}

export interface GeneratedPost {
  instagram_post: string;
  naver_post: string;
  hashtags: string;
}
