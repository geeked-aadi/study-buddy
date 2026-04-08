import { Note } from "@/types";

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const MOCK_NOTES: Note[] = [
  {
    id: "note-1",
    title: "Linear Equations",
    subjectId: "s1",
    chapterId: "c1",
    content: "# Linear Equations\n\nA linear equation is an equation of the form **ax + b = 0**, where a ≠ 0.\n\n## Key Concepts\n- **Slope-intercept form**: y = mx + b\n- **Standard form**: Ax + By = C\n- **Point-slope form**: y - y₁ = m(x - x₁)\n\n## Solving Steps\n1. Isolate the variable term\n2. Divide by the coefficient\n3. Verify by substitution\n\n> Example: Solve 2x + 3 = 7 → x = 2",
    bookmarked: true,
    highlights: [{ id: "h1", text: "ax + b = 0", color: "yellow" }],
    tags: ["algebra", "equations"],
  },
  {
    id: "note-2",
    title: "Quadratic Formulas",
    subjectId: "s1",
    chapterId: "c1",
    content: "# Quadratic Equations\n\nGeneral form: **ax² + bx + c = 0**\n\n## Quadratic Formula\nx = (-b ± √(b² - 4ac)) / 2a\n\n## Discriminant\n- D = b² - 4ac\n- D > 0: Two real roots\n- D = 0: One repeated root\n- D < 0: No real roots (complex)\n\n## Methods of Solving\n1. Factoring\n2. Completing the square\n3. Quadratic formula\n4. Graphical method",
    bookmarked: false,
    highlights: [],
    tags: ["algebra", "quadratic"],
  },
  {
    id: "note-3",
    title: "Newton's Laws of Motion",
    subjectId: "s2",
    chapterId: "c3",
    content: "# Newton's Laws of Motion\n\n## First Law (Inertia)\nAn object at rest stays at rest, and an object in motion stays in motion unless acted upon by an external force.\n\n## Second Law\n**F = ma** — Force equals mass times acceleration.\n\n## Third Law\nFor every action, there is an equal and opposite reaction.\n\n## Applications\n- Free body diagrams\n- Friction problems\n- Inclined plane problems\n- Pulley systems",
    bookmarked: true,
    highlights: [{ id: "h2", text: "F = ma", color: "green" }],
    tags: ["mechanics", "forces"],
  },
  {
    id: "note-4",
    title: "Hydrocarbons",
    subjectId: "s3",
    chapterId: "c5",
    content: "# Hydrocarbons\n\nCompounds containing only carbon and hydrogen.\n\n## Classification\n- **Alkanes** (CₙH₂ₙ₊₂): Single bonds, saturated\n- **Alkenes** (CₙH₂ₙ): Double bonds, unsaturated\n- **Alkynes** (CₙH₂ₙ₋₂): Triple bonds, unsaturated\n\n## IUPAC Naming\n1. Find the longest chain\n2. Number from the end nearest to the branch\n3. Name substituents\n4. Combine with parent chain name",
    bookmarked: false,
    highlights: [],
    tags: ["organic", "hydrocarbons"],
  },
  {
    id: "note-5",
    title: "Limits and Continuity",
    subjectId: "s1",
    chapterId: "c2",
    content: "# Limits\n\n## Definition\nlim(x→a) f(x) = L means f(x) approaches L as x approaches a.\n\n## Properties\n- Sum rule: lim(f+g) = lim f + lim g\n- Product rule: lim(fg) = lim f · lim g\n- Quotient rule: lim(f/g) = lim f / lim g (if lim g ≠ 0)\n\n## L'Hôpital's Rule\nIf lim f/g is 0/0 or ∞/∞, then lim f/g = lim f'/g'\n\n## Continuity\nf is continuous at a if lim(x→a) f(x) = f(a)",
    bookmarked: false,
    highlights: [],
    tags: ["calculus", "limits"],
  },
  {
    id: "note-6",
    title: "Thermodynamics Laws",
    subjectId: "s2",
    chapterId: "c4",
    content: "# Laws of Thermodynamics\n\n## Zeroth Law\nIf A is in equilibrium with B, and B with C, then A is in equilibrium with C.\n\n## First Law\nEnergy cannot be created or destroyed: ΔU = Q - W\n\n## Second Law\nEntropy of an isolated system always increases.\n\n## Third Law\nAs temperature approaches absolute zero, entropy approaches a minimum.",
    bookmarked: false,
    highlights: [],
    tags: ["thermodynamics", "energy"],
  },
];

let notesStore = [...MOCK_NOTES];

export async function fetchNotes(params?: { subjectId?: string; chapterId?: string }): Promise<Note[]> {
  await delay();
  let result = [...notesStore];
  if (params?.subjectId) result = result.filter((n) => n.subjectId === params.subjectId);
  if (params?.chapterId) result = result.filter((n) => n.chapterId === params.chapterId);
  return result;
}

export async function getNote(id: string): Promise<Note | undefined> {
  await delay(400);
  return notesStore.find((n) => n.id === id);
}

export async function createNote(note: Omit<Note, "id">): Promise<Note> {
  await delay();
  const newNote = { ...note, id: "note-" + Date.now() };
  notesStore.push(newNote);
  return newNote;
}

export async function updateNote(id: string, updates: Partial<Note>): Promise<Note> {
  await delay(400);
  const idx = notesStore.findIndex((n) => n.id === id);
  if (idx === -1) throw new Error("Note not found");
  notesStore[idx] = { ...notesStore[idx], ...updates };
  return notesStore[idx];
}

export async function deleteNote(id: string): Promise<void> {
  await delay(400);
  notesStore = notesStore.filter((n) => n.id !== id);
}
