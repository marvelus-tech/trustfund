import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/** Use at the top of JSON API handlers that need Postgres. */
export function databaseUnavailableResponse(): NextResponse | null {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: "Database is not configured. Set DATABASE_URL to use review APIs.",
        code: "database_unavailable",
      },
      { status: 503 },
    );
  }
  return null;
}

export function prismaErrorResponse(error: unknown): NextResponse | null {
  if (!isDatabaseConfigured()) {
    return databaseUnavailableResponse();
  }
  if (
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError
  ) {
    return NextResponse.json(
      {
        error: "Database is temporarily unavailable.",
        code: "database_unavailable",
      },
      { status: 503 },
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P1001" || error.code === "P1002" || error.code === "P1017") {
      return NextResponse.json(
        {
          error: "Could not reach the database.",
          code: "database_unavailable",
        },
        { status: 503 },
      );
    }
  }
  return null;
}