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
      <div className="tf-panel-outer mx-auto max-w-2xl p-2">
        <FormRunner
          slug="crypto-users-2027-preview"
          formTitle={CRYPTO_USERS_2027_TITLE}
          schema={schema}
          layout={schema.layout}
          showViralCta={showViralCtaForForm("STANDALONE", settings)}
          preview
        />
      </div>
    </div>
  );
}