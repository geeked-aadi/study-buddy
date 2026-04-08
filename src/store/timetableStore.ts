import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TimetableSlot } from "@/types";

interface TimetableState {
  slots: TimetableSlot[];
  setSlots: (slots: TimetableSlot[]) => void;
  addSlot: (slot: TimetableSlot) => void;
  editSlot: (id: string, updates: Partial<TimetableSlot>) => void;
  removeSlot: (id: string) => void;
}

const arr = (val: any): TimetableSlot[] => (Array.isArray(val) ? val : []);

export const useTimetableStore = create<TimetableState>()(
  persist(
    (set) => ({
      slots: [],
      setSlots: (slots) => set({ slots: arr(slots) }),
      addSlot: (slot) => set((s) => ({ slots: [...arr(s.slots), slot] })),
      editSlot: (id, updates) =>
        set((s) => ({
          slots: arr(s.slots).map((sl) => (sl.id === id ? { ...sl, ...updates } : sl)),
        })),
      removeSlot: (id) => set((s) => ({ slots: arr(s.slots).filter((sl) => sl.id !== id) })),
    }),
    { name: "eduai-timetable" }
  )
);
