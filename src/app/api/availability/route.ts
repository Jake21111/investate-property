import { NextRequest, NextResponse } from "next/server";
import { getActiveService } from "@/server/content";
import { getAvailability } from "@/server/booking";
import { min12h } from "@/lib/time";
import { clientIp, maybeSweep, rateLimit } from "@/server/ratelimit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  maybeSweep();
  const ip = clientIp(req.headers);
  const rl = rateLimit(`avail:${ip}`, 120, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const serviceId = Number(req.nextUrl.searchParams.get("serviceId"));
  const date = req.nextUrl.searchParams.get("date") || "";
  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    return NextResponse.json({ error: "Invalid service" }, { status: 400 });
  }

  const service = getActiveService(serviceId);
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const result = getAvailability(date, service.duration_min);
  return NextResponse.json({
    date: result.date,
    closed: result.closed,
    duration_min: service.duration_min,
    slots: result.slots.map((m) => ({ min: m, label: min12h(m) })),
  });
}
