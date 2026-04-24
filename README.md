# Hivon Blog

A modern, full-stack blogging platform built with **Next.js 15** and **Supabase**, featuring AI-powered post summaries via **Google Gemini**.

## ✦ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend + Backend | Next.js 15 (App Router) |
| Authentication | Supabase Auth |
| Database | Supabase (PostgreSQL) |
| AI Integration | Google Gemini 1.5 Flash |
| Styling | Custom CSS (no UI library) |
| Rich Text | react-quill-new |
| Deployment | Vercel / Netlify |
| Version Control | Git + GitHub |

## ✦ Features

- **Three user roles**: Viewer, Author, Admin
- **Blog posts** with title, featured image, rich text body, and AI summary
- **AI summaries** generated automatically via Gemini on post creation (stored once — no repeated API calls)
- **Search** with server-side filtering
- **Pagination** for post listing
- **Comments** section on every post
- **Admin panel** with platform-wide stats and comment moderation
- **Role-based access control** enforced at both API and UI levels

## ✦ AI Tool Used

This project was built with **Claude (claude.ai)** as the primary AI coding assistant.

**Why Claude?**
- Best-in-class code quality and TypeScript understanding
- Excellent knowledge of Next.js 15 App Router patterns
- Generates full working files with proper error handling
- No hallucinated APIs or outdated patterns

**How it helped:**
- Scaffolded the entire project structure instantly
- Wrote all API route handlers with proper auth checks
- Implemented RLS policies for Supabase
- Handled edge cases (e.g., Quill SSR issues with dynamic imports)

## ✦ Project Setup

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project
- A [Google AI Studio](https://aistudio.google.com) API key (free)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/hivon-blog.git
cd hivon-blog
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GEMINI_API_KEY=your-gemini-api-key
```

### 4. Set up the database

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Open the **SQL Editor**
3. Paste and run the contents of `supabase/schema.sql`

### 5. Configure Supabase Auth

In your Supabase project:
1. Go to **Authentication → URL Configuration**
2. Set **Site URL** to `http://localhost:3000` (dev) or your deployed URL
3. Add `http://localhost:3000/api/auth/callback` to **Redirect URLs**

### 6. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 7. Create your first admin

1. Sign up via the app
2. Go to your Supabase SQL Editor and run:

```sql
UPDATE public.users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## ✦ User Roles

| Role | Permissions |
|------|------------|
| **Viewer** | View posts · Read AI summaries · Comment on posts |
| **Author** | All viewer permissions + Create posts · Edit own posts · View comments on own posts |
| **Admin** | All permissions + Edit any post · Delete any post/comment · Access admin panel |

New accounts default to **Viewer**. Promote users via the Supabase SQL editor.

---

## ✦ Feature Logic

### Authentication Flow
1. User signs up with email/password via `/api/auth`
2. Supabase creates auth record; API creates corresponding `users` table record with `viewer` role
3. Session managed via Supabase SSR cookies
4. Middleware refreshes sessions on every request and protects `/blog/create`, `/dashboard`, `/admin`

### Role-Based Access
- Enforced at the **API layer** (server-side checks on every route)
- Enforced at the **database layer** via Supabase Row Level Security (RLS) policies
- UI conditionally shows/hides elements based on role

### Post Creation Logic
1. Author submits form → `POST /api/posts`
2. Server validates auth and checks `role IN ('author', 'admin')`
3. Gemini API generates ~200 word summary from title + body
4. Post saved to DB with `summary` field populated

### AI Summary Generation Flow
- Model: `gemini-1.5-flash` (free tier)
- Summary generated **only once** at creation time (cost optimization)
- Stored in `posts.summary` column
- Editing a post does **not** regenerate the summary (saves tokens)
- Fallback: if Gemini fails, first 200 words of plain text are used

---

## ✦ Cost Optimization

- Summary generated **only on creation**, never on edit
- Stored in DB — zero API calls on reads
- Uses `gemini-1.5-flash` (fastest, cheapest Gemini model)
- Prompt is concise and targeted to minimize token usage

---

## ✦ Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Set the same environment variables in the Vercel dashboard.

Update your Supabase redirect URLs to include your production domain.

### Deploy to Netlify

```bash
npm run build
```

Upload the `.next` folder or connect your GitHub repo to Netlify. Set environment variables in Netlify's dashboard.

---

## ✦ Database Schema

```
users:    id · name · email · role · created_at
posts:    id · title · body · image_url · author_id · summary · created_at · updated_at
comments: id · post_id · user_id · comment_text · created_at
```

---

## ✦ Bug Encountered & Resolution

**Problem:** `react-quill` caused a hydration mismatch error because it uses `document` API on load, which doesn't exist during Next.js server-side rendering.

**Resolution:** Used `dynamic(() => import('react-quill-new'), { ssr: false })` to load the editor only on the client side, wrapping it in a client component. Also switched to `react-quill-new` which has better ESM/Next.js 15 compatibility than the original `react-quill`.

---

## ✦ Key Architectural Decisions

1. **App Router over Pages Router** — Leverages React Server Components for better performance and simpler data fetching patterns.
2. **Supabase SSR package** — Proper cookie-based session management vs the deprecated `@supabase/auth-helpers-nextjs`.
3. **API Routes for mutations** — All writes go through Next.js API routes for server-side auth validation, not direct Supabase client calls.
4. **RLS as defense in depth** — Database-level security as a second layer even when API layer checks pass.
5. **Summary stored at creation** — Avoids per-request AI costs and keeps listing pages fast.
