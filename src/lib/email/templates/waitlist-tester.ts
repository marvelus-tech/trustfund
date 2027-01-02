import { absolutePath, linkLabel } from "@/lib/email/links";
import { bulletList, linkBlock, paragraph, wrapEmailFrame } from "@/lib/email/layout";

export type WaitlistTesterEmailInput = {
  referralUrl?: string;
  unsubscribeUrl: string;
};

const LAUNCH_LINE = "We launch on 15 January 2027.";

export function renderWaitlistTesterEmail(input: WaitlistTesterEmailInput): {
  subject: string;
  html: string;
  text: string;
} {
  const testersUrl = absolutePath("/testers");
  const testersLabel = linkLabel(testersUrl);

  const nextSteps = bulletList([
    "We will email you when paid studies open.",
    "At launch, connect a Solana wallet to join studies.",
    "Testers keep 100% of the listed reward, paid in USDC after approval.",
  ]);

  let referralSection = "";
  if (input.referralUrl) {
    const refLabel = linkLabel(input.referralUrl);
    referralSection =
      paragraph("Share your personal link to move up the queue:") +
      linkBlock(input.referralUrl, refLabel) +
      paragraph("Each friend who joins with your link counts toward your spot.");
  }

  const bodyHtml =
    paragraph("You are on the nTrust tester list. " + LAUNCH_LINE) +
    paragraph("What happens next:") +
    nextSteps +
    referralSection +
    paragraph("More about testing on nTrust:") +
    linkBlock(testersUrl, testersLabel);

  const { html, text } = wrapEmailFrame({
    preheader: "You are on the tester list. Launch is 15 Jan 2027.",
    bodyHtml,
    footerReason: "You received this because you joined the nTrust waitlist.",
    unsubscribeUrl: input.unsubscribeUrl,
  });

  return {
    subject: "You're on the nTrust tester list",
    html,
    text,
  };
}