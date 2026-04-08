import { SyllabusParseResult } from "@/types";

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const MOCK_SYLLABUS: SyllabusParseResult = {
  parsed: true,
  subjects: [
    {
      id: "s1",
      title: "Mathematics",
      chapters: [
        {
          id: "c1",
          title: "Algebra",
          topics: [
            { id: "t1", title: "Linear Equations", textSnippet: "Solve ax + b = 0 for x" },
            { id: "t2", title: "Quadratic Equations", textSnippet: "Standard form ax² + bx + c = 0" },
            { id: "t3", title: "Polynomials", textSnippet: "Degree, roots and factoring" },
          ],
        },
        {
          id: "c2",
          title: "Calculus",
          topics: [
            { id: "t4", title: "Limits", textSnippet: "lim x→a f(x)" },
            { id: "t5", title: "Derivatives", textSnippet: "Rate of change, f'(x)" },
            { id: "t6", title: "Integration", textSnippet: "∫ f(x) dx — area under the curve" },
          ],
        },
      ],
    },
    {
      id: "s2",
      title: "Physics",
      chapters: [
        {
          id: "c3",
          title: "Mechanics",
          topics: [
            { id: "t7", title: "Newton's Laws", textSnippet: "F = ma, action-reaction pairs" },
            { id: "t8", title: "Work & Energy", textSnippet: "W = Fd, KE = ½mv²" },
            { id: "t9", title: "Rotational Motion", textSnippet: "Torque, angular momentum" },
          ],
        },
        {
          id: "c4",
          title: "Thermodynamics",
          topics: [
            { id: "t10", title: "Laws of Thermodynamics", textSnippet: "Zeroth, first, second and third laws" },
            { id: "t11", title: "Heat Transfer", textSnippet: "Conduction, convection, radiation" },
          ],
        },
      ],
    },
    {
      id: "s3",
      title: "Chemistry",
      chapters: [
        {
          id: "c5",
          title: "Organic Chemistry",
          topics: [
            { id: "t12", title: "Hydrocarbons", textSnippet: "Alkanes, alkenes, alkynes" },
            { id: "t13", title: "Functional Groups", textSnippet: "Alcohols, aldehydes, ketones" },
          ],
        },
        {
          id: "c6",
          title: "Physical Chemistry",
          topics: [
            { id: "t14", title: "Atomic Structure", textSnippet: "Bohr model, quantum numbers" },
            { id: "t15", title: "Chemical Bonding", textSnippet: "Ionic, covalent, metallic bonds" },
          ],
        },
      ],
    },
  ],
};

export async function upload(_file: File): Promise<{ subjects: { id: string; title: string }[]; parsed: boolean }> {
  await delay(800);
  return {
    parsed: true,
    subjects: MOCK_SYLLABUS.subjects.map((s) => ({ id: s.id, title: s.title })),
  };
}

export async function parse(_file: File): Promise<SyllabusParseResult> {
  await delay(1000);
  return MOCK_SYLLABUS;
}

export async function getSyllabus(): Promise<SyllabusParseResult> {
  await delay();
  const saved = localStorage.getItem("eduai-syllabus");
  if (saved) return JSON.parse(saved);
  return MOCK_SYLLABUS;
}
