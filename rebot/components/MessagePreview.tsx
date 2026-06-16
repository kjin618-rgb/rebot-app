"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Customer, GeneratedMessage } from "@/types";

interface Props {
  customer: Customer;
}

export default function MessagePreview({ customer }: Props) {
  const [result, setResult] = useState<GeneratedMessage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"message" | "coupon" | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customer.name,
          favorite_menu: customer.favorite_menu,
          days_since_visit: customer.days_since_visit,
          churn_stage: customer.churn_stage,
        }),
      });
      if (!res.ok) throw new Error("생성 실패");
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류 발생");
    } finally {
      setLoading(false);
    }
  };

  const copy = (text: string, key: "message" | "coupon") => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-4">
      <Button
        className="w-full bg-amber-600 hover:bg-amber-700 text-white"
        onClick={generate}
        disabled={loading}
      >
        {loading ? "생성 중..." : result ? "다시 생성" : "메시지 생성"}
      </Button>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {result && (
        <div className="space-y-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-600">카카오톡 메시지</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{result.message}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copy(result.message, "message")}
              >
                {copied === "message" ? "복사됨!" : "복사"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-gray-600">쿠폰</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm font-medium text-amber-700">{result.coupon}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copy(result.coupon, "coupon")}
              >
                {copied === "coupon" ? "복사됨!" : "복사"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
