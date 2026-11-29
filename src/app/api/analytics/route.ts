import { NextResponse } from "next/server";
import { getCleaningAnalytics } from "@/lib/analytics";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeSample = searchParams.get("includeSample") === "true";
    const summary = await getCleaningAnalytics(includeSample);
    return NextResponse.json(summary);
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { error: "Unable to load cleaning analytics." },
      { status: 500 }
    );
  }
}
