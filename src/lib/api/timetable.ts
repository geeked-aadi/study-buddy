import { TimetableSlot, WeeklyGrid } from "@/types";

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const MOCK_SLOTS: TimetableSlot[] = [
  { id: "slot-1", day: "Monday", time: "09:00 - 10:00", subject: "Mathematics", room: "101" },
  { id: "slot-2", day: "Monday", time: "10:00 - 11:00", subject: "Physics", room: "202" },
  { id: "slot-3", day: "Monday", time: "11:30 - 12:30", subject: "Chemistry", room: "303" },
  { id: "slot-4", day: "Tuesday", time: "09:00 - 10:00", subject: "Biology", room: "104" },
  { id: "slot-5", day: "Tuesday", time: "10:00 - 11:00", subject: "English", room: "105" },
  { id: "slot-6", day: "Wednesday", time: "09:00 - 10:00", subject: "Mathematics", room: "101" },
  { id: "slot-7", day: "Wednesday", time: "11:30 - 12:30", subject: "Physics", room: "202" },
  { id: "slot-8", day: "Thursday", time: "09:00 - 10:00", subject: "Chemistry", room: "303" },
  { id: "slot-9", day: "Thursday", time: "10:00 - 11:00", subject: "Biology", room: "104" },
  { id: "slot-10", day: "Friday", time: "09:00 - 10:00", subject: "English", room: "105" },
  { id: "slot-11", day: "Friday", time: "10:00 - 11:00", subject: "Mathematics", room: "101" },
  { id: "slot-12", day: "Saturday", time: "09:00 - 10:00", subject: "Physics", room: "202" },
];

export async function parseImage(_file: File): Promise<TimetableSlot[]> {
  await delay(800);
  return MOCK_SLOTS;
}

export async function get(_userId: string): Promise<WeeklyGrid> {
  await delay();
  const saved = localStorage.getItem("eduai-timetable");
  if (saved) return JSON.parse(saved);
  return MOCK_SLOTS;
}

export async function save(_userId: string, grid: WeeklyGrid): Promise<void> {
  await delay(400);
  localStorage.setItem("eduai-timetable", JSON.stringify(grid));
}
