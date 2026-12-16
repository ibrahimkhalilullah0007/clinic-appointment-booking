"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  activeBookings as getActiveBookings,
  bookedSlotKeys,
  buildBooking,
  cancelBookingInList,
  feeForVisit,
  isSlotBooked,
  validatePatientDetails,
} from "./booking";
import { initials, nextDays, sampleDoctors, slotState, type Booking, type Doctor } from "./data";
import { databaseMode, databaseModeLabel } from "./supabase";

const storageKey = "clinicAppointmentBookingV2";

function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Booking[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    return [];
  }
  return [];
}

const journeySteps = [
  {
    title: "Choose your sample doctor",
    text: "Search by name, speciality, chamber or health concern, then filter by area and compare fees, experience and open slots.",
  },
  {
    title: "Pick a date and time",
    text: "Choose from the next 14 days and take an open slot. Days when the doctor does not sit stay clearly marked.",
  },
  {
    title: "Add patient details",
    text: "Enter name, mobile number, age, visit type and reason. Clear messages help you fix anything missing.",
  },
  {
    title: "Review and confirm",
    text: "Check the doctor, chamber, date, time and fee once, then confirm to get a sample booking reference.",
  },
  {
    title: "Manage your booking",
    text: "Find it under My bookings, and cancel there if plans change. Cancelling frees the slot again.",
  },
];

function JourneySection() {
  return (
    <section className="journey" aria-labelledby="journeyTitle">
      <p className="eyebrow">Customer journey</p>
      <h2 id="journeyTitle">How it works</h2>
      <p className="journeyWho">
        For patients and families booking a chamber visit on a phone, with sample doctors and sample fees throughout.
      </p>
      <ol className="journeySteps">
        {journeySteps.map((step, index) => (
          <li key={step.title}>
            <span className="journeyNumber" aria-hidden="true">
              {index + 1}
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function App({ serverTodayLabel }: { serverTodayLabel?: string }) {
  const days = useMemo(() => nextDays(14), []);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [speciality, setSpeciality] = useState("All specialities");
  const [area, setArea] = useState("All areas");
  const [sortBy, setSortBy] = useState("recommended");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [doctor, setDoctor] = useState<Doctor>(sampleDoctors[0]);
  const [profileId, setProfileId] = useState<number | null>(null);
  const [day, setDay] = useState(days[1]);
  const [slot, setSlot] = useState("");
  const [step, setStep] = useState(1);
  const [view, setView] = useState<"book" | "mine">("book");
  const [form, setForm] = useState({ patientName: "", phone: "", age: "", visitType: "First visit", reason: "" });
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);

  // Bookings load from browser storage after mount so the first render
  // matches the server render. The loaded flag stops the save effect from
  // overwriting stored bookings before that load has happened.
  useEffect(() => {
    setBookings(loadBookings());
    setBookingsLoaded(true);
  }, []);

  useEffect(() => {
    if (!bookingsLoaded) return;
    localStorage.setItem(storageKey, JSON.stringify(bookings));
  }, [bookings, bookingsLoaded]);

  const specialities = useMemo(
    () => ["All specialities", ...Array.from(new Set(sampleDoctors.map((item) => item.speciality)))],
    [],
  );
  const areas = useMemo(() => ["All areas", ...Array.from(new Set(sampleDoctors.map((item) => item.area)))], []);
  const activeBookings = getActiveBookings(bookings);
  const bookedKeys = useMemo(() => bookedSlotKeys(bookings), [bookings]);

  function openSlots(item: Doctor, chosenDay = day): number {
    return item.slots.filter((time, index) => slotState(item, chosenDay, time, index, bookedKeys) === "open").length;
  }

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    const rows = sampleDoctors.filter((item) => {
      const specialityOk = speciality === "All specialities" || item.speciality === speciality;
      const areaOk = area === "All areas" || item.area === area;
      const textOk =
        text.length === 0 ||
        item.name.toLowerCase().includes(text) ||
        item.speciality.toLowerCase().includes(text) ||
        item.chamber.toLowerCase().includes(text) ||
        item.focus.join(" ").toLowerCase().includes(text);
      const openOk = !onlyOpen || openSlots(item) > 0;
      return specialityOk && areaOk && textOk && openOk;
    });
    return [...rows].sort((a, b) => {
      if (sortBy === "feeLow") return a.fee - b.fee;
      if (sortBy === "feeHigh") return b.fee - a.fee;
      if (sortBy === "experience") return b.experienceYears - a.experienceYears;
      if (sortBy === "open") return openSlots(b) - openSlots(a);
      return a.id - b.id;
    });
    // openSlots reads the current day and bookings, which are covered by the filters below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, speciality, area, onlyOpen, sortBy, day, bookings]);

  const summary = {
    doctorsToday: sampleDoctors.filter((item) => item.availableDays.includes(days[0].weekdayIndex)).length,
    specialities: specialities.length - 1,
    openOnDay: sampleDoctors.reduce((sum, item) => sum + openSlots(item, day), 0),
    feeLow: Math.min(...sampleDoctors.map((item) => item.fee)),
    feeHigh: Math.max(...sampleDoctors.map((item) => item.fee)),
  };

  const doctorFiltersActive =
    query.trim() !== "" || speciality !== "All specialities" || area !== "All areas" || onlyOpen;

  function clearDoctorFilters() {
    setQuery("");
    setSpeciality("All specialities");
    setArea("All areas");
    setOnlyOpen(false);
  }

  function startBooking() {
    setView("book");
    window.setTimeout(() => {
      document.getElementById("doctors")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function chooseDoctor(item: Doctor) {
    setDoctor(item);
    setSlot("");
    setStep(1);
    setConfirmed(null);
    setErrors([]);
    setView("book");
    document.getElementById("bookingPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function goToDetails() {
    if (!doctor.availableDays.includes(day.weekdayIndex)) {
      setErrors([
        doctor.name + " does not sit on " + day.weekday + " in this sample schedule. Please choose another date.",
      ]);
      return;
    }
    if (!slot) {
      setErrors(["Choose an open time slot before you continue."]);
      return;
    }
    setErrors([]);
    setStep(2);
  }

  function goToReview() {
    const next = validatePatientDetails(form);
    setErrors(next);
    if (next.length === 0) setStep(3);
  }

  function confirmBooking() {
    if (isSlotBooked(bookings, doctor.id, day.value, slot)) {
      setErrors(["That slot was just booked in your saved list. Please go back and choose another time."]);
      setStep(1);
      return;
    }
    const booking = buildBooking(doctor, day, slot, form, Date.now());
    setBookings((current) => [booking, ...current]);
    setConfirmed(booking);
    setStep(4);
    setErrors([]);
    setNotice("Sample booking confirmed. Reference " + booking.reference + " is saved under My bookings.");
  }

  function cancelBooking(item: Booking) {
    setConfirmCancelId(null);
    setBookings((current) => cancelBookingInList(current, item.id));
    setNotice("Booking " + item.reference + " was cancelled and its slot is open again.");
  }

  function startAgain() {
    setConfirmed(null);
    setSlot("");
    setForm({ patientName: "", phone: "", age: "", visitType: "First visit", reason: "" });
    setStep(1);
    setView("book");
  }

  const stepNames = ["Doctor, date and time", "Patient details", "Review and confirm", "Confirmation"];

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Portfolio project by Ibrahim Khalil Ullah</p>
          <h1>Clinic Appointment Booking</h1>
          <p className="lede">
            Find the right sample doctor, pick a date and time that suits your family, and keep every booking in one
            calm place. The full flow takes four clear steps.
          </p>
          <div className="heroActions">
            <button className="primary" onClick={startBooking}>
              Choose a doctor to book
            </button>
            <span className="pill">Sample doctors only</span>
            <span className="pill light">No real appointment is created</span>
            <span className="pill light">{databaseModeLabel(databaseMode)}</span>
            <button className="ghost" onClick={() => setView("mine")}>
              View my bookings
            </button>
          </div>
          <p className="sampleNote">
            Small honesty note: every doctor, chamber, fee and schedule on this page is sample data built for this
            portfolio project in December 2026.
          </p>
        </div>
        <aside className="heroCard" aria-label="Booking summary">
          <span>Your confirmed sample bookings</span>
          <strong>{activeBookings.length}</strong>
          <p>
            {activeBookings.length === 0
              ? "Nothing booked yet. Your first confirmed visit will appear here and under My bookings."
              : "Saved in this browser, ready to review or cancel at any time."}
          </p>
          <div className="heroMini">
            <div>
              <small>Doctors sitting today</small>
              <b>{summary.doctorsToday}</b>
            </div>
            <div>
              <small>Open slots on {day.shortLabel}</small>
              <b>{summary.openOnDay}</b>
            </div>
          </div>
          {serverTodayLabel ? <p className="serverToday">Availability checked for {serverTodayLabel}</p> : null}
        </aside>
      </header>

      <JourneySection />

      <section className="stats" aria-label="Computed summary">
        <article className="statCard">
          <span>Sample doctors</span>
          <strong>{sampleDoctors.length}</strong>
          <small>Across {summary.specialities} specialities</small>
        </article>
        <article className="statCard">
          <span>Days you can pick</span>
          <strong>14</strong>
          <small>Starting from today</small>
        </article>
        <article className="statCard">
          <span>Sample fee range</span>
          <strong>
            {summary.feeLow.toLocaleString()} to {summary.feeHigh.toLocaleString()}
          </strong>
          <small>Taka per first visit</small>
        </article>
        <article className="statCard">
          <span>Confirmed bookings</span>
          <strong>{activeBookings.length}</strong>
          <small>
            {bookings.filter((item) => item.status === "Cancelled").length} cancelled and kept for reference
          </small>
        </article>
      </section>

      {notice ? (
        <p className="notice" role="status">
          {notice}
        </p>
      ) : null}

      <nav className="tabs" aria-label="Booking views">
        <button
          className={view === "book" ? "tab active" : "tab"}
          aria-pressed={view === "book"}
          onClick={() => setView("book")}
        >
          Book an appointment
        </button>
        <button
          className={view === "mine" ? "tab active" : "tab"}
          aria-pressed={view === "mine"}
          onClick={() => setView("mine")}
        >
          My bookings ({bookings.length})
        </button>
      </nav>

      {view === "mine" ? (
        <section className="panel">
          <h2>My bookings</h2>
          <p className="muted">
            These sample bookings live only in this browser. Cancel one and its time slot opens again for booking.
          </p>
          {bookings.length === 0 ? (
            <div className="empty">
              <h3>No bookings yet</h3>
              <p>
                When you confirm a sample appointment, it will appear here with the doctor, date, time, fee and
                reference.
              </p>
              <button className="primary" onClick={() => setView("book")}>
                Book your first appointment
              </button>
            </div>
          ) : (
            <div className="bookingGrid">
              {bookings.map((item) => (
                <article
                  key={item.id}
                  className={item.status === "Cancelled" ? "bookingCard cancelled" : "bookingCard"}
                >
                  <div className="cardTop">
                    <span className="reference">Reference {item.reference}</span>
                    <span className={item.status === "Confirmed" ? "statusPill ok" : "statusPill off"}>
                      {item.status}
                    </span>
                  </div>
                  <h3>{item.doctorName}</h3>
                  <p className="speciality">{item.speciality}</p>
                  <dl>
                    <div>
                      <dt>Date</dt>
                      <dd>{item.dateLabel}</dd>
                    </div>
                    <div>
                      <dt>Time</dt>
                      <dd>{item.slot}</dd>
                    </div>
                    <div>
                      <dt>Chamber</dt>
                      <dd>{item.chamber}</dd>
                    </div>
                    <div>
                      <dt>Patient</dt>
                      <dd>
                        {item.patientName}, age {item.age}
                      </dd>
                    </div>
                    <div>
                      <dt>Visit type</dt>
                      <dd>{item.visitType}</dd>
                    </div>
                    <div>
                      <dt>Sample fee</dt>
                      <dd>{item.fee.toLocaleString()} taka</dd>
                    </div>
                  </dl>
                  <p className="reason">
                    <strong>Reason:</strong> {item.reason}
                  </p>
                  {item.status === "Confirmed" && confirmCancelId === item.id ? (
                    <div
                      className="confirmBox"
                      role="group"
                      aria-label={"Confirm cancelling booking " + item.reference}
                    >
                      <p>
                        Cancel this booking with {item.doctorName} on {item.dateLabel} at {item.slot}? The slot will
                        open again.
                      </p>
                      <div className="actions">
                        <button className="danger" onClick={() => cancelBooking(item)}>
                          Yes, cancel booking
                        </button>
                        <button onClick={() => setConfirmCancelId(null)}>Keep booking</button>
                      </div>
                    </div>
                  ) : item.status === "Confirmed" ? (
                    <button className="danger" onClick={() => setConfirmCancelId(item.id)}>
                      Cancel this booking
                    </button>
                  ) : (
                    <p className="muted smallText">This booking was cancelled. The slot is open again.</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <main className="layout">
          <section className="panel doctorPanel" id="doctors">
            <div className="panelHead">
              <div>
                <h2>Choose a sample doctor</h2>
                <p>Search by name, speciality, chamber or health concern. Open slot counts follow the date you pick.</p>
              </div>
            </div>
            <div className="controls">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search doctors or concerns"
                aria-label="Search doctors"
              />
              <select value={area} onChange={(event) => setArea(event.target.value)} aria-label="Filter by area">
                {areas.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort doctors">
                <option value="recommended">Sort by recommended order</option>
                <option value="open">Sort by open slots</option>
                <option value="feeLow">Sort by fee, low to high</option>
                <option value="feeHigh">Sort by fee, high to low</option>
                <option value="experience">Sort by experience</option>
              </select>
              <label className="checkLabel">
                <input type="checkbox" checked={onlyOpen} onChange={(event) => setOnlyOpen(event.target.checked)} />
                Only doctors with open slots on {day.shortLabel}
              </label>
            </div>
            <div className="chips" aria-label="Filter by speciality">
              {specialities.map((item) => (
                <button
                  key={item}
                  className={speciality === item ? "chip active" : "chip"}
                  onClick={() => setSpeciality(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="resultsBar" aria-live="polite">
              <span>
                Showing {filtered.length} of {sampleDoctors.length} sample doctors
                {doctorFiltersActive ? " with your filters on" : ""}
              </span>
              {doctorFiltersActive ? <button onClick={clearDoctorFilters}>Clear all filters</button> : null}
            </div>

            {filtered.length === 0 ? (
              <div className="empty">
                <h3>No sample doctors match your search</h3>
                <p>Try a shorter search word, choose all specialities, or pick a date with more open slots.</p>
                <button onClick={clearDoctorFilters}>Clear search and filters</button>
              </div>
            ) : (
              <div className="doctorGrid">
                {filtered.map((item) => {
                  const open = openSlots(item);
                  const expanded = profileId === item.id;
                  return (
                    <article key={item.id} className={doctor.id === item.id ? "doctorCard selected" : "doctorCard"}>
                      <div className="doctorTop">
                        <span className="avatar" aria-hidden="true">
                          {initials(item.name)}
                        </span>
                        <span className="sampleTag">Sample doctor</span>
                      </div>
                      <h3>{item.name}</h3>
                      <p className="speciality">{item.speciality}</p>
                      <p className="about">{item.about}</p>
                      <div className="focusTags">
                        {item.focus.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                      <dl>
                        <div>
                          <dt>Chamber</dt>
                          <dd>
                            {item.chamber}. {item.area}.
                          </dd>
                        </div>
                        <div>
                          <dt>Hours</dt>
                          <dd>{item.hours}</dd>
                        </div>
                        <div>
                          <dt>Experience</dt>
                          <dd>{item.experienceYears} years, sample profile</dd>
                        </div>
                        <div>
                          <dt>Visit fee</dt>
                          <dd>
                            {item.fee.toLocaleString()} taka. Follow up {item.followUpFee.toLocaleString()} taka.
                          </dd>
                        </div>
                        <div>
                          <dt>Open slots</dt>
                          <dd>{open > 0 ? open + " open on " + day.label : "None open on " + day.shortLabel}</dd>
                        </div>
                      </dl>
                      {expanded ? (
                        <div className="profileBox">
                          <p>
                            <strong>Languages:</strong> {item.languages}. <strong>Visit length:</strong>{" "}
                            {item.visitLength}.
                          </p>
                          <p>
                            Please arrive ten minutes early with earlier reports and a list of current medicine. This is
                            sample guidance for a sample profile, and no real chamber is involved.
                          </p>
                          <p>
                            <Link className="doctorPageLink" href={"/doctors/" + item.id}>
                              Open the doctor page
                            </Link>
                          </p>
                        </div>
                      ) : null}
                      <div className="cardActions">
                        <button className={doctor.id === item.id ? "primary" : ""} onClick={() => chooseDoctor(item)}>
                          {doctor.id === item.id ? "Selected for booking" : "Book with this doctor"}
                        </button>
                        <button onClick={() => setProfileId(expanded ? null : item.id)}>
                          {expanded ? "Hide profile" : "View profile"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className="panel bookingPanel" id="bookingPanel">
            <ol className="steps" aria-label="Booking progress">
              {stepNames.map((name, index) => (
                <li key={name} className={step === index + 1 ? "current" : step > index + 1 ? "done" : ""}>
                  <span>{index + 1}</span>
                  {name}
                </li>
              ))}
            </ol>

            {errors.length > 0 ? (
              <div className="errors" role="alert">
                <strong>Please fix these points:</strong>
                <ol>
                  {errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ol>
              </div>
            ) : null}

            {step === 1 ? (
              <div className="stepPane">
                <h2>Pick a date and time</h2>
                <p className="muted">
                  Booking with <strong>{doctor.name}</strong>, {doctor.speciality}, at {doctor.chamber}. Chamber hours:{" "}
                  {doctor.hours}.
                </p>
                <h3 className="stepTitle">Choose a date</h3>
                <div className="dateGrid">
                  {days.map((item) => {
                    const sits = doctor.availableDays.includes(item.weekdayIndex);
                    return (
                      <button
                        key={item.value}
                        className={
                          day.value === item.value ? "dateButton active" : sits ? "dateButton" : "dateButton closedDay"
                        }
                        onClick={() => {
                          setDay(item);
                          setSlot("");
                          setErrors([]);
                        }}
                        aria-label={item.label + (sits ? "" : ", doctor does not sit on this day")}
                      >
                        <span>{item.weekdayShort}</span>
                        <strong>{item.dayNumber}</strong>
                        <small>{item.monthLabel}</small>
                      </button>
                    );
                  })}
                </div>
                <ul className="calendarLegend" aria-label="Calendar guide">
                  <li>
                    <i aria-hidden="true" /> Open day
                  </li>
                  <li className="legendChosen">
                    <i aria-hidden="true" /> Your chosen day
                  </li>
                  <li className="legendBooked">
                    <i aria-hidden="true" /> Doctor does not sit
                  </li>
                </ul>
                <p className="chosenLine">
                  Selected date: {day.label}
                  {doctor.availableDays.includes(day.weekdayIndex)
                    ? ""
                    : ". This doctor does not sit on " + day.weekday + " in the sample schedule."}
                </p>
                <h3 className="stepTitle">Choose a time slot</h3>
                {doctor.availableDays.includes(day.weekdayIndex) ? (
                  <div className="slotGrid">
                    {doctor.slots.map((time, index) => {
                      const state = slotState(doctor, day, time, index, bookedKeys);
                      return (
                        <button
                          key={time}
                          disabled={state !== "open"}
                          className={slot === time ? "slotButton active" : "slotButton"}
                          onClick={() => setSlot(time)}
                        >
                          {time}
                          <small>{state === "open" ? "Open" : "Booked"}</small>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty small">
                    <h3>No chamber on this day</h3>
                    <p>Pick a highlighted date in the calendar, or choose another sample doctor for {day.weekday}.</p>
                  </div>
                )}
                <div className="summaryBox">
                  <span>Your selection so far</span>
                  <strong>
                    {doctor.name} on {day.label}
                    {slot ? " at " + slot : ", time not chosen yet"}
                  </strong>
                  <small>
                    Sample first visit fee {doctor.fee.toLocaleString()} taka. Follow up fee{" "}
                    {doctor.followUpFee.toLocaleString()} taka.
                  </small>
                </div>
                <button className="primary big" onClick={goToDetails}>
                  Continue to patient details
                </button>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="stepPane">
                <h2>Patient details</h2>
                <p className="muted">
                  For {doctor.name} on {day.label} at {slot}. Details stay in this browser and are never sent anywhere.
                </p>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    goToReview();
                  }}
                  noValidate
                >
                  <label>
                    Patient name
                    <input
                      value={form.patientName}
                      onChange={(event) => setForm({ ...form, patientName: event.target.value })}
                      placeholder="Example: Rahim Uddin"
                      autoComplete="name"
                      aria-describedby="patientNameHelp"
                    />
                    <small className="helperText" id="patientNameHelp">
                      Use the name the clinic should call out in the waiting area.
                    </small>
                  </label>
                  <div className="twoCol">
                    <label>
                      Phone number
                      <input
                        value={form.phone}
                        onChange={(event) => setForm({ ...form, phone: event.target.value })}
                        placeholder="Example: 01XXXXXXXXX"
                        inputMode="tel"
                        autoComplete="tel"
                        aria-describedby="phoneHelp"
                      />
                      <small className="helperText" id="phoneHelp">
                        Eleven digits starting with 01. It stays in this browser only.
                      </small>
                    </label>
                    <label>
                      Age in years
                      <input
                        value={form.age}
                        onChange={(event) => setForm({ ...form, age: event.target.value })}
                        placeholder="Example: 34"
                        inputMode="numeric"
                        aria-describedby="ageHelp"
                      />
                      <small className="helperText" id="ageHelp">
                        Age in full years helps the doctor prepare.
                      </small>
                    </label>
                  </div>
                  <label>
                    Visit type
                    <select
                      value={form.visitType}
                      onChange={(event) => setForm({ ...form, visitType: event.target.value })}
                    >
                      <option>First visit</option>
                      <option>Follow up visit</option>
                      <option>Report review</option>
                    </select>
                  </label>
                  <label>
                    Reason for visit
                    <textarea
                      rows={3}
                      value={form.reason}
                      onChange={(event) => setForm({ ...form, reason: event.target.value })}
                      placeholder="Example: Follow up visit for blood pressure review"
                      aria-describedby="reasonHelp"
                    />
                    <small className="helperText" id="reasonHelp">
                      A few plain words is enough. You can explain more at the chamber.
                    </small>
                  </label>
                  <div className="actions">
                    <button type="button" onClick={() => setStep(1)}>
                      Back to date and time
                    </button>
                    <button className="primary" type="submit">
                      Review booking
                    </button>
                  </div>
                </form>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="stepPane">
                <h2>Review and confirm</h2>
                <p className="muted">Check every detail once. You can go back and change anything before confirming.</p>
                <dl className="reviewList">
                  <div>
                    <dt>Doctor</dt>
                    <dd>
                      {doctor.name}, {doctor.speciality}
                    </dd>
                  </div>
                  <div>
                    <dt>Chamber</dt>
                    <dd>
                      {doctor.chamber}. {doctor.area}.
                    </dd>
                  </div>
                  <div>
                    <dt>Date and time</dt>
                    <dd>
                      {day.label} at {slot}
                    </dd>
                  </div>
                  <div>
                    <dt>Patient</dt>
                    <dd>
                      {form.patientName}, age {form.age}
                    </dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd>{form.phone}</dd>
                  </div>
                  <div>
                    <dt>Visit type</dt>
                    <dd>{form.visitType}</dd>
                  </div>
                  <div>
                    <dt>Reason</dt>
                    <dd>{form.reason}</dd>
                  </div>
                  <div>
                    <dt>Sample fee</dt>
                    <dd>
                      {feeForVisit(doctor, form.visitType).toLocaleString()} taka, payable at the chamber in a real
                      clinic
                    </dd>
                  </div>
                </dl>
                <div className="actions">
                  <button onClick={() => setStep(2)}>Back to patient details</button>
                  <button className="primary" onClick={confirmBooking}>
                    Confirm sample booking
                  </button>
                </div>
              </div>
            ) : null}

            {step === 4 && confirmed ? (
              <div className="confirmation stepPane">
                <span className="confirmMark" aria-hidden="true">
                  ✓
                </span>
                <h2>Sample booking confirmed</h2>
                <p className="muted">
                  Reference <strong>{confirmed.reference}</strong>. {confirmed.patientName} is booked with{" "}
                  {confirmed.doctorName} on {confirmed.dateLabel} at {confirmed.slot}.
                </p>
                <dl className="reviewList">
                  <div>
                    <dt>Chamber</dt>
                    <dd>{confirmed.chamber}</dd>
                  </div>
                  <div>
                    <dt>Visit type</dt>
                    <dd>{confirmed.visitType}</dd>
                  </div>
                  <div>
                    <dt>Sample fee</dt>
                    <dd>{confirmed.fee.toLocaleString()} taka</dd>
                  </div>
                  <div>
                    <dt>Before you go</dt>
                    <dd>Arrive ten minutes early and bring earlier reports. This is sample guidance only.</dd>
                  </div>
                </dl>
                <div className="actions">
                  <button className="primary" onClick={() => setView("mine")}>
                    View my bookings
                  </button>
                  <button onClick={startAgain}>Book another appointment</button>
                </div>
              </div>
            ) : null}
          </section>
        </main>
      )}

      <footer>
        <p>
          Built by Ibrahim Khalil Ullah as an honest portfolio project in December 2026. All doctors, chambers, fees,
          hours and bookings are sample data. No real medical appointment is created and no health advice is given.
        </p>
      </footer>
    </div>
  );
}
