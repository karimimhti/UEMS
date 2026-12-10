// src/pages/dashboard/DashboardPage.tsx

import { useDocumentTitle } from "../../hooks/useDocumentTitle";

export default function DashboardPage() {
  useDocumentTitle("پنل مدیریت");
  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-gray-800">سلام، خوش آمدید!</h1>

          <p className="text-sm text-gray-500 mt-1">
            سامانه مدیریت رویدادهای دانشگاه
          </p>
        </div>
      </div>
    </div>
  );
}
