import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { initials, sampleDoctors } from "../../../data";

// Doctor profiles change rarely, so every sample doctor page is generated
// once at build time from the sample data.
export function generateStaticParams() {
  return sampleDoctors.map((doctor) => ({ id: String(doctor.id) }));
}

function findDoctor(id: string) {
  return sampleDoctors.find((doctor) => String(doctor.id) === id);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const doctor = findDoctor(id);
  if (!doctor) return { title: "Doctor not found | Clinic Appointment Booking" };
  return {
    title: doctor.name + " | Clinic Appointment Booking",
    description:
      "Sample profile for " +
      doctor.name +
      ", " +
      doctor.speciality +
      ", at " +
      doctor.chamber +
      ". Fees, chamber hours and focus areas for this sample doctor.",
  };
}

export default async function DoctorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doctor = findDoctor(id);
  if (!doctor) notFound();

  return (
    <div className="page">
      <article className="doctorProfilePage">
        <p className="eyebrow">Sample doctor profile</p>
        <div className="doctorTop">
          <span className="avatar" aria-hidden="true">
            {initials(doctor.name)}
          </span>
          <span className="sampleTag">Sample doctor</span>
        </div>
        <h1>{doctor.name}</h1>
        <p className="speciality">{doctor.speciality}</p>
        <p className="about">{doctor.about}</p>
        <div className="focusTags">
          {doctor.focus.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <dl>
          <div>
            <dt>Chamber</dt>
            <dd>{doctor.chamber}</dd>
          </div>
          <div>
            <dt>Area</dt>
            <dd>{doctor.area}</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>{doctor.hours}</dd>
          </div>
          <div>
            <dt>Experience</dt>
            <dd>{doctor.experienceYears} years, sample profile</dd>
          </div>
          <div>
            <dt>Visit fee</dt>
            <dd>{doctor.fee.toLocaleString()} taka for a first visit</dd>
          </div>
          <div>
            <dt>Follow up fee</dt>
            <dd>{doctor.followUpFee.toLocaleString()} taka</dd>
          </div>
          <div>
            <dt>Languages</dt>
            <dd>{doctor.languages}</dd>
          </div>
          <div>
            <dt>Visit length</dt>
            <dd>{doctor.visitLength}</dd>
          </div>
        </dl>
        <p className="sampleNote">
          Small honesty note: this doctor, chamber, fee and schedule are sample data built for this portfolio project in
          December 2026. No real appointment is created.
        </p>
        <p>
          <Link className="doctorBackLink" href="/">
            Back to booking home
          </Link>
        </p>
      </article>
    </div>
  );
}
