"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CHURN_LABEL, CHURN_COLOR } from "@/lib/churn";
import type { Customer, ChurnStage } from "@/types";

const FILTER_OPTIONS: { label: string; value: ChurnStage | "all" }[] = [
  { label: "전체", value: "all" },
  { label: "주의", value: "watch" },
  { label: "위험", value: "danger" },
  { label: "이탈", value: "churned" },
];

interface Props {
  customers: Customer[];
}

export default function CustomerTable({ customers }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<ChurnStage | "all">("all");

  const filtered =
    filter === "all" ? customers : customers.filter((c) => c.churn_stage === filter);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {FILTER_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            variant={filter === opt.value ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>이름</TableHead>
              <TableHead>마지막 방문일</TableHead>
              <TableHead>경과일</TableHead>
              <TableHead>이탈 단계</TableHead>
              <TableHead>선호 메뉴</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-gray-400 py-8">
                  고객이 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.last_visit}</TableCell>
                  <TableCell>{c.days_since_visit ?? "-"}일</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        c.churn_stage ? CHURN_COLOR[c.churn_stage] : ""
                      }`}
                    >
                      {c.churn_stage ? CHURN_LABEL[c.churn_stage] : "-"}
                    </span>
                  </TableCell>
                  <TableCell>{c.favorite_menu ?? "-"}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-amber-600 border-amber-600 hover:bg-amber-50"
                      onClick={() => router.push(`/customers/${c.id}`)}
                    >
                      메시지 생성
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
