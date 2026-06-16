"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PostPreview from "@/components/PostPreview";
import type { Customer } from "@/types";

export default function CampaignPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/customers")
      .then((r) => r.json())
      .then((data) => setCustomers(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  const watch = customers.filter((c) => c.churn_stage === "watch").length;
  const danger = customers.filter((c) => c.churn_stage === "danger").length;
  const churned = customers.filter((c) => c.churn_stage === "churned").length;

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">SNS 웰컴백 포스팅</h1>
        <p className="text-sm text-gray-500 mt-1">이탈 현황을 바탕으로 SNS 포스팅 초안을 생성합니다.</p>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">불러오는 중...</p>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">현재 이탈 현황</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4 text-center text-sm">
              <div>
                <p className="text-2xl font-bold text-yellow-600">{watch}</p>
                <p className="text-gray-500">주의</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-600">{danger}</p>
                <p className="text-gray-500">위험</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">{churned}</p>
                <p className="text-gray-500">이탈</p>
              </div>
            </CardContent>
          </Card>

          <PostPreview watchCount={watch} dangerCount={danger} churnedCount={churned} />
        </>
      )}
    </div>
  );
}
