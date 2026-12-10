/*
# Create projects table for BriefReady

1. New Tables
- `projects`: one row per user-submitted project idea and its generated brief.
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users, cascade delete)
  - `name` (text, not null) - project name
  - `description` (text, not null) - project description
  - `category` (text, not null) - project category (e.g. Web App, Mobile App)
  - `objectives` (text) - project objectives
  - `target_audience` (text) - intended users
  - `features` (text) - required features
  - `functional_requirements` (text)
  - `non_functional_requirements` (text)
  - `tech_stack` (text) - preferred technology stack
  - `timeline` (text) - expected timeline
  - `additional_info` (text)
  - `brief` (jsonb, nullable) - generated brief sections
  - `brief_mode` (text, nullable) - 'ai' or 'demo' so the UI can label the source
  - `created_at`, `updated_at` (timestamps)
2. Security
- Enable RLS on `projects`.
- Grant SELECT/INSERT/UPDATE/DELETE to `authenticated` only (app requires sign-in).
- Owner-scoped CRUD policies using auth.uid(): each user can only see and change their own projects.
3. Performance
- Index on `user_id` for the dashboard/project list lookups.
*/

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  objectives text NOT NULL DEFAULT '',
  target_audience text NOT NULL DEFAULT '',
  features text NOT NULL DEFAULT '',
  functional_requirements text NOT NULL DEFAULT '',
  non_functional_requirements text NOT NULL DEFAULT '',
  tech_stack text NOT NULL DEFAULT '',
  timeline text NOT NULL DEFAULT '',
  additional_info text NOT NULL DEFAULT '',
  brief jsonb,
  brief_mode text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS projects_user_id_idx ON projects (user_id);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON projects TO authenticated;

DROP POLICY IF EXISTS "Users can view own projects" ON projects;
CREATE POLICY "Users can view own projects"
ON projects FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own projects" ON projects;
CREATE POLICY "Users can create own projects"
ON projects FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own projects" ON projects;
CREATE POLICY "Users can update own projects"
ON projects FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own projects" ON projects;
CREATE POLICY "Users can delete own projects"
ON projects FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
