# Dumb Thought

A mobile-first, markdown-supported note app inspired by iOS Notes. Next.js App
Router + Server Actions, Supabase (Postgres + Auth), Tailwind, deployed on Vercel.

## 1. Setup

```bash
npm install
cp .env.local.example .env.local   # fill in your Supabase project values
```

In your Supabase project:

1. **SQL Editor** → paste and run `supabase/schema.sql`. This creates
   `profiles`, `categories`, `notes`, the pin-limit trigger, the
   `categories_with_counts` view, and all RLS policies.
2. **Authentication → Providers** → enable Email and Google. For Google,
   set the redirect URL to `https://<your-domain>/auth/callback` (and
   `http://localhost:3000/auth/callback` for local dev).
3. **Authentication → URL Configuration** → add both URLs above as
   allowed redirect URLs.

```bash
npm run dev
```

## 2. Architecture at a glance

- **`app/`** — routes. `/` (dashboard), `/categories`, `/category/[id]`
  (filtered notes), `/notes/[id]` (read/edit), `/notes/new` (creates a
  blank row, redirects into edit mode), `/login`, `/auth/callback`.
- **`lib/supabase/`** — `client.ts` for Client Components, `server.ts` for
  Server Components/Actions. `middleware.ts` refreshes the auth session and
  gates unauthenticated routes.
- **`lib/actions/`** — all mutations are Server Actions (`'use server'`):
  no API routes needed for CRUD.
- **`components/`** — `NoteCard` (swipe-to-pin/delete), `NoteEditor`
  (read ↔ edit toggle, debounced autosave), `Dashboard`, `CategoriesView`,
  `NavBar` (bottom tabs on mobile, top bar on desktop).
- **`supabase/schema.sql`** — schema + RLS, see below.

## 3. Database design

```
profiles (mirrors auth.users)
  id (pk, fk -> auth.users)
  email, display_name, avatar_url, timestamps

categories
  id (pk)
  user_id (fk -> profiles)
  name, color, timestamps
  unique (user_id, name)

notes
  id (pk)
  user_id (fk -> profiles)
  category_id (fk -> categories, nullable, on delete set null)
  title, body (markdown), is_pinned, pinned_at, timestamps
```

Key decisions:

- **Pin limit (max 3)** is enforced in a `before insert or update` trigger
  on `notes`, not just in the UI — it raises `PIN_LIMIT_REACHED`, which the
  `togglePinNote` action catches and turns into a friendly toast. This
  closes the race condition you'd get from a client-only check.
- **`categories_with_counts`** is a view (`left join` + `count`) so the
  Categories tab gets note counts in one query instead of N+1.
- **RLS**: every table has `auth.uid() = user_id` policies for
  select/insert/update/delete. A user can never see or touch another
  user's rows, enforced at the database layer regardless of what the
  client sends.
- **Search** uses `pg_trgm` GIN indexes on `title`/`body` so `ILIKE`
  queries stay fast as note counts grow; the dashboard also does instant
  client-side filtering on the already-fetched list for zero-latency
  typing, with `searchNotes()` available for a server-side fallback at
  scale.
- **`category_id` on delete set null**: deleting a category doesn't
  delete its notes, it just uncategorizes them — matches the "notes are
  the primary object" model.

## 4. Suggested build order

1. Ship `schema.sql`, confirm RLS with two test users in the Supabase
   table editor (try to read across accounts and confirm it's blocked).
2. Wire auth: email/password + Google, confirm middleware redirect works
   both directions (`/` → `/login` when signed out, `/login` → `/` when
   signed in).
3. Dashboard read path: list notes, pinned section, empty state.
4. Note creation + edit mode + autosave (this is the interaction-heaviest
   part — get the debounce and save-state indicator feeling right before
   moving on).
5. Swipe actions on `NoteCard` — test on an actual touch device or
   Chrome's device toolbar, mouse drag doesn't fully substitute.
6. Categories tab: create, count badge, filtered view.
7. Search bar, dark mode toggle, polish empty/error states.
8. Deploy to Vercel, set env vars, update Supabase redirect URLs to the
   production domain.

## 5. Known gaps to fill in before shipping

- `NoteCard`'s swipe is touch-only (`onTouchStart/Move/End`); add a mouse
  fallback or a plain three-dot menu for desktop, since trackpad "swipe"
  isn't handled here.
- No optimistic UI on delete/pin — currently waits for the Server Action
  then relies on `revalidatePath`. Fine for v1, worth revisiting if the
  list feels laggy.
- No pagination — `notes` select fetches everything for the signed-in
  user. Add `.range()` once someone has a few hundred notes.
- Toasts use `sonner`, already wired into `layout.tsx`.
