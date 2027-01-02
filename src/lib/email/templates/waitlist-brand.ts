import { absolutePath, linkLabel } from "@/lib/email/links";
import { linkBlock, paragraph, wrapEmailFrame } from "@/lib/email/layout";
import { formatLaunchDayMonthYearShort, formatLaunchEmailLine } from "@/lib/launch";

export type WaitlistBrandEmailInput = {
  unsubscribeUrl: string;
};

export function renderWaitlistBrandEmail(input: WaitlistBrandEmailInput): {
  subject: string;
  html: string;
  text: string;
} {
  const plannerUrl = absolutePath("/tools/study-planner");
  const guidesUrl = absolutePath("/guides");
  const plannerLabel = linkLabel(plannerUrl);
  const guidesLabel = linkLabel(guidesUrl);

  const launchLine = formatLaunchEmailLine();
  const bodyHtml =
    paragraph("You are on the nTrust brand list. " + launchLine) +
    paragraph("Founding brands get priority onboarding when studies go live.") +
    paragraph("While you wait, sketch your first study and read how teams run Solana user tests:") +
    linkBlock(plannerUrl, plannerLabel) +
    linkBlock(guidesUrl, guidesLabel);

  const { html, text } = wrapEmailFrame({
    preheader: `You are on the brand list. Launch is ${formatLaunchDayMonthYearShort()}.`,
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