import { NextResponse } from "next/server";
import { getCheckoutConfig } from "@/lib/config";

export async function GET() {
  const config = await getCheckoutConfig();
  return NextResponse.json(config);
}