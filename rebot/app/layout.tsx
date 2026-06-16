import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "리봇(Rebot) — AI CRM 마케팅",
  description: "카페·디저트 매장 AI CRM 마케팅 자동화",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-white min-h-screen">
        <header className="border-b bg-white sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link href="/" className="text-amber-700 font-bold text-lg">리봇</Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/" className="text-gray-600 hover:text-amber-700">대시보드</Link>
              <Link href="/customers" className="text-gray-600 hover:text-amber-700">고객</Link>
              <Link href="/upload" className="text-gray-600 hover:text-amber-700">업로드</Link>
              <Link href="/campaign" className="text-gray-600 hover:text-amber-700">캠페인</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
