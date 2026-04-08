

# AI Education Platform — Full Build Plan

## Design Direction
Inspired by **Allen.in**: bold green (`#00823E`) header/sidebar, clean white content areas, card-based layouts with subtle shadows, structured navigation. Professional education aesthetic — not flashy, focused on readability.

## Tech Stack (Lovable-adapted)
- **React 18 + Vite + TypeScript + Tailwind CSS**
- **React Router** for routing (replaces Next.js App Router)
- **Zustand** with localStorage persistence for global state
- **All API calls mocked** in `/src/lib/api/` with `setTimeout` latency simulation
- **JWT simulation** via localStorage

---

## Architecture & Layout

### Sidebar Navigation (Allen-style, left-anchored)
- Logo at top (styled "EduAI" branding)
- Nav items: Dashboard, Timetable, Syllabus, Notes, Tests & Progress, Profile
- Active route highlighting, collapsible on mobile
- Green/dark theme matching Allen aesthetic

### Top Navbar
- Global search bar (searches notes/syllabus)
- Notifications bell icon (UI only)
- User avatar dropdown (Profile, Settings, Logout)

---

## Module 1 — Auth & Profile
- **Login page**: Email/password form + "Continue with Google" mock button
- **Register page**: Name, email, password
- **Mock JWT**: `auth.login()` / `auth.register()` return fake token + user profile
- **Protected routes**: Redirect to `/auth/login` if no valid token
- **Profile page**: Avatar preview, edit name/email, dark mode toggle, logout
- **Auth store** (Zustand): `{ token, user, isLoggedIn }`

## Module 2 — Timetable
- **Drag & drop upload zone** for timetable image
- **Mock OCR** returns structured slots `[{ day, time, subject, room }]`
- **Editable weekly grid**: Mon–Sun columns, time-slot rows
- Add/remove rows, inline edit subject/room
- Save to mock API + persist in Zustand/localStorage

## Module 3 — Syllabus & Subjects
- **Upload PDF/Image** (UI-only) → mock parser returns subjects/chapters/topics
- **Split panel**: Subject list (left) → Chapters → Topics (main area)
- **Tree view tab**: Expandable/collapsible full syllabus tree
- Auto-creates placeholder notes entries for parsed topics

## Module 4 — Notes
- **List view**: Title, Subject, Chapter, Tags, Bookmark toggle, Download action
- **Filters**: Subject dropdown → dependent Chapter dropdown
- **Note detail page**: Markdown/rich text preview, text highlight tool, bookmark toggle
- **Download**: Generate .md blob and trigger local download
- **CRUD**: fetchNotes, createNote, updateNote, deleteNote (all mocked)

## Module 5 — Tests & Progress
- **Quiz UI**: MCQ single-correct, timer, difficulty selector (beginner/intermediate/hard)
- **Quiz generation**: `generateQuizFromNotes(noteIds, difficulty)` — mock derives questions from stored notes
- **Quiz flow**: Paginated questions → submit → results with correct answers highlighted
- **"Regenerate Quiz from Current Notes"** button
- **Progress dashboard**: Weekly charts (mock data), accuracy, streaks, badges, leaderboard

---

## State Management (Zustand + persist)
5 stores: `authStore`, `profileStore`, `timetableStore`, `syllabusStore`, `notesStore` — all with localStorage persistence middleware.

## Mock API Layer (`/src/lib/api/`)
All pure functions returning Promises with 400–800ms simulated latency. Organized by module: `auth.ts`, `timetable.ts`, `syllabus.ts`, `notes.ts`, `quiz.ts`. Token validation simulation on protected endpoints.

## UX Details
- Skeleton loaders while fetching
- Form validation with inline errors
- Upload progress + success/error states
- Quiz state preserved if user navigates away
- Dark/light mode toggle (persisted)
- Responsive: sidebar collapses to hamburger on mobile

## File Structure
```
/src
  /components
    /layout (SidebarLayout, TopNav, Sidebar)
    /ui (existing shadcn components)
    /auth, /dashboard, /timetable, /syllabus, /notes, /tests
  /lib/api (auth.ts, timetable.ts, syllabus.ts, notes.ts, quiz.ts)
  /store (authStore, profileStore, timetableStore, syllabusStore, notesStore)
  /types (all TypeScript interfaces)
  /pages (Dashboard, Timetable, Syllabus, Notes, Tests, Profile, Login, Register)
```

