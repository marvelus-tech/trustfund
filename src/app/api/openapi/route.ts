import { NextResponse } from "next/server";

import { SITE_URL } from "@/lib/site";

export async function GET() {
  const spec = {
    openapi: "3.1.0",
    info: {
      title: "Trust Fund waitlist API",
      version: "1.0.0",
      description: "Pre-launch waitlist and launch status for Trust Fund.",
    },
    servers: [{ url: SITE_URL }],
    paths: {
      "/api/launch/status": {
        get: {
          operationId: "getLaunchStatus",
          summary: "Launch mode and countdown",
          responses: {
            "200": {
              description: "Launch status",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      mode: { type: "string", enum: ["waitlist", "live"] },
                      launchAt: { type: ["string", "null"], format: "date-time" },
                      launched: { type: "boolean" },
                      secondsUntilLaunch: { type: ["integer", "null"] },
                      launchDisplay: {
                        type: "object",
                        properties: {
                          timeZone: { type: "string", const: "America/New_York" },
                          dateShort: { type: "string" },
                          dateLong: { type: "string" },
                          timeEt: { type: "string" },
                          countdownLabel: { type: "string" },
                          footerPill: { type: "string" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/waitlist": {
        post: {
          operationId: "submitWaitlistLead",
          summary: "Join the segmented waitlist",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "segment"],
                  properties: {
                    email: { type: "string", format: "email" },
                    segment: { type: "string", enum: ["tester", "brand"] },
                    name: { type: "string" },
                    company: { type: "string" },
                    whatToTest: { type: "string", maxLength: 500 },
                    website: {
                      type: "string",
                      description: "Honeypot; must be empty.",
                    },
                    source: { type: "string" },
                    referredByCode: {
                      type: "string",
                      description: "Tester referral code; ignored for brand segment.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Accepted; tester responses include referralCode, referralUrl, counts.",
            },
            "400": { description: "Validation error" },
            "429": { description: "Rate limited" },
            "503": { description: "Storage not configured" },
          },
        },
      },
      "/api/waitlist/status": {
        get: {
          operationId: "getWaitlistReferralStatus",
          summary: "Non-PII referral counts for a tester code",
          parameters: [
            {
              name: "code",
              in: "query",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": { description: "Referral status" },
            "400": { description: "Invalid code" },
            "404": { description: "Unknown code" },
          },
        },
      },
    },
  };

  return NextResponse.json(spec);
}