import { NextResponse } from "next/server";
import { sampleDoctors, slotState, type DayOption } from "../../../data";

// Availability changes through the day, so this handler runs per request and
// its response is never cached.
export const dynamic = "force-dynamic";

function parseDate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day };
}

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const doctorId = params.get("doctorId");
  const dateValue = params.get("date");

  const doctor = doctorId ? sampleDoctors.find((item) => String(item.id) === doctorId) : undefined;
  if (!doctor) {
    return NextResponse.json({ error: "Pass a doctorId that matches a sample doctor." }, { status: 400 });
  }
  const parsed = dateValue ? parseDate(dateValue) : null;
  if (!parsed || !dateValue) {
    return NextResponse.json({ error: "Pass a date in yyyy-mm-dd form." }, { status: 400 });
  }

  const date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
  const day: DayOption = {
    value: parsed.year + "/" + parsed.month + "/" + parsed.day,
    weekday: date.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" }),
    weekdayShort: date.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }),
    dayNumber: parsed.day,
    label: date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
    shortLabel: date.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
    monthLabel: date.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
    weekdayIndex: date.getUTCDay(),
  };

  // The server holds no visitor bookings, so slot states come from the
  // sample schedule rule alone, exactly as a first visit sees them.
  const slots = doctor.slots.map((slot, index) => ({
    slot,
    state: slotState(doctor, day, slot, index, new Set<string>()),
  }));

  return NextResponse.json({ doctorId: doctor.id, date: dateValue, slots });
}
