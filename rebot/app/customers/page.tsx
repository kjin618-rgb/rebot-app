"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerTable from "@/components/CustomerTable";
import { Button } from "@/components/ui/button";
import type { Customer } from "@/types";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/customers")
      .then((r) => r.json())
      .then((data) => setCustomers(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">고객 목록</h1>
          <p className="text-sm text-gray-500 mt-1">이탈 단계별로 필터링하고 메시지를 생성하세요.</p>
        </div>
        <Link href="/upload">
          <Button className="bg-amber-600 hover:bg-amber-700 text-white">CSV 업로드</Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm">불러오는 중...</p>
      ) : (
        <CustomerTable customers={customers} />
      )}
    </div>
  );
}
