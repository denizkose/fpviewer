import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { licenseKey } = await request.json();

    if (!licenseKey) {
      return NextResponse.json({ error: "License key is required" }, { status: 400 });
    }

    const coreVersion = "14";
    const url = "https://foundryvtt.com/_api/packages/get";

    const body = {
      // type: "system", // TODO: Add system support
      type: "module",
      version: coreVersion,
      license: {
        license: licenseKey.replace(/-/g, "").trim(),
      }
    };

    const headers = {
      "Content-Type": "application/json",
      "Authorization": "APIKey:foundryvtt_hkmg5t4zxc092e31mkfbg3"
    };

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Foundry API responded with ${response.status} ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
