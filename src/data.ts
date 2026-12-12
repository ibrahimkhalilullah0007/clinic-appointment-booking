export type Doctor = {
  id: number;
  name: string;
  speciality: string;
  chamber: string;
  area: string;
  hours: string;
  fee: number;
  followUpFee: number;
  experienceYears: number;
  languages: string;
  focus: string[];
  about: string;
  availableDays: number[];
  slots: string[];
  visitLength: string;
};

export type Booking = {
  id: number;
  doctorId: number;
  doctorName: string;
  speciality: string;
  chamber: string;
  dateLabel: string;
  dateValue: string;
  slot: string;
  patientName: string;
  phone: string;
  age: string;
  visitType: string;
  reason: string;
  fee: number;
  reference: string;
  status: "Confirmed" | "Cancelled";
};

export const sampleDoctors: Doctor[] = [
  {
    id: 1,
    name: "Dr. Nadia Islam",
    speciality: "General Medicine",
    chamber: "Sample City Clinic, Room 201",
    area: "Sample Central Area",
    hours: "Saturday to Thursday, 10:00 AM to 2:00 PM",
    fee: 800,
    followUpFee: 500,
    experienceYears: 12,
    languages: "Bangla and English",
    focus: ["General health checks", "Fever and infection", "Blood pressure review", "Diabetes follow up"],
    about: "Sample doctor profile for everyday care, clear explanations and careful follow up planning.",
    availableDays: [0, 1, 2, 3, 4, 6],
    slots: ["10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:30 PM", "1:00 PM", "1:30 PM"],
    visitLength: "About 15 minutes",
  },
  {
    id: 2,
    name: "Dr. Tanvir Ahmed",
    speciality: "Cardiology",
    chamber: "Sample Heart Care Centre, Room 305",
    area: "Sample Medical District",
    hours: "Sunday, Tuesday and Thursday, 4:00 PM to 8:00 PM",
    fee: 1500,
    followUpFee: 1000,
    experienceYears: 15,
    languages: "Bangla and English",
    focus: ["Heart health review", "Chest discomfort", "Blood pressure care", "ECG report discussion"],
    about: "Sample doctor profile for heart health review with time to discuss reports and next steps.",
    availableDays: [0, 2, 4],
    slots: ["4:00 PM", "4:40 PM", "5:20 PM", "6:00 PM", "6:40 PM", "7:20 PM"],
    visitLength: "About 25 minutes",
  },
  {
    id: 3,
    name: "Dr. Sharmin Akter",
    speciality: "Dermatology",
    chamber: "Sample Skin Clinic, Room 112",
    area: "Sample North Area",
    hours: "Saturday, Monday and Wednesday, 3:00 PM to 7:00 PM",
    fee: 1200,
    followUpFee: 800,
    experienceYears: 9,
    languages: "Bangla and English",
    focus: ["Skin concerns", "Hair fall", "Nail problems", "Allergy review"],
    about: "Sample doctor profile for skin, hair and nail care with a simple treatment plan you can follow.",
    availableDays: [1, 3, 6],
    slots: ["3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:30 PM", "6:00 PM", "6:30 PM"],
    visitLength: "About 20 minutes",
  },
  {
    id: 4,
    name: "Dr. Sajjad Hossain",
    speciality: "Orthopedics",
    chamber: "Sample City Clinic, Room 410",
    area: "Sample Central Area",
    hours: "Sunday to Thursday, 5:00 PM to 9:00 PM",
    fee: 1300,
    followUpFee: 900,
    experienceYears: 14,
    languages: "Bangla and English",
    focus: ["Joint pain", "Back pain", "Sports injury", "Mobility advice"],
    about: "Sample doctor profile for bone, joint and movement concerns with practical recovery guidance.",
    availableDays: [0, 1, 2, 3, 4],
    slots: ["5:00 PM", "5:40 PM", "6:20 PM", "7:00 PM", "7:40 PM", "8:20 PM"],
    visitLength: "About 20 minutes",
  },
  {
    id: 5,
    name: "Dr. Farhana Chowdhury",
    speciality: "Gynecology",
    chamber: "Sample Women Health Centre, Room 208",
    area: "Sample Lake Area",
    hours: "Saturday to Wednesday, 11:00 AM to 3:00 PM",
    fee: 1400,
    followUpFee: 900,
    experienceYears: 11,
    languages: "Bangla and English",
    focus: ["Women health review", "Pregnancy care visits", "Routine screening", "Family planning advice"],
    about: "Sample doctor profile for respectful women health care and clear guidance at every visit.",
    availableDays: [0, 1, 2, 3, 6],
    slots: ["11:00 AM", "11:40 AM", "12:20 PM", "1:00 PM", "1:40 PM", "2:20 PM"],
    visitLength: "About 25 minutes",
  },
  {
    id: 6,
    name: "Dr. Ariful Karim",
    speciality: "Pediatrics",
    chamber: "Sample Child Care Clinic, Room 104",
    area: "Sample Family Area",
    hours: "Saturday to Thursday, 9:00 AM to 1:00 PM",
    fee: 900,
    followUpFee: 600,
    experienceYears: 10,
    languages: "Bangla and English",
    focus: ["Child health checks", "Growth review", "Vaccination guidance", "Common illness care"],
    about: "Sample doctor profile for gentle child care and clear advice for parents and guardians.",
    availableDays: [0, 1, 2, 3, 4, 6],
    slots: ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:30 AM", "12:00 PM", "12:30 PM"],
    visitLength: "About 15 minutes",
  },
  {
    id: 7,
    name: "Dr. Mahmudul Hasan",
    speciality: "ENT",
    chamber: "Sample Ear Nose Throat Centre, Room 301",
    area: "Sample Medical District",
    hours: "Monday, Wednesday and Friday, 5:00 PM to 9:00 PM",
    fee: 1100,
    followUpFee: 700,
    experienceYears: 13,
    languages: "Bangla and English",
    focus: ["Ear pain", "Sinus problems", "Throat concerns", "Hearing review"],
    about: "Sample doctor profile for ear, nose and throat care with careful examination and explanation.",
    availableDays: [1, 3, 5],
    slots: ["5:00 PM", "5:35 PM", "6:10 PM", "6:45 PM", "7:20 PM", "8:00 PM"],
    visitLength: "About 20 minutes",
  },
  {
    id: 8,
    name: "Dr. Ruma Sarker",
    speciality: "Dental Care",
    chamber: "Sample Dental Studio, Room 118",
    area: "Sample North Area",
    hours: "Saturday, Tuesday and Thursday, 12:00 PM to 6:00 PM",
    fee: 1000,
    followUpFee: 600,
    experienceYears: 8,
    languages: "Bangla and English",
    focus: ["Tooth pain", "Cleaning review", "Gum health", "Filling advice"],
    about: "Sample doctor profile for calm dental care, honest options and clear cost discussion.",
    availableDays: [2, 4, 6],
    slots: ["12:00 PM", "12:45 PM", "1:30 PM", "3:00 PM", "3:45 PM", "4:30 PM", "5:15 PM"],
    visitLength: "About 30 minutes",
  },
  {
    id: 9,
    name: "Dr. Kamrul Islam",
    speciality: "Eye Care",
    chamber: "Sample Eye Centre, Room 220",
    area: "Sample Lake Area",
    hours: "Sunday, Wednesday and Friday, 10:00 AM to 4:00 PM",
    fee: 1200,
    followUpFee: 800,
    experienceYears: 16,
    languages: "Bangla and English",
    focus: ["Vision checks", "Eye strain", "Red eye review", "Glasses guidance"],
    about: "Sample doctor profile for eye health review and practical guidance for daily screen work.",
    availableDays: [0, 3, 5],
    slots: ["10:00 AM", "10:40 AM", "11:20 AM", "12:00 PM", "2:00 PM", "2:40 PM", "3:20 PM"],
    visitLength: "About 20 minutes",
  },
];

export type DayOption = {
  value: string;
  weekday: string;
  weekdayShort: string;
  dayNumber: number;
  label: string;
  shortLabel: string;
  monthLabel: string;
  weekdayIndex: number;
};

export function nextDays(count: number): DayOption[] {
  const days: DayOption[] = [];
  const today = new Date();
  for (let offset = 0; offset < count; offset += 1) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    days.push({
      value: date.getFullYear() + "/" + (date.getMonth() + 1) + "/" + date.getDate(),
      weekday: date.toLocaleDateString("en-GB", { weekday: "long" }),
      weekdayShort: date.toLocaleDateString("en-GB", { weekday: "short" }),
      dayNumber: date.getDate(),
      label: date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      shortLabel: date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      monthLabel: date.toLocaleDateString("en-GB", { month: "short" }),
      weekdayIndex: date.getDay(),
    });
  }
  return days;
}

export function initials(name: string): string {
  return name
    .replace("Dr. ", "")
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function slotState(
  doctor: Doctor,
  day: DayOption,
  slot: string,
  slotIndex: number,
  booked: Set<string>,
): "open" | "taken" | "closed" {
  if (!doctor.availableDays.includes(day.weekdayIndex)) return "closed";
  if (booked.has(doctor.id + "|" + day.value + "|" + slot)) return "taken";
  const seed = doctor.id * 17 + day.dayNumber * 7 + slotIndex * 11 + day.weekdayIndex * 5;
  return seed % 7 === 0 || seed % 11 === 0 ? "taken" : "open";
}
