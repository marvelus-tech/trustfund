import { notFound } from "next/navigation";

import { TesterFeedFixturePage } from "@/app/dev/study-feed-fixtures";

/** Local/screenshot fixture only (hidden on Vercel production). */
export default function DevTesterFeedScreenshotPage() {
  if (process.env.VERCEL_ENV === "production") {
    notFound();
  }
  return <TesterFeedFixturePage />;
}