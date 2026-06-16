"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { calcChurnStage } from "@/lib/churn";

interface CsvRow {
  이름?: string;
  연락처?: string;
  최근방문일?: string;
  선호메뉴?: string;
}

export default function CsvUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<{ ok: number; err: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = (file: File) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        setLoading(true);
        setError(null);
        let ok = 0;
        let err = 0;

        const valid: object[] = [];
        for (const row of results.data) {
          const name = row["이름"]?.trim();
          const lastVisit = row["최근방문일"]?.trim();
          if (!name || !lastVisit || !/^\d{4}-\d{2}-\d{2}$/.test(lastVisit)) {
            err++;
            continue;
          }
          try {
            calcChurnStage(lastVisit);
          } catch {
            err++;
            continue;
          }
          valid.push({
            name,
            phone: row["연락처"]?.trim() || undefined,
            last_visit: lastVisit,
            favorite_menu: row["선호메뉴"]?.trim() || undefined,
          });
          ok++;
        }

        if (valid.length > 0) {
          const res = await fetch("/api/customers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(valid),
          });
          if (!res.ok) {
            const data = await res.json();
            setError(data.error || "저장 실패");
            setLoading(false);
            return;
          }
        }

        setStatus({ ok, err });
        setLoading(false);
        setTimeout(() => router.push("/customers"), 1500);
      },
    });
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
          dragging ? "border-amber-500 bg-amber-50" : "border-gray-300 hover:border-amber-400"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <p className="text-gray-500 text-sm">CSV 파일을 드래그하거나 클릭해서 업로드</p>
        <p className="text-gray-400 text-xs mt-1">컬럼: 이름, 최근방문일(필수) / 연락처, 선호메뉴(선택)</p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={onFileChange}
        />
      </div>

      {loading && <p className="text-center text-amber-600 text-sm">업로드 중...</p>}

      {status && (
        <Alert>
          <AlertDescription>
            성공 <strong>{status.ok}건</strong> / 오류 <strong>{status.err}건</strong> — 고객 목록으로 이동합니다.
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={() => {
          const csv = "이름,연락처,최근방문일,선호메뉴\n김미영,010-1234-5678,2026-05-10,아메리카노\n박지훈,010-2345-6789,2026-04-01,카페라떼\n이수진,010-3456-7890,2026-03-15,마카롱\n최동현,010-4567-8901,2026-05-25,아이스티\n정하은,010-5678-9012,2026-02-20,바닐라라떼";
          const blob = new Blob([csv], { type: "text/csv" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "sample.csv";
          a.click();
        }}
      >
        샘플 CSV 다운로드
      </Button>
    </div>
  );
}
