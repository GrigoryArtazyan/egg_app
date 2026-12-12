import { NextResponse } from "next/server";
import { isAdminPasswordConfigured, setAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

export async function POST(req: Request) {
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      { error: "not_configured", envKey: "ADMIN_PASSWORD" },
      { status: 503 },
    );
  }
  const { password } = await req.json();
  if (!verifyAdminPassword(String(password ?? ""))) {
    return NextResponse.json({ error: "incorrect password" }, { status: 401 });
  }
  await setAdminSession();
  return NextResponse.json({ ok: true });
}