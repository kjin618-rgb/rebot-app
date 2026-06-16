import type { ChurnStage } from "@/types";

export function buildMessagePrompt(params: {
  name: string;
  favorite_menu: string | null;
  days_since_visit: number;
  churn_stage: ChurnStage;
}): string {
  const menu = params.favorite_menu || "음료";
  return `당신은 카페·디저트 매장 사장님을 대신해 단골 고객에게 보내는 따뜻한 재방문 유도 메시지를 작성하는 전문가입니다.

고객 정보:
- 이름: ${params.name}
- 마지막 방문 후 경과: ${params.days_since_visit}일
- 선호 메뉴: ${menu}

다음 두 가지를 JSON 형식으로 작성해주세요:
1. message: 카카오톡으로 보낼 재방문 유도 메시지 (2~3문장, 따뜻하고 친근하게, 고객 이름과 선호 메뉴 자연스럽게 포함)
2. coupon: 쿠폰 내용 한 줄 (예: "아메리카노 1+1", "마카롱 1개 서비스", "음료 20% 할인")

규칙:
- 반말 금지, 존댓말 사용
- 영업적 느낌보다 안부 인사처럼
- 쿠폰은 구체적인 혜택으로

JSON 형식으로만 응답: {"message": "...", "coupon": "..."}`;
}

export function buildPostPrompt(params: {
  watch_count: number;
  danger_count: number;
  churned_count: number;
  month: number;
}): string {
  return `당신은 카페·디저트 매장의 SNS 마케팅 전문가입니다.

현재 매장 상황:
- 이달 이탈 위험 고객: ${params.watch_count + params.danger_count}명
- 이탈 고객: ${params.churned_count}명
- 월: ${params.month}월

다음 SNS 포스팅 초안을 JSON으로 작성해주세요:
1. instagram_post: 인스타그램용 (감성적, 2~3문장, 이모지 포함)
2. naver_post: 네이버 블로그/스마트플레이스용 (조금 더 설명적, 3~4문장)
3. hashtags: 해시태그 10개 (카페 특화, 웰컴백 이벤트 관련)

키 메시지: "오랜만에 오신 분 웰컴백 이벤트"를 자연스럽게 포함

JSON 형식으로만 응답: {"instagram_post": "...", "naver_post": "...", "hashtags": "..."}`;
}
