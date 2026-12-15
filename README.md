# Clinic Appointment Booking

A calm four step booking experience. Find the right sample doctor, pick a date and time that suits your family, add the patient details, review everything once, and keep the confirmed booking in one place.

Built by Ibrahim Khalil Ullah as a portfolio project in December 2026.

Live demo: https://clinic-appointment-booking-five.vercel.app

## What it does

The app opens with nine sample doctor profiles across nine specialities, each with chamber, area, hours, first visit and follow up fees, experience, languages, focus areas and visit length. Search by name, speciality, chamber or health concern, filter with speciality chips and area, sort by open slots, fee or experience, and open a fuller profile view on any card. Booking then runs as a guided flow: choose a date from a fourteen day calendar and an open time slot, enter patient details with validation, review the full summary, and land on a confirmation view with a sample reference. My bookings keeps every confirmed and cancelled booking, and cancelling frees the slot again.

## Customer journey

For patients and families booking a chamber visit on a phone, with sample doctors and sample fees throughout.

1. Choose your sample doctor: Search by name, speciality, chamber or health concern, then filter by area and compare fees, experience and open slots.
2. Pick a date and time: Choose from the next 14 days and take an open slot. Days when the doctor does not sit stay clearly marked.
3. Add patient details: Enter name, mobile number, age, visit type and reason. Clear messages help you fix anything missing.
4. Review and confirm: Check the doctor, chamber, date, time and fee once, then confirm to get a sample booking reference.
5. Manage your booking: Find it under My bookings, and cancel there if plans change. Cancelling frees the slot again.

The interface leads with one clear booking action, shows how many sample doctors match the current filters with a clear all option, explains each patient detail field before validation runs, and asks for confirmation before a booking is cancelled.

## Key features

1. Dashboard summary header with numbers computed from the sample data in code, including doctors sitting today and open slots on the chosen date.
2. Doctor profiles with speciality search, speciality chips, area filter, sorting and an expandable profile view.
3. Fourteen day date calendar that marks the days each doctor does not sit.
4. Time slot grid with open and booked states that follow the doctor, the date and your saved bookings.
5. Multi step booking flow with a visible progress indicator: date and time, patient details, review, confirmation.
6. Validation for patient name, phone number, age, visit type and reason, with messages a real user can act on.
7. Confirmation view with a sample reference, chamber, fee and arrival guidance.
8. My bookings list with cancellation, and cancelled bookings kept for reference.
9. Empty states with a clear next action for no matching doctors, no chamber on a chosen day and no bookings yet.
10. Bookings persist in the browser with localStorage in demo mode, and a Supabase database layer is ready for real storage when keys are supplied.
11. Responsive layout with hover and focus states and no sideways scrolling on phones.

## Stack

1. React 18 with TypeScript.
2. Vite for local development and the production build.
3. Hand written CSS with a small design system. No external images or fonts.
4. Browser localStorage for bookings in demo mode, with a Supabase client layer ready for hosted storage.
5. ESLint and Prettier for code quality, Vitest for tests.

## How to run

1. Open a terminal in this project folder.
2. Install the packages with `npm install`.
3. Start the local site with `npm run dev` and open the address shown in the terminal.
4. Check the code with `npm run lint` and `npm run format:check`, and run the automated tests with `npm test`.
5. Create a production build with `npm run build`.
6. Preview the production build with `npm run preview`.

## Architecture

1. `src/data.ts` holds the typed domain model: doctor, booking and calendar day types, the sample doctor profiles, the fourteen day calendar builder and the deterministic slot availability rule.
2. `src/booking.ts` holds the pure booking rules with no interface code: patient detail validation, fee selection, booking creation, booked slot keys, slot conflict checks and cancellation.
3. `src/App.tsx` holds the interface and state: doctor search and filters, the four step booking flow, confirmation and the bookings list. Bookings persist to localStorage under a versioned key.
4. `src/supabase.ts` holds the database layer: environment based config, the lazy Supabase client, booking row mapping and repository calls that report plain results instead of throwing.
5. `supabase/schema.sql` holds the bookings table, the one confirmed booking per slot rule and the row level security policies.
6. `src/booking.test.ts` and `src/supabase.test.ts` hold the automated tests for booking rules, config handling and row mapping.
7. `src/styles.css` holds a small hand written design system with colour variables, cards, chips, calendar and slot styles, hover and focus states, and responsive breakpoints.

Key decisions: booking rules are pure functions so they can be unit tested without rendering the page, and the interface calls the same functions the tests cover. Slot availability is deterministic from the doctor, date and slot, layered with the visitor saved bookings, so the calendar behaves consistently on every visit while a confirmed booking always blocks its slot and a cancellation always frees it. Cancelled bookings are kept with a cancelled status instead of being deleted, which mirrors how a real clinic keeps a record. No date or form library is used, which keeps the bundle light.

Honest limitations: this is a booking experience with sample data, not a live clinic system. The live demo runs in demo mode with no keys set, so bookings live only in the visitor browser, and there is no payment step or reminder message yet. The Supabase layer and schema are in the repository and ready, and a production version would connect them with patient and staff sign in, online payment or deposit handling, SMS or email reminders, and an admin view for the clinic team.

## Database with Supabase

The app decides its storage mode once, from the environment. With no keys set it runs in clearly labelled demo mode and bookings stay in browser localStorage, which is how the live demo works for every visitor. To use a real database, create a free Supabase project, run `supabase/schema.sql` in its SQL editor, then copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your project API settings. Keys live only in environment variables, never in code, and the service role key must never be used in a browser app.

Row level security is on from the start. Every policy compares the booking owner with the signed in user, there is no public read policy, and a partial unique index allows only one confirmed booking per doctor, day and slot while cancelled bookings stay for reference. That index is the server side slot lock, so two people cannot confirm the same slot even if they tap at the same moment.

## Tests

Run the automated tests with `npm test`. The suite covers patient detail validation including the Bangladesh mobile number rule, first visit and follow up fees, booking creation with its sample reference, cancellation freeing the slot while keeping the record, closed days, taken slots, deterministic availability, the fourteen day calendar sample data integrity, and that the How it works customer journey section renders with every step.

## Honest sample data note

Every doctor, chamber, fee, schedule and booking in this project is sample data created for demonstration in December 2026. Sample names only are used, and no real doctor or client appears here. No real medical appointment is created and no health advice is given.
