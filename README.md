# BriefReady

BriefReady is an AI-powered project brief generation platform for students, freelancers,
developers, clients and project teams. It converts raw project ideas and unstructured
requirements into a clear, organized, professional project brief — so everyone knows the
objectives, requirements, features and expected outcomes before development begins.

## What it does

- **Landing page** — hero, project overview, benefits, features and how-it-works sections.
- **Authentication** — sign up with name, email and password; sign in securely; sign out.
- **Dashboard** — welcome message, project statistics, recent briefs and quick actions.
- **Create New Brief** — a guided requirement form (project name, description, category,
  objectives, target audience, features, functional/non-functional requirements, preferred
  technology stack, expected timeline, additional information) with validation.
- **AI brief generation** — produces ten sections: Project Overview, Problem Statement,
  Project Objectives, Target Audience, Project Scope, Functional Requirements, Non-functional
  Requirements, Main Features, Suggested Technology Stack, Expected Outcomes.
  The AI never invents missing information; unspecified details are marked **Not Provided**.
- **Brief document view** — clean document-style interface with edit, save, regenerate,
  copy to clipboard and download as PDF.
- **My Projects** — all saved briefs with search, category/status filters, open, edit and delete.
- **Profile** — view and update your personal information, sign out.

## Technology

| Layer         | Technology                                                     |
| ------------- | -------------------------------------------------------------- |
| Frontend      | React 18, Vite, Tailwind CSS, React Router, Lucide icons       |
| Backend       | Supabase (hosted Postgres database + Auth + Edge Functions)    |
| Database      | PostgreSQL with Row Level Security (per-user data isolation)   |
| Validation    | Server-side validation in the edge function + client-side form validation |
| AI service    | `generate-brief` edge function (calls an OpenAI-compatible LLM API) |
| Communication | Native `fetch` (JSON) between frontend and edge function       |

> Note: the original brief mentioned a Python FastAPI + SQLite backend. This build uses
> Bolt's integrated Supabase backend instead, which fills the same role (API endpoints,
> database, JWT authentication, password-hashed accounts, CORS configuration, protected
> endpoints) and runs entirely in the hosted environment.

## Demo mode

If no `LLM_API_KEY` secret is configured for the edge functions, brief generation runs in a
clearly labelled **demo mode**: the brief is assembled deterministically from exactly the
requirements you submitted, and unspecified sections are marked "Not Provided". The UI shows
a "Demo mode" badge on the document so it is never mistaken for real AI output. Once an
`LLM_API_KEY` (OpenAI-compatible) and optionally `LLM_MODEL` are added to the Supabase edge
function secrets, generation switches to real AI processing automatically.

## Project structure

```
├── index.html                        # App shell, fonts, title
├── tailwind.config.js                # Theme: navy / skyblue palette, fonts, shadows
├── src/
│   ├── main.tsx                      # Entry point
│   ├── App.tsx                       # Routes + auth guards
│   ├── index.css                     # Tailwind layers + shared component classes
│   ├── lib/
│   │   ├── supabaseClient.ts         # Supabase client singleton
│   │   ├── auth.tsx                  # Auth context (sign up / in / out, profile name)
│   │   ├── ai.ts                     # Brief generation client
│   │   ├── projects.ts               # Project CRUD service
│   │   ├── export.ts                 # Clipboard copy + PDF export
│   │   ├── toast.tsx                 # Toast notification system
│   │   └── types.ts                  # Shared types + brief section list + categories
│   ├── components/
│   │   ├── Navbar.tsx                # Landing + app navigation bars
│   │   ├── Logo.tsx, Footer.tsx, ui.tsx, BriefDocument.tsx
│   └── pages/
│       ├── LandingPage.tsx           # Marketing page
│       ├── AuthPages.tsx             # Login + signup (validated forms)
│       ├── DashboardPage.tsx         # Stats, recent briefs, quick actions
│       ├── NewProjectPage.tsx        # Requirement submission form + generation
│       ├── ProjectDetailPage.tsx     # Document-style brief: edit/save/regenerate/copy/PDF
│       ├── EditProjectPage.tsx       # Edit project requirements
│       ├── MyProjectsPage.tsx        # Search/filter/open/edit/delete
│       └── ProfilePage.tsx           # Profile management
└── supabase/
    ├── config.toml                   # Edge function configuration
    ├── migrations/                   # Database schema (projects table + RLS)
    └── functions/
        ├── _shared/cors.ts           # CORS headers
        └── generate-brief/index.ts   # Brief generation service (LLM + demo mode)
```

## Running locally

The dev server runs automatically in the Bolt preview. For a local machine:

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
#    VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set in .env
#    (already provided in this project's environment)

# 3. Start the frontend
npm run dev

# 4. Build for production
npm run build
```

The database schema and the `generate-brief` edge function are managed through the Supabase
MCP tools and are already applied/deployed for this project.

## Security

- Passwords handled by Supabase Auth (bcrypt-hashed, never exposed to the app).
- Row Level Security on the `projects` table: every user can only read and modify their own rows.
- The edge function verifies the caller's JWT before generating a brief and validates all
  input server-side (length limits, required fields) with generic error responses.
- CORS headers are set on every response, including preflight and errors.
- No API keys are stored in frontend code; the LLM key lives only in server-side secrets.
