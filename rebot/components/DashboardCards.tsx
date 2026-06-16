"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Customer } from "@/types";

interface Props {
  customers: Customer[];
}

export default function DashboardCards({ customers }: Props) {
  const total = customers.length;
  const watch = customers.filter((c) => c.churn_stage === "watch").length;
  const danger = customers.filter((c) => c.churn_stage === "danger").length;
  const churned = customers.filter((c) => c.churn_stage === "churned").length;

  const cards = [
    { label: "전체 고객", value: total, color: "text-gray-800" },
    { label: "주의 고객", value: watch, color: "text-yellow-600" },
    { label: "위험 고객", value: danger, color: "text-orange-600" },
    { label: "이탈 고객", value: churned, color: "text-red-600" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader className="pb-1">
            <CardTitle className="text-sm font-medium text-gray-500">{card.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
            <p className="text-xs text-gray-400">명</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
