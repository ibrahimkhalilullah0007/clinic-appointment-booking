import type { Booking, DayOption, Doctor } from "./data";

export type PatientDetails = {
  patientName: string;
  phone: string;
  age: string;
  visitType: string;
  reason: string;
};

export function validatePatientDetails(form: PatientDetails): string[] {
  const errors: string[] = [];
  const digits = form.phone.replace(/\D/g, "");
  const age = Number(form.age);
  if (form.patientName.trim().length < 3) errors.push("Enter the patient name with at least three characters.");
  if (digits.length < 11 || digits.length > 13) errors.push("Enter a phone number with 11 to 13 digits.");
  if (digits.length === 11 && !digits.startsWith("01")) {
    errors.push("An 11 digit Bangladesh mobile number should start with 01.");
  }
  if (!Number.isInteger(age) || age < 0 || age > 120) {
    errors.push("Enter the patient age as a whole number between 0 and 120.");
  }
  if (form.reason.trim().length < 8) errors.push("Write the reason for the visit in at least eight characters.");
  return errors;
}

export function bookedSlotKeys(bookings: Booking[]): Set<string> {
  return new Set(
    bookings
      .filter((item) => item.status === "Confirmed")
      .map((item) => item.doctorId + "|" + item.dateValue + "|" + item.slot),
  );
}

export function isSlotBooked(bookings: Booking[], doctorId: number, dateValue: string, slot: string): boolean {
  return bookedSlotKeys(bookings).has(doctorId + "|" + dateValue + "|" + slot);
}

export function feeForVisit(doctor: Doctor, visitType: string): number {
  return visitType === "Follow up visit" ? doctor.followUpFee : doctor.fee;
}

export function buildBooking(doctor: Doctor, day: DayOption, slot: string, form: PatientDetails, now: number): Booking {
  return {
    id: now,
    doctorId: doctor.id,
    doctorName: doctor.name,
    speciality: doctor.speciality,
    chamber: doctor.chamber,
    dateLabel: day.label,
    dateValue: day.value,
    slot,
    patientName: form.patientName.trim(),
    phone: form.phone.trim(),
    age: form.age,
    visitType: form.visitType,
    reason: form.reason.trim(),
    fee: feeForVisit(doctor, form.visitType),
    reference: "SAMPLE" + String(now).slice(-6),
    status: "Confirmed",
  };
}

export function cancelBookingInList(bookings: Booking[], id: number): Booking[] {
  return bookings.map((item) => (item.id === id ? { ...item, status: "Cancelled" as const } : item));
}

export function activeBookings(bookings: Booking[]): Booking[] {
  return bookings.filter((item) => item.status === "Confirmed");
}
