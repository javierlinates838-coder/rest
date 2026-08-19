import { Suspense } from "react";
import { NewsClient } from "./news-client";

export default function NewsPage() {
  return (
    <Suspense
      fallback={
        <div className="page-shell page-shell-wide p-8 text-sm text-zinc-500">
          Loading Signal Wire…
        </div>
      }
    >
      <NewsClient />
    </Suspense>
  );
}
