import { useEffect, useMemo, useState } from "react";

type Doctor = {
  id: number;
  name: string;
  specialty: string;
  chamber: string;
  hours: string;
  fee: number;
  experienceYears: number;
  languages: string;
  about: string;
  slots: string[];
};

type Booking = {
  id: number;
  doctorId: number;
  doctorName: string;
  specialty: string;
  dateLabel: string;
  dateValue: string;
  slot: string;
  patientName: string;
  phone: string;
  reason: string;
  reference: string;
};

const sampleDoctors: Doctor[] = [
  {
    id: 1,
    name: "Dr. Nadia Islam",
    specialty: "General Medicine",
    chamber: "Sample City Clinic, Room 201",
    hours: "Saturday to Thursday, 10:00 AM to 2:00 PM",
    fee: 800,
    experienceYears: 12,
    languages: "Bangla and English",
    about: "Sample doctor profile for general health checks, fever, blood pressure review, and everyday care guidance.",
    slots: ["10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:30 PM", "1:30 PM"],
  },
  {
    id: 2,
    name: "Dr. Tanvir Ahmed",
    specialty: "Cardiology",
    chamber: "Sample Heart Care Centre, Room 305",
    hours: "Sunday, Tuesday and Thursday, 4:00 PM to 8:00 PM",
    fee: 1500,
    experienceYears: 15,
    languages: "Bangla and English",
    about: "Sample doctor profile for heart health review, chest discomfort assessment, and blood pressure care.",
    slots: ["4:00 PM", "4:40 PM", "5:20 PM", "6:00 PM", "6:40 PM", "7:20 PM"],
  },
  {
    id: 3,
    name: "Dr. Sharmin Akter",
    specialty: "Dermatology",
    chamber: "Sample Skin Clinic, Room 112",
    hours: "Saturday, Monday and Wednesday, 3:00 PM to 7:00 PM",
    fee: 1200,
    experienceYears: 9,
    languages: "Bangla and English",
    about: "Sample doctor profile for skin, hair and nail concerns, allergy review, and treatment planning.",
    slots: ["3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:30 PM", "6:30 PM"],
  },
  {
    id: 4,
    name: "Dr. Sajjad Hossain",
    specialty: "Orthopedics",
    chamber: "Sample City Clinic, Room 410",
    hours: "Sunday to Thursday, 5:00 PM to 9:00 PM",
    fee: 1300,
    experienceYears: 14,
    languages: "Bangla and English",
    about: "Sample doctor profile for joint pain, back pain, sports injury review, and mobility advice.",
    slots: ["5:00 PM", "5:40 PM", "6:20 PM", "7:00 PM", "7:40 PM", "8:20 PM"],
  },
  {
    id: 5,
    name: "Dr. Farhana Chowdhury",
    specialty: "Gynecology",
    chamber: "Sample Women Health Centre, Room 208",
    hours: "Saturday to Wednesday, 11:00 AM to 3:00 PM",
    fee: 1400,
    experienceYears: 11,
    languages: "Bangla and English",
    about: "Sample doctor profile for women health review, pregnancy care visits, and routine screening advice.",
    slots: ["11:00 AM", "11:40 AM", "12:20 PM", "1:00 PM", "1:40 PM", "2:20 PM"],
  },
  {
    id: 6,
    name: "Dr. Ariful Karim",
    specialty: "Pediatrics",
    chamber: "Sample Child Care Clinic, Room 104",
    hours: "Saturday to Thursday, 9:00 AM to 1:00 PM",
    fee: 900,
    experienceYears: 10,
    languages: "Bangla and English",
    about: "Sample doctor profile for child health checks, growth review, vaccination guidance, and common illness care.",
    slots: ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:30 AM", "12:30 PM"],
  },
];

const storageKey = "clinicAppointmentBookingV1";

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

function nextDays(count: number) {
  const days: { value: string; weekday: string; label: string; shortLabel: string }[] = [];
  const today = new Date();
  for (let offset = 1; offset <= count; offset += 1) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const value = date.getFullYear() + "/" + (date.getMonth() + 1) + "/" + date.getDate();
    const weekday = date.toLocaleDateString("en-GB", { weekday: "long" });
    const label = date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const shortLabel = date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    days.push({ value, weekday, label, shortLabel });
  }
  return days;
}

function initials(name: string): string {
  return name.replace("Dr. ", "").split(" ").map((part) => part.charAt(0)).join("").slice(0, 2).toUpperCase();
}

export default function App() {
  const days = useMemo(() => nextDays(7), []);
  const [bookings, setBookings] = useState<Booking[]>(loadBookings);
  const [query, setQuery] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("All specialties");
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor>(sampleDoctors[0]);
  const [selectedDate, setSelectedDate] = useState(days[0]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [form, setForm] = useState({ patientName: "", phone: "", reason: "" });
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<"book" | "mine">("book");

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(bookings));
  }, [bookings]);

  const specialties = useMemo(
    () => ["All specialties", ...Array.from(new Set(sampleDoctors.map((doctor) => doctor.specialty)))],
    []
  );

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sampleDoctors.filter((doctor) => {
      const matchesSpecialty = specialtyFilter === "All specialties" || doctor.specialty === specialtyFilter;
      const matchesQuery =
        q.length === 0 ||
        doctor.name.toLowerCase().includes(q) ||
        doctor.specialty.toLowerCase().includes(q) ||
        doctor.chamber.toLowerCase().includes(q);
      return matchesSpecialty && matchesQuery;
    });
  }, [query, specialtyFilter]);

  const bookedSlotKeys = useMemo(
    () => new Set(bookings.map((booking) => booking.doctorId + "|" + booking.dateValue + "|" + booking.slot)),
    [bookings]
  );

  function chooseDoctor(doctor: Doctor) {
    setSelectedDoctor(doctor);
    setSelectedSlot("");
    setErrors([]);
    setView("book");
  }

  function submitBooking(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: string[] = [];
    const digits = form.phone.replace(/\D/g, "");
    if (!selectedSlot) nextErrors.push("Choose a time slot for your visit.");
    if (form.patientName.trim().length < 3) nextErrors.push("Enter the patient name with at least three characters.");
    if (digits.length < 11) nextErrors.push("Enter a valid phone number with at least eleven digits.");
    if (form.reason.trim().length < 8) nextErrors.push("Write the reason for the visit in at least eight characters.");
    const slotKey = selectedDoctor.id + "|" + selectedDate.value + "|" + selectedSlot;
    if (selectedSlot && bookedSlotKeys.has(slotKey)) nextErrors.push("That slot is already booked in your saved list. Please choose another time.");
    setErrors(nextErrors);
    if (nextErrors.length > 0) return;

    const booking: Booking = {
      id: Date.now(),
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      dateLabel: selectedDate.label,
      dateValue: selectedDate.value,
      slot: selectedSlot,
      patientName: form.patientName.trim(),
      phone: form.phone.trim(),
      reason: form.reason.trim(),
      reference: "SAMPLE" + String(Date.now()).slice(-6),
    };
    setBookings((current) => [booking, ...current]);
    setForm({ patientName: "", phone: "", reason: "" });
    setSelectedSlot("");
    setNotice("Appointment saved. Your sample reference is " + booking.reference + ". Find it any time under My bookings.");
    setView("mine");
  }

  function cancelBooking(id: number) {
    setBookings((current) => current.filter((booking) => booking.id !== id));
    setNotice("Booking cancelled and removed from your saved list.");
  }

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Portfolio project by Ibrahim Khalil Ullah</p>
          <h1>Clinic Appointment Booking</h1>
          <p className="lede">
            Find a sample doctor, pick a date and time that suits you, and keep your bookings in one calm place.
            Every doctor and chamber on this page is sample data created for demonstration.
          </p>
          <div className="heroActions">
            <span className="pill">Sample doctors only</span>
            <span className="pill light">No real appointment is created</span>
          </div>
        </div>
        <div className="heroCard">
          <span>Your saved bookings</span>
          <strong>{bookings.length}</strong>
          <p>{bookings.length === 1 ? "One appointment is saved in this browser." : bookings.length + " appointments are saved in this browser."}</p>
          <button className="primary" onClick={() => setView("mine")}>View my bookings</button>
        </div>
      </header>

      <section className="stats">
        <article className="statCard"><span>Sample doctors</span><strong>{sampleDoctors.length}</strong><small>Across {specialties.length - 1} specialties</small></article>
        <article className="statCard"><span>Days you can pick</span><strong>7</strong><small>Starting from tomorrow</small></article>
        <article className="statCard"><span>Visit fee range</span><strong>800 to 1500</strong><small>Taka, sample fees only</small></article>
        <article className="statCard"><span>Saved bookings</span><strong>{bookings.length}</strong><small>Stored with localStorage</small></article>
      </section>

      {notice ? <p className="notice" role="status">{notice}</p> : null}

      <nav className="tabs" aria-label="Booking views">
        <button className={view === "book" ? "tab active" : "tab"} onClick={() => setView("book")}>Book an appointment</button>
        <button className={view === "mine" ? "tab active" : "tab"} onClick={() => setView("mine")}>My bookings ({bookings.length})</button>
      </nav>

      {view === "mine" ? (
        <section className="panel">
          <h2>My bookings</h2>
          <p className="muted">These bookings live only in this browser. Cancel any booking you no longer need and the slot becomes free again.</p>
          {bookings.length === 0 ? (
            <div className="empty">
              <h3>No bookings yet</h3>
              <p>When you book a sample appointment, it will appear here with the doctor, date, time, and reference.</p>
              <button className="primary" onClick={() => setView("book")}>Book your first appointment</button>
            </div>
          ) : (
            <div className="bookingGrid">
              {bookings.map((booking) => (
                <article key={booking.id} className="bookingCard">
                  <div className="cardTop">
                    <span className="reference">Reference {booking.reference}</span>
                    <span className="sampleTag">Sample booking</span>
                  </div>
                  <h3>{booking.doctorName}</h3>
                  <p className="specialty">{booking.specialty}</p>
                  <dl>
                    <div><dt>Date</dt><dd>{booking.dateLabel}</dd></div>
                    <div><dt>Time</dt><dd>{booking.slot}</dd></div>
                    <div><dt>Patient</dt><dd>{booking.patientName}</dd></div>
                    <div><dt>Phone</dt><dd>{booking.phone}</dd></div>
                  </dl>
                  <p className="reason"><strong>Reason:</strong> {booking.reason}</p>
                  <button className="danger" onClick={() => cancelBooking(booking.id)}>Cancel this booking</button>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <main className="layout">
          <section className="panel doctorPanel">
            <div className="panelHead">
              <div>
                <h2>Choose a sample doctor</h2>
                <p>Search by name, specialty, or chamber. Every profile below is clearly marked as sample.</p>
              </div>
              <div className="controls">
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search doctors" aria-label="Search doctors" />
                <select value={specialtyFilter} onChange={(e) => setSpecialtyFilter(e.target.value)} aria-label="Filter by specialty">
                  {specialties.map((specialty) => <option key={specialty}>{specialty}</option>)}
                </select>
              </div>
            </div>

            {filteredDoctors.length === 0 ? (
              <div className="empty">
                <h3>No sample doctors match your search</h3>
                <p>Try a shorter search word or choose all specialties to see the full sample list again.</p>
                <button onClick={() => { setQuery(""); setSpecialtyFilter("All specialties"); }}>Clear search and filter</button>
              </div>
            ) : (
              <div className="doctorGrid">
                {filteredDoctors.map((doctor) => (
                  <article key={doctor.id} className={selectedDoctor.id === doctor.id ? "doctorCard selected" : "doctorCard"}>
                    <div className="doctorTop">
                      <span className="avatar" aria-hidden="true">{initials(doctor.name)}</span>
                      <span className="sampleTag">Sample doctor</span>
                    </div>
                    <h3>{doctor.name}</h3>
                    <p className="specialty">{doctor.specialty}</p>
                    <p className="about">{doctor.about}</p>
                    <dl>
                      <div><dt>Chamber</dt><dd>{doctor.chamber}</dd></div>
                      <div><dt>Chamber hours</dt><dd>{doctor.hours}</dd></div>
                      <div><dt>Experience</dt><dd>{doctor.experienceYears} years, sample profile</dd></div>
                      <div><dt>Languages</dt><dd>{doctor.languages}</dd></div>
                      <div><dt>Visit fee</dt><dd>{doctor.fee.toLocaleString()} taka</dd></div>
                    </dl>
                    <button className={selectedDoctor.id === doctor.id ? "primary" : ""} onClick={() => chooseDoctor(doctor)}>
                      {selectedDoctor.id === doctor.id ? "Selected for booking" : "Book with this doctor"}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="panel bookingPanel">
            <h2>Pick a date and time</h2>
            <p className="muted">
              You are booking with <strong>{selectedDoctor.name}</strong>, {selectedDoctor.specialty}, at {selectedDoctor.chamber}.
              Chamber hours: {selectedDoctor.hours}.
            </p>

            <h3 className="stepTitle">Step 1: Choose a date</h3>
            <div className="dateGrid">
              {days.map((day) => (
                <button
                  key={day.value}
                  className={selectedDate.value === day.value ? "dateButton active" : "dateButton"}
                  onClick={() => { setSelectedDate(day); setSelectedSlot(""); }}
                >
                  <span>{day.weekday.slice(0, 3)}</span>
                  <strong>{day.shortLabel}</strong>
                </button>
              ))}
            </div>
            <p className="chosenLine">Selected date: {selectedDate.label}</p>

            <h3 className="stepTitle">Step 2: Choose a time slot</h3>
            <div className="slotGrid">
              {selectedDoctor.slots.map((slot) => {
                const taken = bookedSlotKeys.has(selectedDoctor.id + "|" + selectedDate.value + "|" + slot);
                return (
                  <button
                    key={slot}
                    disabled={taken}
                    className={selectedSlot === slot ? "slotButton active" : "slotButton"}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot}
                    {taken ? <small>Booked</small> : null}
                  </button>
                );
              })}
            </div>

            <h3 className="stepTitle">Step 3: Your details</h3>
            <form onSubmit={submitBooking} noValidate>
              <label>Patient name<input value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} placeholder="Example: Rahim Uddin" /></label>
              <label>Phone number<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Example: 01XXXXXXXXX" inputMode="tel" /></label>
              <label>Reason for visit<textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Example: Follow up visit for blood pressure review" rows={3} /></label>
              {errors.length > 0 ? (
                <div className="errors" role="alert">
                  <strong>Please fix these points:</strong>
                  <ol>{errors.map((error) => <li key={error}>{error}</li>)}</ol>
                </div>
              ) : null}
              <div className="summaryBox">
                <span>Booking summary</span>
                <strong>{selectedDoctor.name} on {selectedDate.label}{selectedSlot ? " at " + selectedSlot : ", time not chosen yet"}</strong>
                <small>Sample visit fee {selectedDoctor.fee.toLocaleString()} taka. This demo saves the booking in your browser only.</small>
              </div>
              <button className="primary big" type="submit">Confirm sample booking</button>
            </form>
          </section>
        </main>
      )}

      <footer>
        <p>Built by Ibrahim Khalil Ullah as an honest portfolio project. All doctors, chambers, fees, hours, and bookings are sample data. No real medical appointment is created and no health advice is given.</p>
      </footer>
    </div>
  );
}
