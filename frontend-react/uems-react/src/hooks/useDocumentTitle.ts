// src/hooks/useDocumentTitle.ts

import { useEffect } from "react";

const DEFAULT_TITLE = "سامانه مدیریت رویدادهای دانشگاه";

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title}` : DEFAULT_TITLE;

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}
