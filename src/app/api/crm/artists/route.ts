import { NextRequest, NextResponse } from "next/server";
import { CRM_API_BASE_URL } from "@/lib/crmServices";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = new URLSearchParams();
    for (const key of ["cacheCategoryId", "paloId", "q", "page", "pageSize"]) {
      const val = searchParams.get(key);
      if (val) params.set(key, val);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const upstream = await fetch(
      `${CRM_API_BASE_URL}/api/widget/artists?${params.toString()}`,
      {
        cache: "no-store",
        signal: controller.signal,
      }
    );
    clearTimeout(timeoutId);

    if (!upstream.ok) {
      return NextResponse.json(
        { success: false, error: "Upstream unavailable" },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();
    return NextResponse.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  } catch (error) {
    console.error("Error at CRM artists proxy:", error);
    return NextResponse.json(
      { success: false, error: "Error fetching artists" },
      { status: 502 }
    );
  }
}
