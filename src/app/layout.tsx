import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles.css";

export const metadata: Metadata = {
  title: "Clinic Appointment Booking by Ibrahim Khalil Ullah",
  description:
    "Book a sample clinic appointment in four clear steps, with sample doctors, a fourteen day calendar and saved bookings.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
