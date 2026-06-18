import { NextRequest, NextResponse } from "next/server";
import { bookingSchema } from "@/lib/validation";
import { getActiveService } from "@/server/content";
import { createBooking } from "@/server/booking";
import { min12h } from "@/lib/time";
import { clientIp, maybeSweep, rateLimit } from "@/server/ratelimit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  maybeSweep();
  const ip = clientIp(req.headers);
  const rl = rateLimit(`book:${ip}`, 8, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${rl.retryAfter}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.errors[0]?.message || "Invalid details";
    return NextResponse.json({ error: first }, { status: 400 });
  }
  const data = parsed.data;

  const service = getActiveService(data.serviceId);
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const result = createBooking({
    service,
    dateIso: data.date,
    startMin: data.startMin,
    customerName: data.customerName,
    email: data.email,
    phone: data.phone,
    notes: data.notes ?? "",
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  const b = result.booking;
  return NextResponse.json({
    ok: true,
    reference: b.reference,
    service: b.service_name,
    date: b.date,
    time: min12h(b.start_min),
    duration_min: b.duration_min,
  });
}
