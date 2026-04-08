import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Subject } from "@/types";

interface SyllabusState {
  subjects: Subject[];
  setSubjects: (subjects: Subject[]) => void;
}

const arr = (val: any): Subject[] => (Array.isArray(val) ? val : []);

export const useSyllabusStore = create<SyllabusState>()(
  persist(
    (set) => ({
      subjects: [],
      setSubjects: (subjects) => set({ subjects: arr(subjects) }),
    }),
    { name: "eduai-syllabus" }
  )
);
