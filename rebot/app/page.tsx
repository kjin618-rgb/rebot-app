"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardCards from "@/components/DashboardCards";
import { Button } from "@/components/ui/button";
import type { Customer } from "@/types";

export default function DashboardPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/customers")
      .then((r) => r.json())
      .then((data) => setCustomers(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
        <p className="text-sm text-gray-500 mt-1">이탈 위험 고객 현황을 한눈에 확인하세요.</p>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">불러오는 중...</p>
      ) : customers.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <p className="text-gray-500">아직 고객 데이터가 없습니다.</p>
          <Link href="/upload">
            <Button className="bg-amber-600 hover:bg-amber-700 text-white">CSV 업로드하기</Button>
          </Link>
        </div>
      ) : (
        <DashboardCards customers={customers} />
      )}

      <div className="flex gap-3 flex-wrap">
        <Link href="/upload">
          <Button variant="outline" className="border-amber-600 text-amber-700 hover:bg-amber-50">
            고객 CSV 업로드
          </Button>
        </Link>
        <Link href="/customers">
          <Button variant="outline">고객 목록 보기</Button>
        </Link>
        <Link href="/campaign">
          <Button variant="outline">SNS 포스팅 생성</Button>
        </Link>
      </div>
    </div>
  );
}
