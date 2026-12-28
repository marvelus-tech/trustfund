import { FormRunner } from "@/components/forms/runner/FormRunner";
import {
  buildCryptoUsers2027Draft,
  CRYPTO_USERS_2027_TITLE,
  cryptoUsers2027FormSettings,
} from "@/lib/forms/templates/crypto-users-2027";
import { showViralCtaForForm } from "@/lib/forms/settings";

export const metadata = {
  title: `${CRYPTO_USERS_2027_TITLE} (preview)`,
  robots: { index: false, follow: false },
};

/** Static campaign preview: no publish, no response storage. */
export default function CryptoUsers2027DemoPage() {
  const schema = buildCryptoUsers2027Draft();
  const settings = cryptoUsers2027FormSettings;

  return (
    <div className="min-h-screen bg-tf-paper px-4 py-10">
      <div className="mx-auto mb-8 max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-tf-ink-3">Campaign preview</p>
        <h1 className="mt-1 text-xl font-medium text-tf-ink">{CRYPTO_USERS_2027_TITLE}</h1>
        <p className="mt-2 text-sm text-tf-ink-3">
          Interactive walkthrough only. Answers are not saved.
        </p>
      </div>
      <FormRunner
        slug="crypto-users-2027-preview"
        formTitle={CRYPTO_USERS_2027_TITLE}
        schema={schema}
        layout={schema.layout}
        showViralCta={showViralCtaForForm("STANDALONE", settings)}
        preview
      />
    </div>
  );
}