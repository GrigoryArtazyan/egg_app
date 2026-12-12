import { NextResponse } from "next/server";
import { getDefaultCheckoutConfig } from "@/lib/checkout-config";
import { getCheckoutConfig } from "@/lib/config";

export async function GET() {
  try {
    const config = await getCheckoutConfig();
    return NextResponse.json(config);
  } catch (err) {
    console.error("[api/config]", err);
    return NextResponse.json(getDefaultCheckoutConfig());
  }
}