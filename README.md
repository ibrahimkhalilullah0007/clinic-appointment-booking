# Clinic Appointment Booking

A calm and clear booking experience for choosing a doctor, picking a date and time, and managing your appointments. Built by Ibrahim Khalil Ullah as an honest portfolio project with sample data only.

Live demo: link will be added after Vercel connection.

GitHub: link will be added after GitHub connection.

## What it does

The app shows sample doctor profiles with specialty, chamber, chamber hours, visit fee, languages, and experience. You can search doctors, filter by specialty, choose a date from the next seven days, pick a time slot, and confirm a booking with your name, phone number, and reason for the visit. Your bookings appear in a separate view where you can cancel them, and a cancelled slot becomes free again.

## Features

1. Sample doctor list with specialty, chamber, chamber hours, fee, languages, and experience.
2. Every doctor profile is clearly marked as a sample doctor.
3. Search by doctor name, specialty, or chamber.
4. Filter doctors by specialty.
5. Date picker covering the next seven days starting from tomorrow.
6. Time slot picker that changes with the selected doctor.
7. Booked slots are disabled so the same slot cannot be booked twice in your saved list.
8. Booking form with validation for patient name, phone number, reason, and time slot.
9. Booking summary and a sample reference after confirmation.
10. My bookings view with doctor, date, time, patient, phone, and reason.
11. Cancel a booking and free the slot again.
12. Empty states for no matching doctors and for no bookings yet.
13. Your bookings are saved in the browser with localStorage.
14. Responsive layout for phone, tablet, and desktop screens.

## Stack

1. React 18 with TypeScript.
2. Vite for local development and production build.
3. Plain CSS with no external images, fonts, or API keys.
4. Browser localStorage for persistence.

## How to run

1. Open a terminal in this project folder.
2. Install the packages with `npm install`.
3. Start the local site with `npm run dev`.
4. Open the local address shown in the terminal.
5. Create a production build with `npm run build`.
6. Preview the production build with `npm run preview`.

## What it proves to an employer

1. Complete product flow design from search and selection through confirmation and cancellation.
2. Typed data models for doctors and bookings in TypeScript.
3. Careful form validation and conflict handling for booked time slots.
4. Saved state with localStorage and clear empty states.
5. Respectful and honest presentation for a healthcare setting, with sample data clearly labelled.

## Honesty note

All doctors, chambers, fees, hours, and bookings in this project are sample data created for demonstration. No real doctor from any client work is used. No real appointment is created and no health advice is given. Nothing here is presented as client work, employer work, or a measured result.
