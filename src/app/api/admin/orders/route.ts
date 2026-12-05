import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { listAllOrders, saveAllOrders, type OrderRecord } from "@/lib/storage";
import { EGGS_PER_DOZEN, EGGS_PER_TRAY, PRICE_DOZEN, PRICE_TRAY } from "@/lib/catalog";

export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const orders = await listAllOrders();
  return NextResponse.json({ orders });
}

export async function PUT(req: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const orders = (body.orders ?? []) as OrderRecord[];
  const normalized = orders.map((o) => {
    const trays = Number(o.trays) || 0;
    const dozens = Number(o.dozens) || 0;
    return {
      ...o,
      trays,
      dozens,
      total_eggs: trays * EGGS_PER_TRAY + dozens * EGGS_PER_DOZEN,
      total_price: trays * PRICE_TRAY + dozens * PRICE_DOZEN,
    };
  });
  await saveAllOrders(normalized);
  return NextResponse.json({ ok: true });
}