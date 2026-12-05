import { NextResponse } from "next/server";
import { jsonStorageError } from "@/lib/api-storage";
import { cartTotals } from "@/lib/catalog";
import { jamTotal } from "@/lib/jams";
import { normalizePhone } from "@/lib/phone";
import { addOrder, ordersForPhone, upsertCustomer } from "@/lib/storage";

export async function GET(req: Request) {
  const phone = new URL(req.url).searchParams.get("phone");
  if (!phone) {
    return NextResponse.json({ error: "phone required" }, { status: 400 });
  }
  const normalized = normalizePhone(phone);
  if (!normalized) {
    return NextResponse.json({ error: "invalid phone" }, { status: 400 });
  }
  try {
    const orders = await ordersForPhone(normalized);
    return NextResponse.json({ orders });
  } catch (err) {
    return jsonStorageError(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const phone = normalizePhone(String(body.phone ?? ""));
    const trays = Math.max(0, Math.min(9, Number(body.trays) || 0));
    const dozens = Math.max(0, Math.min(9, Number(body.dozens) || 0));
    const pickup_date = String(body.pickup_date ?? "");
    const pickup_location = String(body.pickup_location ?? "");

    if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
    if (!phone) return NextResponse.json({ error: "valid mobile required" }, { status: 400 });
    if (!pickup_date) return NextResponse.json({ error: "pickup_date required" }, { status: 400 });
    if (trays + dozens === 0) return NextResponse.json({ error: "empty order" }, { status: 400 });

    const { totalEggs, totalPrice: eggPrice } = cartTotals(trays, dozens);
    const jars = (body.jars ?? {}) as Record<string, number>;
    const totalPrice = eggPrice + jamTotal(jars);
    await upsertCustomer(phone, name);
    const order_id = await addOrder({
      phone,
      name,
      trays,
      dozens,
      total_eggs: totalEggs,
      total_price: totalPrice,
      pickup_date,
      pickup_location,
    });
    return NextResponse.json({ order_id, total_eggs: totalEggs, total_price: totalPrice });
  } catch (err) {
    return jsonStorageError(err);
  }
}