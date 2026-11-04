import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const backendBaseUrl = process.env.BACKEND_URL || "http://localhost:8000";

  try {
    const body = await request.json();
    const targetUrl = new URL(
      "create-checkout-session",
      backendBaseUrl.endsWith("/") ? backendBaseUrl : `${backendBaseUrl}/`
    );

    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const proto = request.headers.get("x-forwarded-proto") || "https";
    const origin =
      request.headers.get("origin") ||
      (host ? `${proto}://${host}` : "https://secret-santa-sms.vercel.app");

    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Forward origin so Stripe can build the success/cancel redirect URLs
        Origin: origin,
      },
      body: JSON.stringify(body),
    });

    const data = await res.text();
    return new NextResponse(data, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("Content-Type") || "application/json",
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to communicate with backend.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
