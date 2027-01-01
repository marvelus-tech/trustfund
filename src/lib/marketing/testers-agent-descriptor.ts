import { getLaunchStatus } from "@/lib/launch";
import {
  testersLandingCopy,
  testersLandingFaq,
  testersLandingMeta,
} from "@/lib/marketing/testers-landing-copy";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function buildTestersAgentDescriptor() {
  const launch = getLaunchStatus();
  const pageUrl = `${SITE_URL}/testers`;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: testersLandingFaq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: testersLandingMeta.title,
    description: testersLandingMeta.description,
    url: pageUrl,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    about: {
      "@type": "Thing",
      name: "Paid Solana usability testing for testers",
      description: testersLandingCopy.hero.subhead,
    },
    potentialAction: {
      "@type": "JoinAction",
      name: "Join the nTrust tester waitlist",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/api/waitlist`,
        httpMethod: "POST",
        contentType: "application/json",
      },
      description:
        'POST JSON body: { "email": "you@email.com", "segment": "tester", "name": "optional" }. Same endpoint as the site waitlist form.',
    },
  };

  return {
    schema_version: "1.0",
    name: `${SITE_NAME} tester waitlist`,
    description: testersLandingMeta.description,
    url: pageUrl,
    launch,
    copy: {
      heroHeadline: testersLandingCopy.hero.headline,
      heroSubhead: testersLandingCopy.hero.subhead,
    },
    jsonLd: [webPageJsonLd, faqJsonLd],
    waitlist: {
      method: "POST",
      url: `${SITE_URL}/api/waitlist`,
      requiredFields: ["email", "segment"],
      segment: "tester",
      exampleBody: {
        email: "you@email.com",
        segment: "tester",
        name: "Optional Name",
        source: "agent",
      },
    },
    faq: testersLandingFaq,
    related: {
      launch_status: `${SITE_URL}/api/launch/status`,
      agent_root: `${SITE_URL}/.well-known/agent.json`,
    },
  };
}

export function testersLandingJsonLdForPage() {
  const descriptor = buildTestersAgentDescriptor();
  return descriptor.jsonLd;
}