import { NextResponse } from "next/server";

import { guidesCatalogJson } from "@/lib/guides/catalog";
import { SITE_URL } from "@/lib/site";

export async function GET() {
  return NextResponse.json(
    {
      ...guidesCatalogJson(),
      hub_url: `${SITE_URL}/guides`,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}