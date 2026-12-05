import { NextResponse } from "next/server";
import { jsonStorageError } from "@/lib/api-storage";
import { isAdminSession } from "@/lib/admin-auth";
import type { AppConfig } from "@/lib/admin-types";
import { getAppConfig, saveAppConfig } from "@/lib/config";

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const config = await getAppConfig();
  return NextResponse.json(config);
}

export async function PUT(req: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as AppConfig;
    const saved = await saveAppConfig(body);
    return NextResponse.json(saved);
  } catch (err) {
    return jsonStorageError(err);
  }
}