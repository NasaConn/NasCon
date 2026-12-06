/**
 * GET /api/health
 * Simple health-check endpoint used by deployment platforms.
 */
import { NextResponse } from "next/server";

export function GET(): NextResponse {
  return NextResponse.json({ status: "ok", timestamp: new Date().toISOString() });
}
