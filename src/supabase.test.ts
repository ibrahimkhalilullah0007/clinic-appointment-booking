import { describe, expect, it } from "vitest";
import type { Booking } from "./data";
import { databaseModeLabel, fromBookingRow, resolveSupabaseConfig, toBookingRow } from "./supabase";

const sampleBooking: Booking = {
  id: 42,
  doctorId: 3,
  doctorName: "Dr. Sharmin Akter",
  speciality: "Dermatology",
  chamber: "Sample Skin Clinic, Room 112",
  dateLabel: "Tue, 16 Dec",
  dateValue: "2026-12-16",
  slot: "3:00 PM",
  patientName: "Sample Patient",
  phone: "01700000000",
  age: "30",
  visitType: "First visit",
  reason: "Sample reason",
  fee: 1200,
  reference: "SAMPLE-42",
  status: "Confirmed",
};

describe("resolveSupabaseConfig", () => {
  it("stays in demo mode when no keys are set", () => {
    expect(resolveSupabaseConfig({}).mode).toBe("demo");
    expect(resolveSupabaseConfig({ NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "" }).mode).toBe(
      "demo",
    );
  });

  it("stays in demo mode when only one value is set", () => {
    expect(resolveSupabaseConfig({ NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co" }).mode).toBe("demo");
    expect(resolveSupabaseConfig({ NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-value" }).mode).toBe("demo");
  });

  it("rejects placeholder values and non https urls", () => {
    expect(
      resolveSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://your-project.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "your-anon-key",
      }).mode,
    ).toBe("demo");
    expect(
      resolveSupabaseConfig({
        NEXT_PUBLIC_SUPABASE_URL: "http://abc.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "key",
      }).mode,
    ).toBe("demo");
    expect(
      resolveSupabaseConfig({ NEXT_PUBLIC_SUPABASE_URL: "not a url", NEXT_PUBLIC_SUPABASE_ANON_KEY: "key" }).mode,
    ).toBe("demo");
  });

  it("uses supabase mode when both real values are present", () => {
    const config = resolveSupabaseConfig({
      NEXT_PUBLIC_SUPABASE_URL: " https://abc.supabase.co ",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: " anon-key-value ",
    });
    expect(config).toEqual({ mode: "supabase", url: "https://abc.supabase.co", anonKey: "anon-key-value" });
  });
});

describe("booking row mapping", () => {
  it("maps the app model to snake case columns with the owner attached", () => {
    const row = toBookingRow(sampleBooking, "owner-123");
    expect(row.owner_id).toBe("owner-123");
    expect(row.doctor_name).toBe("Dr. Sharmin Akter");
    expect(row.date_value).toBe("2026-12-16");
    expect(row.patient_name).toBe("Sample Patient");
  });

  it("round trips a booking through its row shape unchanged", () => {
    expect(fromBookingRow(toBookingRow(sampleBooking, "owner-123"))).toEqual(sampleBooking);
  });
});

describe("databaseModeLabel", () => {
  it("labels demo mode plainly so visitors know data stays local", () => {
    expect(databaseModeLabel("demo")).toContain("Demo mode");
    expect(databaseModeLabel("supabase")).toContain("Supabase");
  });
});
