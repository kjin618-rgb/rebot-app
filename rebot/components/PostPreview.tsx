"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { GeneratedPost } from "@/types";

interface Props {
  watchCount: number;
  dangerCount: number;
  churnedCount: number;
}

export default function PostPreview({ watchCount, dangerCount, churnedCount }: Props) {
  const [result, setResult] = useState<GeneratedPost | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          watch_count: watchCount,
          danger_count: dangerCount,
          churned_count: churnedCount,
          month: new Date().getMonth() + 1,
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

  const copy = (text: string, key: string) => {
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
        {loading ? "생성 중..." : result ? "다시 생성" : "포스팅 초안 생성"}
      </Button>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {result && (
        <Tabs defaultValue="instagram">
          <TabsList className="w-full">
            <TabsTrigger value="instagram" className="flex-1">인스타그램</TabsTrigger>
            <TabsTrigger value="naver" className="flex-1">네이버</TabsTrigger>
            <TabsTrigger value="hashtags" className="flex-1">해시태그</TabsTrigger>
          </TabsList>

          <TabsContent value="instagram">
            <Card>
              <CardContent className="pt-4 space-y-3">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{result.instagram_post}</p>
                <Button size="sm" variant="outline" onClick={() => copy(result.instagram_post, "insta")}>
                  {copied === "insta" ? "복사됨!" : "복사"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="naver">
            <Card>
              <CardContent className="pt-4 space-y-3">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{result.naver_post}</p>
                <Button size="sm" variant="outline" onClick={() => copy(result.naver_post, "naver")}>
                  {copied === "naver" ? "복사됨!" : "복사"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hashtags">
            <Card>
              <CardContent className="pt-4 space-y-3">
                <p className="text-sm leading-relaxed">{result.hashtags}</p>
                <Button size="sm" variant="outline" onClick={() => copy(result.hashtags, "hash")}>
                  {copied === "hash" ? "복사됨!" : "복사"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
