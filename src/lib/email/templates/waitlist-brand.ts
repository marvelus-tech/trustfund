import { absolutePath, linkLabel } from "@/lib/email/links";
import { linkBlock, paragraph, wrapEmailFrame } from "@/lib/email/layout";

export type WaitlistBrandEmailInput = {
  unsubscribeUrl: string;
};

const LAUNCH_LINE = "We launch on 15 January 2027.";

export function renderWaitlistBrandEmail(input: WaitlistBrandEmailInput): {
  subject: string;
  html: string;
  text: string;
} {
  const plannerUrl = absolutePath("/tools/study-planner");
  const guidesUrl = absolutePath("/guides");
  const plannerLabel = linkLabel(plannerUrl);
  const guidesLabel = linkLabel(guidesUrl);

  const bodyHtml =
    paragraph("You are on the nTrust brand list. " + LAUNCH_LINE) +
    paragraph("Founding brands get priority onboarding when studies go live.") +
    paragraph("While you wait, sketch your first study and read how teams run Solana user tests:") +
    linkBlock(plannerUrl, plannerLabel) +
    linkBlock(guidesUrl, guidesLabel);

  const { html, text } = wrapEmailFrame({
    preheader: "You are on the brand list. Launch is 15 Jan 2027.",
    bodyHtml,
    footerReason: "You received this because you joined the nTrust brand waitlist.",
    unsubscribeUrl: input.unsubscribeUrl,
  });

  return {
    subject: "You're on the nTrust brand list",
    html,
    text,
  };
}