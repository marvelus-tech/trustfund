import { notFound } from "next/navigation";

import { OwnerFeedFixturePage } from "@/app/dev/study-feed-fixtures";

export default function DevOwnerFeedScreenshotPage() {
  if (process.env.VERCEL_ENV === "production") {
    notFound();
  }
  return <OwnerFeedFixturePage />;
}