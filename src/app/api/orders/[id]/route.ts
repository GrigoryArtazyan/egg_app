import { NextResponse } from "next/server";
import { jsonStorageError } from "@/lib/api-storage";
import { getOrder, updateOrderStatus } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const order = await getOrder(id);
    if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json({ order });
  } catch (err) {
    return jsonStorageError(err);
  }
}

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const body = await req.json();
    const status = String(body.status ?? "");
    if (!status) return NextResponse.json({ error: "status required" }, { status: 400 });
    const ok = await updateOrderStatus(id, status);
    if (!ok) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonStorageError(err);
  }
}