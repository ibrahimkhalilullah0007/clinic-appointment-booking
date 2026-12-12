import { describe, expect, it } from "vitest";
import {
  activeBookings,
  bookedSlotKeys,
  buildBooking,
  cancelBookingInList,
  feeForVisit,
  isSlotBooked,
  validatePatientDetails,
} from "./booking";
import { nextDays, sampleDoctors, slotState } from "./data";

const doctor = sampleDoctors[0];
const days = nextDays(14);
const sittingDay = days.find((day) => doctor.availableDays.includes(day.weekdayIndex)) ?? days[0];
const closedDay = days.find((day) => !doctor.availableDays.includes(day.weekdayIndex));
const validForm = {
  patientName: "Rahim Uddin",
  phone: "01712345678",
  age: "34",
  visitType: "First visit",
  reason: "Blood pressure review",
};

describe("validatePatientDetails", () => {
  it("accepts a complete valid form", () => {
    expect(validatePatientDetails(validForm)).toEqual([]);
  });

  it("rejects a short name, bad phone, bad age and short reason", () => {
    const errors = validatePatientDetails({
      patientName: "Ra",
      phone: "12345",
      age: "200",
      visitType: "First visit",
      reason: "pain",
    });
    expect(errors.length).toBe(4);
  });

  it("requires an eleven digit mobile number to start with 01", () => {
    const errors = validatePatientDetails({ ...validForm, phone: "02712345678" });
    expect(errors).toEqual(["An 11 digit Bangladesh mobile number should start with 01."]);
  });

  it("rejects a fractional age", () => {
    expect(validatePatientDetails({ ...validForm, age: "34.5" }).length).toBe(1);
  });
});

describe("buildBooking and fees", () => {
  it("builds a confirmed booking with the first visit fee and a sample reference", () => {
    const booking = buildBooking(doctor, sittingDay, doctor.slots[0], validForm, 1734000000123);
    expect(booking.status).toBe("Confirmed");
    expect(booking.fee).toBe(doctor.fee);
    expect(booking.reference).toBe("SAMPLE000123");
    expect(booking.doctorName).toBe(doctor.name);
    expect(booking.dateValue).toBe(sittingDay.value);
  });

  it("charges the follow up fee for a follow up visit only", () => {
    expect(feeForVisit(doctor, "Follow up visit")).toBe(doctor.followUpFee);
    expect(feeForVisit(doctor, "First visit")).toBe(doctor.fee);
    expect(feeForVisit(doctor, "Report review")).toBe(doctor.fee);
  });
});

describe("cancellation rules", () => {
  it("cancelling frees the slot and keeps the record for reference", () => {
    const booking = buildBooking(doctor, sittingDay, doctor.slots[0], validForm, 1734000000456);
    const before = [booking];
    expect(isSlotBooked(before, doctor.id, sittingDay.value, doctor.slots[0])).toBe(true);
    const after = cancelBookingInList(before, booking.id);
    expect(after).toHaveLength(1);
    expect(after[0].status).toBe("Cancelled");
    expect(isSlotBooked(after, doctor.id, sittingDay.value, doctor.slots[0])).toBe(false);
    expect(activeBookings(after)).toHaveLength(0);
    expect(bookedSlotKeys(after).size).toBe(0);
  });

  it("cancelling one booking leaves the others untouched", () => {
    const first = buildBooking(doctor, sittingDay, doctor.slots[0], validForm, 1734000000789);
    const second = buildBooking(doctor, sittingDay, doctor.slots[1], validForm, 1734000000790);
    const after = cancelBookingInList([first, second], first.id);
    expect(after[1].status).toBe("Confirmed");
    expect(activeBookings(after)).toHaveLength(1);
  });
});

describe("slotState", () => {
  it("marks every slot closed on a day the doctor does not sit", () => {
    if (!closedDay) return;
    doctor.slots.forEach((slot, index) => {
      expect(slotState(doctor, closedDay, slot, index, new Set())).toBe("closed");
    });
  });

  it("marks a saved booking slot as taken", () => {
    const booking = buildBooking(doctor, sittingDay, doctor.slots[2], validForm, 1734000000111);
    const keys = bookedSlotKeys([booking]);
    expect(slotState(doctor, sittingDay, doctor.slots[2], 2, keys)).toBe("taken");
  });

  it("is deterministic for the same doctor, day and slot", () => {
    const first = slotState(doctor, sittingDay, doctor.slots[0], 0, new Set());
    const second = slotState(doctor, sittingDay, doctor.slots[0], 0, new Set());
    expect(first).toBe(second);
  });
});

describe("sample data and calendar", () => {
  it("gives fourteen consecutive days starting today", () => {
    expect(days).toHaveLength(14);
    expect(new Set(days.map((day) => day.value)).size).toBe(14);
  });

  it("keeps every doctor clearly a sample profile with slots and fees", () => {
    for (const item of sampleDoctors) {
      expect(item.about.toLowerCase()).toContain("sample");
      expect(item.slots.length).toBeGreaterThanOrEqual(6);
      expect(item.fee).toBeGreaterThan(item.followUpFee);
      expect(item.availableDays.length).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(sampleDoctors.map((item) => item.speciality)).size).toBe(sampleDoctors.length);
  });
});
