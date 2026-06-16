"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MessagePreview from "@/components/MessagePreview";
import { CHURN_LABEL, CHURN_COLOR } from "@/lib/churn";
import type { Customer } from "@/types";

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/customers")
      .then((r) => r.json())
      .then((data: Customer[]) => {
        const found = data.find((c) => c.id === id);
        setCustomer(found ?? null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-gray-400 text-sm">불러오는 중...</p>;
  if (!customer) return <p className="text-red-500">고객을 찾을 수 없습니다.</p>;

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/customers" className="text-gray-400 hover:text-gray-600 text-sm">← 목록</Link>
        <h1 className="text-2xl font-bold text-gray-900">{customer.name} 고객</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">고객 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">마지막 방문</span>
            <span>{customer.last_visit}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">경과일</span>
            <span>{customer.days_since_visit}일</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">선호 메뉴</span>
            <span>{customer.favorite_menu ?? "-"}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">이탈 단계</span>
            {customer.churn_stage && (
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CHURN_COLOR[customer.churn_stage]}`}>
                {CHURN_LABEL[customer.churn_stage]}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">AI 메시지·쿠폰 생성</h2>
        <MessagePreview customer={customer} />
      </div>
    </div>
  );
}
