# AIResume — Simplified Architecture Plan

## Decision

Keep the current three-pane editor and shared resume renderer. Do **not** add a
separate Express backend for the first release.

Use:

- one Next.js App Router application for the website, dashboard, editor, auth,
  and API routes;
- MongoDB Atlas for auth records and resume documents;
- Better Auth with Google OAuth;
- Zustand for local editor state and client-side live preview;
- the existing shared HTML renderer for both preview and PDF input;
- a managed Chromium/PDF service initially, instead of Redis, BullMQ, and a
  permanently running worker.

This is enough for the first 100 concurrent users while keeping a clean path to
split services later.

## Why not Next.js + Express now?

Express would introduce a second server and deployment without solving a
current product problem. It would also add:

- cross-origin cookie and CORS configuration;
- duplicated request/auth middleware;
- another environment and deployment to operate;
- more difficult end-to-end typing;
- two places to implement ownership and validation rules.

Next.js Route Handlers already cover the required API: authentication, resume
CRUD, autosave, and PDF export. Add a separate backend only if AI jobs,
WebSockets/collaboration, a public API, or mobile clients become large enough
to require an independently deployed service.

## Target architecture

```text
Browser
  ├─ marketing pages and dashboard
  ├─ three-pane editor
  ├─ Zustand document state
  └─ live preview from shared ResumeDocument renderer
             │
             │ same-origin HTTPS
             ▼
Next.js application
  ├─ Server Components for dashboard/editor loading
  ├─ Route Handlers for resume CRUD and export
  ├─ Better Auth + Google OAuth
  ├─ Zod validation and ownership checks
  └─ shared ResumeDocument renderer
       │                         │
       ▼                         ▼
MongoDB Atlas              Managed Chromium
  ├─ auth collections        └─ selectable-text PDF
  ├─ resumes
  └─ resume_versions (optional at launch)
```

Recommended initial hosting:

- Next.js: Vercel;
- database: MongoDB Atlas in the same cloud region as the application;
- PDF: Browserless or a similarly managed Chromium endpoint;
- monitoring: Sentry plus platform logs.

The PDF service receives self-contained HTML produced by the application. It
does not receive database credentials and does not own resume data.

## Repository shape

After migration, flatten the runtime into one application:

```text
src/
  app/
    (marketing)/
    (auth)/
    (app)/dashboard/
    (app)/resume/[id]/
    api/auth/[...all]/
    api/resumes/
    api/resumes/[id]/
    api/resumes/[id]/pdf/
  components/
    editor/
    dashboard/
    ui/
  features/
    resumes/
      resume.schema.ts
      resume.repository.ts
      resume.service.ts
  lib/
    auth.ts
    mongodb.ts
  resume-engine/
    renderer.tsx
    templates/
    fonts/
    types.ts
```

Keep data access out of React components and Route Handlers. The dependency
direction should remain:

```text
route/page -> service -> repository -> MongoDB
                  └────> Zod schemas
editor/preview -> resume-engine <- PDF route
```

There is no need for Turborepo, a worker application, a storage package, Redis,
Terraform, or multiple deployment manifests in the initial version.

## MongoDB model

Templates remain code, not database rows. That ensures template code, styles,
fonts, and supported configuration are deployed together.

The main `resumes` document:

```ts
type ResumeDocument = {
  _id: ObjectId;
  userId: string;
  title: string;
  templateId: string;
  data: ResumeData;
  config: ResumeConfig;
  status: "active" | "archived" | "trashed";
  revision: number;
  createdAt: Date;
  updatedAt: Date;
};
```

Required index:

```js
{ userId: 1, status: 1, updatedAt: -1 }
```

Use a separate `resume_versions` collection only if history remains a launch
feature. Do not embed an unlimited version list inside the resume document.
The auth library owns its own user, session, account, and verification
collections.

Every database operation must include `userId` in its filter. A resume ID alone
is never an authorization check.

## Auth and collected data

Use Better Auth's MongoDB adapter and enable Google as the only provider for the
first release. Store:

- Google's stable provider account ID;
- name, verified email, and avatar URL;
- session records managed by Better Auth;
- resume content and document settings entered by the user.

Use HTTP-only, Secure, SameSite=Lax cookies. The browser must never connect to
MongoDB directly. Publish a privacy policy before collecting real user data and
support account/resume deletion.

## Editor and autosave

The editor remains client-side. Its normal flow is:

1. Load the resume once on the server.
2. Hydrate the Zustand store.
3. Update forms and preview immediately from local state.
4. Debounce autosave by 2–3 seconds.
5. Validate the full document with Zod in the API.
6. Update by `_id + userId + revision`, then increment `revision` atomically.
7. If no document matched, return `409` and show the existing conflict UI.

For a resume-sized JSON document, sending the full document on autosave is
acceptable and is much simpler than maintaining JSON Patch operations. Add a
reasonable document-size limit (for example 250 KB), localStorage recovery for
unsaved work, and flush pending changes on explicit navigation and PDF export.

At a three-second debounce, 100 continuously active editors create at most
about 33 save requests per second. Real usage will normally be much lower.
Load-test this pattern before launch rather than adding a queue pre-emptively.

## One renderer for preview and PDF

Preserve the current `renderResumeHtml` idea. It is one of the strongest parts
of the existing architecture.

- The preview renders the current local Zustand document in an iframe.
- The PDF endpoint first persists/receives the exact document revision.
- The server runs the same renderer to produce self-contained HTML.
- Chromium waits for `document.fonts.ready`, honors CSS `@page`, prints
  backgrounds, and returns the PDF.
- Fonts are bundled and embedded; no third-party font fetch is allowed during
  export.

The Download action must `await` the pending autosave before asking the server
for a PDF. The current implementation starts `flush()` without awaiting it,
which can export the previous saved revision. Template changes must also be
included in the autosave payload; the current store changes `templateId`
locally but the PATCH request does not persist it.

Start with synchronous PDF generation behind a strict per-user rate limit. Add
an async queue only when render latency, request timeouts, or measured export
concurrency require it. PDF generation is the one workload that is not really
"all client-side."

## API surface for launch

```text
GET    /api/resumes                 list the current user's resumes
POST   /api/resumes                 create a resume
GET    /api/resumes/:id             load one owned resume
PATCH  /api/resumes/:id             autosave with revision check
DELETE /api/resumes/:id             soft-delete
POST   /api/resumes/:id/pdf         render and return a PDF
```

Defer tags, share links, JSON import/export, automatic version snapshots,
billing, AI jobs, and team collaboration until the core editing/export loop is
stable. They can be added without changing the main document model.

## Capacity plan for 100 concurrent users

The likely bottlenecks are autosave frequency and simultaneous Chromium jobs,
not React rendering.

- Use a cached, process-wide MongoDB client; do not reconnect per request.
- Keep the application and Atlas in the same region.
- Start development on Atlas Free/Flex. Use at least an M10-class dedicated
  cluster for a real low-traffic production launch, then verify with a load
  test and metrics.
- Limit each user to one active PDF render and cap total PDF concurrency at the
  managed provider.
- Set request body and field-length limits.
- Add indexes before importing data.
- Track API p95 latency, MongoDB connections/CPU, save conflict rate, PDF time,
  and PDF failure rate.

Redis is not required for this load. Introduce it later only for a real shared
rate limiter, cache, or background queue.

## Migration plan

### Phase 0 — Freeze the working experience

- Capture screenshots and a short behavior checklist for dashboard and editor.
- Add renderer snapshot tests for all templates and representative resume data.
- Record the current API behavior and resume JSON schema.
- Avoid redesigning the UI during the architecture migration.

### Phase 1 — Build the simple data boundary

- Add a single cached MongoDB client.
- Create `resume.repository.ts` and `resume.service.ts`.
- Implement the compound index and revision-based update.
- Keep all Zod schemas at API and database boundaries.

### Phase 2 — Move authentication

- Switch Better Auth from the Drizzle/Postgres adapter to its MongoDB adapter.
- Configure Google OAuth callback URLs for local, preview, and production.
- Test first login, repeat login, logout, expired sessions, and account deletion.
- If real users already exist, write and rehearse a one-time migration; if not,
  reset the development auth data instead.

### Phase 3 — Move resume APIs

- Replace Drizzle queries route by route with the Mongo repository.
- Preserve response shapes so dashboard/editor components do not change.
- Persist `templateId` correctly and use integer `revision` for conflicts.
- Migrate existing resumes once, validate every document, and compare counts.

### Phase 4 — Simplify PDF export

- Keep the shared renderer and embedded fonts.
- Replace the Redis/BullMQ/EC2 path with a managed Chromium call from the PDF
  Route Handler.
- Await autosave before export and render the exact saved revision.
- Add concurrency limits, timeout handling, and an actionable retry message.

### Phase 5 — Flatten and remove old infrastructure

- Move the template engine and UI primitives into the Next.js application.
- Remove the worker, PostgreSQL/Drizzle package, storage drivers, Redis/BullMQ,
  Docker services, Terraform, and obsolete deployment scripts only after the
  Mongo/PDF path passes acceptance tests.
- Keep one lockfile and one normal `dev`, `build`, `test`, and `start` command.

### Phase 6 — Verify before launch

- Run unit tests for schemas, ownership, revisions, and renderer output.
- Run end-to-end tests: Google login -> create -> edit -> reload -> export.
- Test two tabs editing the same resume and verify the 409 conflict flow.
- Load-test 100 authenticated sessions with realistic three-second autosaves.
- Test a smaller burst of simultaneous PDF exports separately.

## When to split out a backend later

Create a separate service only when there is measured need, such as:

- WebSocket collaboration and presence;
- long-running AI or document-processing jobs;
- many mobile or third-party API consumers;
- PDF volume that needs its own autoscaling policy;
- deployment cadence or team ownership that differs from the web app.

At that point, extract the existing service/repository boundary into a small
Fastify or Express service. The UI and resume engine do not need to change.

## Launch acceptance criteria

- The three-pane editor looks and behaves the same as before migration.
- Google login works in local, preview, and production environments.
- A user cannot read or mutate another user's resume.
- Reloading after an autosave returns the exact last saved state, including the
  selected template.
- Preview and downloaded PDF use the same renderer, fonts, dimensions, and
  styles; PDF text is selectable.
- A 100-session autosave load test meets the chosen p95 latency/error targets.
- Failed saves and exports are visible to the user and can be retried.
