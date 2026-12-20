import { NextResponse } from "next/server";

import { getLaunchStatus } from "@/lib/launch";

export async function GET() {
  return NextResponse.json(getLaunchStatus());
}