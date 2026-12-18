import { redirect } from "next/navigation";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submission?: string }>;
};

export default async function LegacyRecordingSessionPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { submission } = await searchParams;
  const qs = submission ? `?submission=${encodeURIComponent(submission)}` : "";
  redirect(`/tester/feed/${id}/record${qs}`);
}