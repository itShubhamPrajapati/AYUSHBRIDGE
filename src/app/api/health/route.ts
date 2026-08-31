import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const timestamp = new Date().toISOString();
  const environment = process.env.NODE_ENV || "development";

  return NextResponse.json(
    {
      status: "ok",
      service: "ayush-skillbridge",
      timestamp,
      environment,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "Content-Type": "application/json",
      },
    }
  );
}
