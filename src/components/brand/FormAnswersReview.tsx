"use client";

import { useEffect, useState } from "react";

type FormAnswerRow = {
  blockKey: string;
  title: string;
  textValue: string | null;
};

type MediaRow = {
  blockKey: string;
  playbackUrl: string;
  transcript: string | null;
};

export function FormAnswersReview({ submissionId }: { submissionId: string }) {
  const [answers, setAnswers] = useState<FormAnswerRow[]>([]);
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/brand/submissions/${submissionId}/form-answers`);
      const data = await res.json();
      if (cancelled) return;
      if (!res.ok) {
        setError(data.error ?? "Could not load form answers");
        return;
      }
      setAnswers(data.answers ?? []);
      setMedia(data.media ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [submissionId]);

  if (error) {
    return <p className="text-sm text-tf-danger">{error}</p>;
  }
  if (answers.length === 0 && media.length === 0) {
    return <p className="text-sm text-tf-muted">No linked form responses for this submission yet.</p>;
  }

  return (
    <div className="space-y-4">
      {answers.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Form answers</h3>
          <ul className="space-y-2 text-sm">
            {answers.map((a) => (
              <li key={a.blockKey} className="rounded-lg border border-tf-border p-2">
                <p className="font-medium text-tf-text">{a.title}</p>
                <p className="mt-1 text-tf-muted">{a.textValue ?? "—"}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {media.map((m) => (
        <div key={m.blockKey} className="space-y-2">
          <h3 className="text-sm font-semibold">Media clip</h3>
          <video src={m.playbackUrl} controls className="w-full max-w-xl rounded-lg border border-tf-border" />
          {m.transcript ? <p className="text-xs text-tf-muted">{m.transcript}</p> : null}
        </div>
      ))}
    </div>
  );
}