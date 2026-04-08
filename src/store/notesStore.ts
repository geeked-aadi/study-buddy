import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Note } from "@/types";

interface NotesState {
  notes: Note[];
  setNotes: (notes: Note[]) => void;
  addNote: (note: Note) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  removeNote: (id: string) => void;
  toggleBookmark: (id: string) => void;
}

const arr = (val: any): Note[] => (Array.isArray(val) ? val : []);

export const useNotesStore = create<NotesState>()(
  persist(
    (set) => ({
      notes: [],
      setNotes: (notes) => set({ notes: arr(notes) }),
      addNote: (note) => set((s) => ({ notes: [...arr(s.notes), note] })),
      updateNote: (id, updates) =>
        set((s) => ({
          notes: arr(s.notes).map((n) => (n.id === id ? { ...n, ...updates } : n)),
        })),
      removeNote: (id) => set((s) => ({ notes: arr(s.notes).filter((n) => n.id !== id) })),
      toggleBookmark: (id) =>
        set((s) => ({
          notes: arr(s.notes).map((n) =>
            n.id === id ? { ...n, bookmarked: !n.bookmarked } : n
          ),
        })),
    }),
    { name: "eduai-notes" }
  )
);
