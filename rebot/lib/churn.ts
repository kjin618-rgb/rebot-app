import { differenceInDays, parseISO } from "date-fns";
import type { ChurnStage } from "@/types";

export function calcChurnStage(lastVisit: string): {
  stage: ChurnStage;
  daysSinceVisit: number;
} {
  const days = differenceInDays(new Date(), parseISO(lastVisit));

  let stage: ChurnStage;
  if (days < 30) stage = "safe";
  else if (days < 60) stage = "watch";
  else if (days < 90) stage = "danger";
  else stage = "churned";

  return { stage, daysSinceVisit: days };
}

export const CHURN_LABEL: Record<ChurnStage, string> = {
  safe: "정상",
  watch: "주의",
  danger: "위험",
  churned: "이탈",
};

export const CHURN_COLOR: Record<ChurnStage, string> = {
  safe: "bg-green-100 text-green-800",
  watch: "bg-yellow-100 text-yellow-800",
  danger: "bg-orange-100 text-orange-800",
  churned: "bg-red-100 text-red-800",
};
