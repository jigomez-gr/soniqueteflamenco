import { NextRequest, NextResponse } from "next/server";
import { CRM_API_BASE_URL } from "@/lib/crmServices";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const forwardedFor = request.headers.get("x-forwarded-for") || "";

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const upstream = await fetch(`${CRM_API_BASE_URL}/api/widget/artists/inquiry`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await upstream.json().catch(() => ({
      success: false,
      error: "No se pudo procesar la respuesta del CRM.",
    }));

    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error("Error proxying artist inquiry to CRM:", error);
    return NextResponse.json(
      {
        success: false,
        error: "No se pudo enviar la solicitud al CRM en este momento. Inténtalo de nuevo.",
      },
      { status: 502 }
    );
  }
}
