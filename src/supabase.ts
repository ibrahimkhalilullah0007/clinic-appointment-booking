import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Booking } from "./data";

// Database layer for the clinic booking app.
//
// Two modes, decided once from the environment:
// 1. Demo mode, the default for the live portfolio link. No Supabase keys are
//    set, so bookings stay in browser localStorage exactly as before and the
//    interface says so plainly. Nothing leaves the visitor browser.
// 2. Supabase mode. When NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set
//    (see .env.example), bookings can be read and written through the
//    bookings table created by supabase/schema.sql, where row level security
//    keeps every patient able to touch only their own rows.
//
// Keys are never written in code. The anon key belongs in the environment of
// whoever runs the app, and the service role key must never reach a browser.

export type DatabaseMode = "demo" | "supabase";

export interface SupabaseConfig {
  mode: DatabaseMode;
  url: string | null;
  anonKey: string | null;
}

interface EnvLike {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
}

const placeholderValues = ["your-project", "your-anon-key", "example", "changeme"];

function cleanValue(value: string | undefined): string | null {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (placeholderValues.some((word) => lower.includes(word))) return null;
  return trimmed;
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

// Pure and unit tested: decides the mode from raw environment values.
// Both values must be present and the URL must be a real https address,
// otherwise the app stays in demo mode instead of failing at runtime.
export function resolveSupabaseConfig(env: EnvLike): SupabaseConfig {
  const url = cleanValue(env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanValue(env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!url || !anonKey || !isHttpsUrl(url)) {
    return { mode: "demo", url: null, anonKey: null };
  }
  return { mode: "supabase", url, anonKey };
}

export const supabaseConfig: SupabaseConfig = resolveSupabaseConfig({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});

export const databaseMode: DatabaseMode = supabaseConfig.mode;

export function databaseModeLabel(mode: DatabaseMode): string {
  return mode === "supabase" ? "Supabase database connected" : "Demo mode, bookings stay in this browser";
}

let client: SupabaseClient | null = null;

// Lazy singleton. Returns null in demo mode so callers can fall back cleanly.
export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseConfig.mode !== "supabase" || !supabaseConfig.url || !supabaseConfig.anonKey) {
    return null;
  }
  if (!client) {
    client = createClient(supabaseConfig.url, supabaseConfig.anonKey);
  }
  return client;
}

// Row shape of the bookings table in supabase/schema.sql. Column names use
// snake case, the app model uses camel case, and these two pure functions are
// the only place that knows both spellings.
export interface BookingRow {
  id: number;
  owner_id: string;
  doctor_id: number;
  doctor_name: string;
  speciality: string;
  chamber: string;
  date_label: string;
  date_value: string;
  slot: string;
  patient_name: string;
  phone: string;
  age: string;
  visit_type: string;
  reason: string;
  fee: number;
  reference: string;
  status: "Confirmed" | "Cancelled";
}

export function toBookingRow(booking: Booking, ownerId: string): BookingRow {
  return {
    id: booking.id,
    owner_id: ownerId,
    doctor_id: booking.doctorId,
    doctor_name: booking.doctorName,
    speciality: booking.speciality,
    chamber: booking.chamber,
    date_label: booking.dateLabel,
    date_value: booking.dateValue,
    slot: booking.slot,
    patient_name: booking.patientName,
    phone: booking.phone,
    age: booking.age,
    visit_type: booking.visitType,
    reason: booking.reason,
    fee: booking.fee,
    reference: booking.reference,
    status: booking.status,
  };
}

export function fromBookingRow(row: BookingRow): Booking {
  return {
    id: row.id,
    doctorId: row.doctor_id,
    doctorName: row.doctor_name,
    speciality: row.speciality,
    chamber: row.chamber,
    dateLabel: row.date_label,
    dateValue: row.date_value,
    slot: row.slot,
    patientName: row.patient_name,
    phone: row.phone,
    age: row.age,
    visitType: row.visit_type,
    reason: row.reason,
    fee: row.fee,
    reference: row.reference,
    status: row.status,
  };
}

// Repository calls. Each one returns a plain result instead of throwing, so
// the interface can keep the local copy and tell the visitor what happened.
// In demo mode they report demo mode and change nothing.
export type RepositoryResult<T> =
  { ok: true; mode: "supabase"; data: T } | { ok: false; mode: DatabaseMode; message: string };

export async function listBookings(ownerId: string): Promise<RepositoryResult<Booking[]>> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, mode: "demo", message: "Demo mode is on, so bookings are read from this browser." };
  }
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("owner_id", ownerId)
    .order("date_value", { ascending: true });
  if (error) {
    return { ok: false, mode: "supabase", message: "Could not load bookings from the database: " + error.message };
  }
  return { ok: true, mode: "supabase", data: (data as BookingRow[]).map(fromBookingRow) };
}

export async function saveBooking(booking: Booking, ownerId: string): Promise<RepositoryResult<Booking>> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { ok: false, mode: "demo", message: "Demo mode is on, so the booking is kept in this browser only." };
  }
  const { data, error } = await supabase.from("bookings").upsert(toBookingRow(booking, ownerId)).select().single();
  if (error) {
    return { ok: false, mode: "supabase", message: "Could not save the booking to the database: " + error.message };
  }
  return { ok: true, mode: "supabase", data: fromBookingRow(data as BookingRow) };
}
