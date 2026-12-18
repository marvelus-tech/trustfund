type FaqItem = {
  question: string;
  answer: string;
};

export function FaqAccordion({ items }: { items: FaqItem[]; id?: string }) {
  return (
    <dl className="divide-y divide-tf-border rounded-xl border border-tf-border bg-tf-surface">
      {items.map((item) => (
        <div key={item.question} className="p-5 sm:p-6">
          <dt className="text-base font-medium text-tf-text">{item.question}</dt>
          <dd className="mt-2 text-sm text-pretty text-tf-muted">{item.answer}</dd>
        </div>
      ))}
    </dl>
  );
}