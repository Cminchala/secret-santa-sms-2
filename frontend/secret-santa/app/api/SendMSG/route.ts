import { NextRequest, NextResponse } from "next/server";

function getBackendUrl(path: string): URL {
  let base =
    process.env.BACKEND_URL ||
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://ec2-3-145-81-205.us-east-2.compute.amazonaws.com:8000";

  // Sanitize: strip trailing slashes and any trailing /test endpoint
  base = base.replace(/\/test\/?$/, "").replace(/\/+$/, "");
  const cleanPath = path.replace(/^\/+/, "");
  return new URL(`${base}/${cleanPath}`);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const targetUrl = getBackendUrl("SendMSG");

    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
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
