import { linkLabel } from "@/lib/email/links";

const BRAND_BLUE = "#1B59BC";
const TEXT = "#1a1f2e";
const MUTED = "#5c6578";

export type EmailFrameInput = {
  preheader: string;
  bodyHtml: string;
  footerReason: string;
  unsubscribeUrl: string;
};

export function wrapEmailFrame(input: EmailFrameInput): { html: string; text: string } {
  const unsubLabel = linkLabel(input.unsubscribeUrl);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>nTrust</title>
</head>
<body style="margin:0;padding:0;background:#eef2f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${TEXT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(input.preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef2f8;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;">
<tr><td style="padding:28px 24px 8px 24px;">
<p style="margin:0 0 20px 0;font-size:22px;font-weight:700;letter-spacing:-0.02em;color:${BRAND_BLUE};">nTrust</p>
${input.bodyHtml}
<p style="margin:28px 0 0 0;font-size:15px;line-height:1.5;color:${TEXT};">O,<br />founder of nTrust</p>
</td></tr>
<tr><td style="padding:16px 24px 28px 24px;border-top:1px solid #eef2f8;">
<p style="margin:0;font-size:12px;line-height:1.5;color:${MUTED};">${escapeHtml(input.footerReason)} <a href="${escapeAttr(input.unsubscribeUrl)}" style="color:${BRAND_BLUE};">${escapeHtml(unsubLabel)}</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = stripTagsForText(input.bodyHtml)
    .concat("\n\nO,\nfounder of nTrust\n\n")
    .concat(`${input.footerReason} Unsubscribe: ${unsubLabel}\n`);

  return { html, text };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value);
}

function stripTagsForText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function paragraph(text: string): string {
  return `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:${TEXT};">${text}</p>`;
}

export function linkBlock(href: string, label: string): string {
  return `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.5;"><a href="${escapeAttr(href)}" style="color:${BRAND_BLUE};font-weight:600;text-decoration:none;">${escapeHtml(label)}</a></p>`;
}

export function bulletList(items: string[]): string {
  const lis = items
    .map(
      (item) =>
        `<li style="margin:0 0 8px 0;font-size:15px;line-height:1.5;color:${TEXT};">${item}</li>`,
    )
    .join("");
  return `<ul style="margin:0 0 16px 0;padding-left:20px;">${lis}</ul>`;
}