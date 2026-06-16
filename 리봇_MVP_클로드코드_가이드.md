# 리봇(Rebot) MVP — Claude Code 빌드 가이드

## 프로젝트 개요

카페·디저트 매장 사장님을 위한 AI CRM 마케팅 자동화 SaaS MVP.
핵심 데모 플로우: CSV 업로드 → 이탈 위험 고객 자동 분류 → AI 재방문 메시지·쿠폰·SNS 포스팅 초안 생성.

---

## 기술 스택

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS + shadcn/ui
- **Backend**: Next.js API Routes (별도 서버 불필요)
- **DB**: Supabase (PostgreSQL) — 고객 데이터 저장
- **AI**: Google Gemini API (`gemini-1.5-flash` 모델)
- **CSV 파싱**: Papaparse
- **AI 패키지**: `@google/generative-ai`
- **날짜 계산**: date-fns
- **배포**: Vercel

---

## 환경 변수 (.env.local)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
```

---

## 디렉토리 구조

```
rebot/
├── app/
│   ├── page.tsx                  # 메인(대시보드) 페이지
│   ├── upload/page.tsx           # CSV 업로드 페이지
│   ├── customers/page.tsx        # 고객 리스트 + 이탈 분류 테이블
│   ├── customers/[id]/page.tsx   # 고객 상세 + AI 메시지 생성
│   ├── campaign/page.tsx         # SNS 웰컴백 포스팅 초안 생성
│   └── api/
│       ├── customers/route.ts    # 고객 CRUD
│       ├── generate-message/route.ts   # AI 메시지·쿠폰 생성
│       └── generate-post/route.ts      # SNS 포스팅 초안 생성
├── components/
│   ├── DashboardCards.tsx        # 이탈 현황 요약 카드
│   ├── CustomerTable.tsx         # 고객 리스트 테이블
│   ├── CsvUploader.tsx           # CSV 업로드 컴포넌트
│   ├── MessagePreview.tsx        # AI 생성 메시지 미리보기
│   └── PostPreview.tsx           # SNS 포스팅 미리보기
├── lib/
│   ├── supabase.ts               # Supabase 클라이언트
│   ├── churn.ts                  # 이탈 판정 로직
│   └── prompts.ts                # Gemini API 프롬프트 템플릿
└── types/
    └── index.ts                  # 공통 타입 정의
```

---

## Supabase 테이블 스키마

```sql
-- 고객 테이블
create table customers (
  id uuid primary key default gen_random_uuid(),
  store_id text not null,           -- 매장 식별자 (MVP: 고정값 사용)
  name text not null,
  phone text,
  last_visit date not null,
  favorite_menu text,               -- 선호 메뉴 (선택, AI 메시지에 활용)
  churn_stage text,                 -- 'safe' | 'watch' | 'danger' | 'churned'
  days_since_visit integer,
  created_at timestamptz default now()
);
```

---

## 기능 명세

### 기능 1 — CSV 업로드 (`/upload`)

**입력 CSV 컬럼**:
- 필수: `이름`, `최근방문일` (YYYY-MM-DD 형식)
- 선택: `연락처`, `선호메뉴`

**동작**:
1. Papaparse로 CSV 파싱
2. 행별로 날짜 유효성 검사
3. Supabase `customers` 테이블에 upsert (phone 기준)
4. 업로드 완료 후 `/customers` 로 자동 이동

**UI**: 드래그앤드롭 또는 파일 선택 버튼, 업로드 결과(성공 N건/오류 N건) 표시

---

### 기능 2 — 이탈 분류 + 대시보드 (`/`, `/customers`)

**이탈 판정 로직** (`lib/churn.ts`):
```
오늘 - 최근방문일 = 경과일(days_since_visit)

경과일 < 30일  → safe (정상)
30일 ≤ 경과일 < 60일 → watch (주의)
60일 ≤ 경과일 < 90일 → danger (위험)
경과일 ≥ 90일  → churned (이탈)
```

**대시보드 카드** (`/`):
- 전체 고객 수
- 주의 고객 수 (노란색)
- 위험 고객 수 (주황색)
- 이탈 고객 수 (빨간색)

**고객 리스트** (`/customers`):
- 테이블 컬럼: 이름 / 마지막 방문일 / 경과일 / 이탈 단계(배지) / 선호메뉴 / 액션
- 필터: 전체 / 주의 / 위험 / 이탈
- 각 행에 "메시지 생성" 버튼 → `/customers/[id]` 이동

---

### 기능 3 — AI 재방문 메시지·쿠폰 생성 (`/customers/[id]`)

**API Route** (`/api/generate-message`):
- 입력: `{ name, favorite_menu, days_since_visit, churn_stage }`
- Gemini API 호출 (`gemini-1.5-flash`)
- 출력: `{ message: string, coupon: string }`

**Gemini 클라이언트 코드**:
```ts
import { GoogleGenerativeAI } from "@google/generative-ai";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
const result = await model.generateContent(prompt);
const text = result.response.text();
const parsed = JSON.parse(text);
```

**프롬프트 템플릿** (`lib/prompts.ts`):
```
당신은 카페·디저트 매장 사장님을 대신해 단골 고객에게 보내는 따뜻한 재방문 유도 메시지를 작성하는 전문가입니다.

고객 정보:
- 이름: {name}
- 마지막 방문 후 경과: {days_since_visit}일
- 선호 메뉴: {favorite_menu (없으면 '음료')}

다음 두 가지를 JSON 형식으로 작성해주세요:
1. message: 카카오톡으로 보낼 재방문 유도 메시지 (2~3문장, 따뜻하고 친근하게, 고객 이름과 선호 메뉴 자연스럽게 포함)
2. coupon: 쿠폰 내용 한 줄 (예: "아메리카노 1+1", "마카롱 1개 서비스", "음료 20% 할인")

규칙:
- 반말 금지, 존댓말 사용
- 영업적 느낌보다 안부 인사처럼
- 쿠폰은 구체적인 혜택으로

JSON 형식: {"message": "...", "coupon": "..."}
```

**UI**:
- 고객 기본 정보 표시
- "메시지 생성" 버튼 → 로딩 → 결과 표시
- 메시지와 쿠폰 각각 "복사" 버튼
- "다시 생성" 버튼

---

### 기능 4 — 웰컴백 SNS 포스팅 초안 생성 (`/campaign`)

**API Route** (`/api/generate-post`):
- 입력: `{ watch_count, danger_count, churned_count, month }`
- Gemini API 호출 (`gemini-1.5-flash`)
- 출력: `{ instagram_post: string, naver_post: string, hashtags: string }`

**Gemini 클라이언트 코드**:
```ts
import { GoogleGenerativeAI } from "@google/generative-ai";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
const result = await model.generateContent(prompt);
const text = result.response.text();
const parsed = JSON.parse(text);
```

**프롬프트 템플릿**:
```
당신은 카페·디저트 매장의 SNS 마케팅 전문가입니다.

현재 매장 상황:
- 이달 이탈 위험 고객: {watch_count + danger_count}명
- 이탈 고객: {churned_count}명
- 월: {month}월

다음 두 가지 SNS 포스팅 초안을 JSON으로 작성해주세요:
1. instagram_post: 인스타그램용 (감성적, 2~3문장, 이모지 포함)
2. naver_post: 네이버 블로그/스마트플레이스용 (조금 더 설명적, 3~4문장)
3. hashtags: 해시태그 10개 (카페 특화, 웰컴백 이벤트 관련)

키 메시지: "오랜만에 오신 분 웰컴백 이벤트"를 자연스럽게 포함

JSON 형식: {"instagram_post": "...", "naver_post": "...", "hashtags": "..."}
```

**UI**:
- 이탈 현황 요약 수치 자동 표시
- "포스팅 초안 생성" 버튼
- 인스타용 / 네이버용 탭으로 결과 표시
- 각각 "복사" 버튼

---

## 디자인 가이드

- **색상**: 배경 `white`, 포인트 `amber-600` (따뜻한 브라운·오렌지 계열)
- **이탈 단계 배지**: safe=`green`, watch=`yellow`, danger=`orange`, churned=`red`
- **shadcn/ui 컴포넌트**: Button, Card, Badge, Table, Tabs, Alert 사용
- **모바일 반응형** 필수 (사장님 스마트폰 사용 가정)

---

## 빌드 순서 (이 순서대로 구현할 것)

1. 프로젝트 초기 세팅 (Next.js 생성, Supabase 연결, shadcn/ui 설치, `npm install @google/generative-ai`)
2. Supabase 테이블 생성 + 타입 정의
3. CSV 업로드 페이지 + Papaparse 파싱 + Supabase 저장
4. 이탈 판정 로직(`lib/churn.ts`) + 고객 리스트 테이블
5. 대시보드 카드 (이탈 현황 요약)
6. AI 메시지·쿠폰 생성 API + 고객 상세 페이지
7. SNS 포스팅 초안 생성 API + 캠페인 페이지
8. 전체 UI 다듬기 + 반응형 확인

---

## MVP 데모 시나리오 (3분)

1. `/upload`에서 샘플 CSV 업로드
2. 대시보드(`/`)에서 "이탈 위험 고객 23명" 확인
3. `/customers`에서 이탈 단계별 필터링
4. 이탈 고객 1명 선택 → AI 메시지·쿠폰 생성 → 복사 버튼 클릭
5. `/campaign`에서 웰컴백 SNS 포스팅 초안 생성

---

## 샘플 CSV (테스트용)

```csv
이름,연락처,최근방문일,선호메뉴
김미영,010-1234-5678,2026-05-10,아메리카노
박지훈,010-2345-6789,2026-04-01,카페라떼
이수진,010-3456-7890,2026-03-15,마카롱
최동현,010-4567-8901,2026-05-25,아이스티
정하은,010-5678-9012,2026-02-20,바닐라라떼
```
