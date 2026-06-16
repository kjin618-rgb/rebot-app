import CsvUploader from "@/components/CsvUploader";

export default function UploadPage() {
  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">고객 CSV 업로드</h1>
        <p className="text-sm text-gray-500 mt-1">
          방문 기록을 CSV로 업로드하면 이탈 위험 고객을 자동으로 분류합니다.
        </p>
      </div>
      <CsvUploader />
    </div>
  );
}
