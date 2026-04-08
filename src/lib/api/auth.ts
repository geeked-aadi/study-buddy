import { AuthResponse } from "@/types";

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const MOCK_USER = {
  id: "user-1",
  name: "Aarav Sharma",
  email: "aarav@example.com",
  avatar: "",
};

const MOCK_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEiLCJleHAiOjk5OTk5OTk5OTl9.mock";

export async function login(email: string, password: string): Promise<AuthResponse> {
  await delay();
  if (!email || !password) throw new Error("Email and password required");
  return { token: MOCK_TOKEN, user: { ...MOCK_USER, email } };
}

export async function register(name: string, email: string, password: string): Promise<AuthResponse> {
  await delay();
  if (!name || !email || !password) throw new Error("All fields required");
  return { token: MOCK_TOKEN, user: { ...MOCK_USER, name, email, id: "user-" + Date.now() } };
}

export async function logout(): Promise<void> {
  await delay(200);
}
